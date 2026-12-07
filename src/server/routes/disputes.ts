/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, desc, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { disputes } from "#app/db/schema";
import { getRequiredSession } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { ulid } from "#app/server/lib/ulid";

const createDisputeSchema = z.object({
  projectId: z.string().min(20).max(36),
  transactionId: z.string().min(20).max(36).optional(),
  againstUser: z.string().min(20).max(36),
  reason: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(3000),
  evidence: z.array(z.string().url().max(400)).max(20).optional(),
});

const updateDisputeSchema = z.object({
  description: z.string().trim().min(10).max(3000).optional(),
  evidence: z.array(z.string().url().max(400)).max(20).optional(),
});

const resolveDisputeSchema = z.object({
  resolution: z.string().trim().min(10).max(3000),
  resolutionNotes: z.string().trim().max(3000).optional(),
});

export const disputeRoutes = new Hono<AppEnv>();

disputeRoutes.post("/", async (c) => {
  const session = getRequiredSession(c);
  const input = await parseJson(c, createDisputeSchema);

  const disputeId = ulid();
  await c
    .get("db")
    .insert(disputes)
    .values({
      id: disputeId,
      projectId: input.projectId,
      transactionId: input.transactionId ?? null,
      raisedBy: session.user.id,
      againstUser: input.againstUser,
      reason: input.reason,
      description: input.description,
      evidence: input.evidence ? JSON.stringify(input.evidence) : null,
      status: "open",
      assignedModerator: null,
      resolution: null,
      resolutionNotes: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      resolvedAt: null,
    });

  return ok(c, { disputeId }, 201);
});

disputeRoutes.get("/moderator/queue", async (c) => {
  const session = getRequiredSession(c);
  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only moderators can access dispute queue.");
  }

  const rows = await c
    .get("db")
    .select()
    .from(disputes)
    .where(inArray(disputes.status, ["open", "under_review"]))
    .orderBy(desc(disputes.createdAt));

  return ok(c, rows);
});

disputeRoutes.get("/:id", async (c) => {
  const session = getRequiredSession(c);
  const disputeId = c.req.param("id");

  const rows = await c.get("db").select().from(disputes).where(eq(disputes.id, disputeId)).limit(1);
  const dispute = rows[0];

  if (!dispute) {
    throw new HttpError(404, "DISPUTE_NOT_FOUND", "Dispute not found.");
  }

  const canView =
    session.user.userType === "moderator" ||
    session.user.id === dispute.raisedBy ||
    session.user.id === dispute.againstUser ||
    session.user.id === dispute.assignedModerator;

  if (!canView) {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to view this dispute.");
  }

  return ok(c, dispute);
});

disputeRoutes.put("/:id", async (c) => {
  const session = getRequiredSession(c);
  const disputeId = c.req.param("id");
  const input = await parseJson(c, updateDisputeSchema);

  const rows = await c.get("db").select().from(disputes).where(eq(disputes.id, disputeId)).limit(1);
  const dispute = rows[0];

  if (!dispute) {
    throw new HttpError(404, "DISPUTE_NOT_FOUND", "Dispute not found.");
  }

  if (dispute.raisedBy !== session.user.id && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only dispute owner or moderator can update dispute evidence.");
  }

  await c
    .get("db")
    .update(disputes)
    .set({
      description: input.description ?? dispute.description,
      evidence: input.evidence ? JSON.stringify(input.evidence) : dispute.evidence,
      status: session.user.userType === "moderator" ? "under_review" : dispute.status,
      updatedAt: Date.now(),
    })
    .where(eq(disputes.id, disputeId));

  return ok(c, { updated: true });
});

disputeRoutes.post("/:id/resolve", async (c) => {
  const session = getRequiredSession(c);
  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only moderators can resolve disputes.");
  }

  const disputeId = c.req.param("id");
  const input = await parseJson(c, resolveDisputeSchema);

  await c
    .get("db")
    .update(disputes)
    .set({
      status: "resolved",
      assignedModerator: session.user.id,
      resolution: input.resolution,
      resolutionNotes: input.resolutionNotes ?? null,
      updatedAt: Date.now(),
      resolvedAt: Date.now(),
    })
    .where(and(eq(disputes.id, disputeId), inArray(disputes.status, ["open", "under_review"])));

  return ok(c, { resolved: true });
});
