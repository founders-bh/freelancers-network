/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { eq } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { transactions } from "#app/db/schema";
import { verifyTapWebhookSignature } from "#app/server/integrations/tap-payments";
import { HttpError, ok } from "#app/server/lib/http";

export const webhookRoutes = new Hono<AppEnv>();

webhookRoutes.post("/tap-payments", async (c) => {
  const signature = c.req.header("x-tap-signature") ?? null;
  const rawBody = await c.req.text();

  const validSignature = await verifyTapWebhookSignature(c.env, signature, rawBody);
  if (!validSignature) {
    throw new HttpError(401, "INVALID_WEBHOOK_SIGNATURE", "Invalid Tap webhook signature.");
  }

  const payload = JSON.parse(rawBody) as {
    id?: string;
    status?: string;
    metadata?: { transactionId?: string };
  };

  const transactionId = payload.metadata?.transactionId;
  if (!transactionId) {
    return ok(c, { received: true, ignored: true });
  }

  const status = payload.status === "CAPTURED" ? "escrowed" : "pending";

  await c
    .get("db")
    .update(transactions)
    .set({
      tapChargeId: payload.id,
      status,
      updatedAt: Date.now(),
    })
    .where(eq(transactions.id, transactionId));

  return ok(c, { received: true, transactionId, status });
});
