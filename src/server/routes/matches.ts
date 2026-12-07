/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { matches } from "#app/db/schema";
import { getRequiredSession } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { ulid } from "#app/server/lib/ulid";

const createMatchSchema = z.object({
  projectId: z.string().min(20).max(36),
  sellerId: z.string().min(20).max(36),
  creatorId: z.string().min(20).max(36),
  clientId: z.string().min(20).max(36),
  proposedCommissionRate: z.number().min(0).max(100).optional(),
  notes: z.string().trim().max(2000).optional(),
});

const updateMatchStatusSchema = z.object({
  status: z.enum(["accepted", "rejected", "in_progress", "completed"]),
});

export const matchRoutes = new Hono<AppEnv>();

matchRoutes.post("/", async (c) => {
  const session = getRequiredSession(c);
  const input = await parseJson(c, createMatchSchema);

  if (session.user.userType !== "seller" && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only sellers can create matches.");
  }

  if (session.user.userType === "seller" && session.user.id !== input.sellerId) {
    throw new HttpError(403, "FORBIDDEN", "Seller can only create matches under own account.");
  }

  const now = Date.now();
  const matchId = ulid();

  await c
    .get("db")
    .insert(matches)
    .values({
      id: matchId,
      projectId: input.projectId,
      sellerId: input.sellerId,
      creatorId: input.creatorId,
      clientId: input.clientId,
      status: "pending",
      proposedCommissionRate: input.proposedCommissionRate,
      notes: input.notes ?? null,
      createdAt: now,
      updatedAt: now,
    });

  const rows = await c.get("db").select().from(matches).where(eq(matches.id, matchId)).limit(1);

  return ok(c, rows[0], 201);
});

matchRoutes.get("/:id", async (c) => {
  const matchId = c.req.param("id");
  const rows = await c.get("db").select().from(matches).where(eq(matches.id, matchId)).limit(1);
  const match = rows[0];

  if (!match) {
    throw new HttpError(404, "MATCH_NOT_FOUND", "Match not found.");
  }

  const session = getRequiredSession(c);
  if (
    session.user.userType !== "moderator" &&
    session.user.id !== match.sellerId &&
    session.user.id !== match.clientId &&
    session.user.id !== match.creatorId
  ) {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to view this match.");
  }

  return ok(c, match);
});

matchRoutes.put("/:id/status", async (c) => {
  const matchId = c.req.param("id");
  const session = getRequiredSession(c);
  const input = await parseJson(c, updateMatchStatusSchema);

  const rows = await c.get("db").select().from(matches).where(eq(matches.id, matchId)).limit(1);
  const match = rows[0];

  if (!match) {
    throw new HttpError(404, "MATCH_NOT_FOUND", "Match not found.");
  }

  const canUpdate =
    session.user.userType === "moderator" ||
    session.user.id === match.sellerId ||
    session.user.id === match.creatorId ||
    session.user.id === match.clientId;

  if (!canUpdate) {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to update this match.");
  }

  await c
    .get("db")
    .update(matches)
    .set({
      status: input.status,
      updatedAt: Date.now(),
    })
    .where(eq(matches.id, matchId));

  const updated = await c.get("db").select().from(matches).where(eq(matches.id, matchId)).limit(1);

  return ok(c, updated[0]);
});

matchRoutes.get("/seller/:sellerId", async (c) => {
  const sellerId = c.req.param("sellerId");
  const session = getRequiredSession(c);

  if (session.user.userType !== "moderator" && session.user.id !== sellerId) {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to view these matches.");
  }

  const rows = await c
    .get("db")
    .select()
    .from(matches)
    .where(eq(matches.sellerId, sellerId))
    .orderBy(desc(matches.createdAt));

  return ok(c, rows);
});
