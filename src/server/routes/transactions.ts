/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { desc, eq, or } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { projects, transactions } from "#app/db/schema";
import { createTapPaymentLink } from "#app/server/integrations/tap-payments";
import { getRequiredSession } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { ulid } from "#app/server/lib/ulid";
import { createNotification } from "#app/server/services/notifications";

const requestPaymentSchema = z.object({
  projectId: z.string().min(20).max(36),
  amount: z.number().positive(),
  currency: z.string().trim().length(3).default("USD"),
  paymentMethod: z.string().trim().max(80).optional(),
  milestoneNumber: z.number().int().min(1).optional(),
  totalMilestones: z.number().int().min(1).optional(),
  sellerCommission: z.number().min(0).optional(),
  sellerId: z.string().min(20).max(36).optional(),
  notes: z.string().trim().max(2000).optional(),
});

const processPaymentSchema = z.object({
  transactionId: z.string().min(20).max(36),
  returnUrl: z.string().url().optional(),
});

const releaseSchema = z.object({
  notes: z.string().trim().max(2000).optional(),
});

const refundSchema = z.object({
  reason: z.string().trim().min(5).max(500),
});

export const transactionRoutes = new Hono<AppEnv>();

transactionRoutes.post("/request-payment", async (c) => {
  const session = getRequiredSession(c);
  if (session.user.userType !== "client" && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only clients can request project payments.");
  }

  const input = await parseJson(c, requestPaymentSchema);
  const projectRows = await c.get("db").select().from(projects).where(eq(projects.id, input.projectId)).limit(1);
  const project = projectRows[0];

  if (!project) {
    throw new HttpError(404, "PROJECT_NOT_FOUND", "Project not found.");
  }

  if (!project.assignedCreatorId) {
    throw new HttpError(400, "CREATOR_REQUIRED", "Project must have an assigned creator before payment request.");
  }

  if (session.user.userType === "client" && project.clientId !== session.user.id) {
    throw new HttpError(403, "FORBIDDEN", "You can only request payment for your own projects.");
  }

  const transactionId = ulid();

  await c
    .get("db")
    .insert(transactions)
    .values({
      id: transactionId,
      projectId: input.projectId,
      clientId: project.clientId,
      creatorId: project.assignedCreatorId,
      amount: input.amount,
      currency: input.currency.toUpperCase(),
      status: "pending",
      tapChargeId: null,
      paymentMethod: input.paymentMethod ?? null,
      milestoneNumber: input.milestoneNumber,
      totalMilestones: input.totalMilestones,
      sellerCommission: input.sellerCommission,
      sellerId: input.sellerId ?? project.matchedBySellerId,
      moderatorId: null,
      notes: input.notes ?? null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      releasedAt: null,
    });

  await createNotification(c.get("db"), {
    userId: project.clientId,
    type: "payment_update",
    title: "Payment request submitted",
    message: "Your payment request was sent to moderators for review.",
  });

  return ok(c, { transactionId, status: "pending" }, 201);
});

transactionRoutes.post("/process", async (c) => {
  const session = getRequiredSession(c);
  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only moderators can process payments.");
  }

  const input = await parseJson(c, processPaymentSchema);

  const rows = await c.get("db").select().from(transactions).where(eq(transactions.id, input.transactionId)).limit(1);
  const transaction = rows[0];

  if (!transaction) {
    throw new HttpError(404, "TRANSACTION_NOT_FOUND", "Transaction not found.");
  }

  const paymentLink = await createTapPaymentLink(c.env, {
    amount: transaction.amount,
    currency: transaction.currency,
    customerEmail: session.user.email,
    reference: transaction.id,
    returnUrl: input.returnUrl ?? c.req.url,
  });

  await c
    .get("db")
    .update(transactions)
    .set({
      tapChargeId: paymentLink.id,
      moderatorId: session.user.id,
      notes: paymentLink.url,
      updatedAt: Date.now(),
    })
    .where(eq(transactions.id, transaction.id));

  return ok(c, {
    transactionId: transaction.id,
    tapChargeId: paymentLink.id,
    paymentUrl: paymentLink.url,
    provider: paymentLink.provider,
  });
});

transactionRoutes.get("/:id", async (c) => {
  const session = getRequiredSession(c);
  const transactionId = c.req.param("id");

  const rows = await c.get("db").select().from(transactions).where(eq(transactions.id, transactionId)).limit(1);
  const transaction = rows[0];

  if (!transaction) {
    throw new HttpError(404, "TRANSACTION_NOT_FOUND", "Transaction not found.");
  }

  const canView =
    session.user.userType === "moderator" ||
    session.user.id === transaction.clientId ||
    session.user.id === transaction.creatorId ||
    session.user.id === transaction.sellerId;

  if (!canView) {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to view this transaction.");
  }

  return ok(c, transaction);
});

transactionRoutes.post("/:id/release", async (c) => {
  const session = getRequiredSession(c);
  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only moderators can release payments.");
  }

  const transactionId = c.req.param("id");
  const input = await parseJson(c, releaseSchema);

  const rows = await c.get("db").select().from(transactions).where(eq(transactions.id, transactionId)).limit(1);
  const transaction = rows[0];

  if (!transaction) {
    throw new HttpError(404, "TRANSACTION_NOT_FOUND", "Transaction not found.");
  }

  if (transaction.status !== "escrowed") {
    throw new HttpError(400, "INVALID_TRANSACTION_STATE", "Transaction must be escrowed before release.");
  }

  await c
    .get("db")
    .update(transactions)
    .set({
      status: "released",
      moderatorId: session.user.id,
      notes: input.notes ?? transaction.notes,
      releasedAt: Date.now(),
      updatedAt: Date.now(),
    })
    .where(eq(transactions.id, transactionId));

  return ok(c, { released: true });
});

transactionRoutes.post("/:id/refund", async (c) => {
  const session = getRequiredSession(c);
  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only moderators can issue refunds.");
  }

  const transactionId = c.req.param("id");
  const input = await parseJson(c, refundSchema);

  const rows = await c.get("db").select().from(transactions).where(eq(transactions.id, transactionId)).limit(1);
  const transaction = rows[0];

  if (!transaction) {
    throw new HttpError(404, "TRANSACTION_NOT_FOUND", "Transaction not found.");
  }

  await c
    .get("db")
    .update(transactions)
    .set({
      status: "refunded",
      moderatorId: session.user.id,
      notes: input.reason,
      updatedAt: Date.now(),
    })
    .where(eq(transactions.id, transactionId));

  return ok(c, { refunded: true });
});

transactionRoutes.get("/user/:userId", async (c) => {
  const session = getRequiredSession(c);
  const userId = c.req.param("userId");

  if (session.user.userType !== "moderator" && session.user.id !== userId) {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to view these transactions.");
  }

  const rows = await c
    .get("db")
    .select()
    .from(transactions)
    .where(or(eq(transactions.clientId, userId), eq(transactions.creatorId, userId), eq(transactions.sellerId, userId)))
    .orderBy(desc(transactions.createdAt));

  return ok(c, rows);
});
