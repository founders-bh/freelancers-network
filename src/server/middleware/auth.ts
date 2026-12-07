/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, eq } from "drizzle-orm";
import { getCookie } from "hono/cookie";
import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "#app/server/types";
import { authSessions, users } from "#app/db/schema";
import { sha256 } from "#app/server/lib/crypto";
import { verifySessionToken } from "#app/server/lib/session-token";
import type { AuthSession } from "#app/server/types";

const getRawToken = (c: Parameters<MiddlewareHandler<AppEnv>>[0]): string | null => {
  const header = c.req.header("authorization");
  if (header?.startsWith("Bearer ")) {
    return header.replace("Bearer ", "").trim();
  }

  return getCookie(c, "fn_session") ?? null;
};

export const authMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  c.set("authSession", null);

  const rawToken = getRawToken(c);
  const secret = c.env.AUTH_SECRET;
  if (!rawToken || !secret) {
    return next();
  }

  const payload = await verifySessionToken(rawToken, secret);
  if (!payload) {
    return next();
  }

  const tokenHash = await sha256(rawToken);

  const sessionRows = await c
    .get("db")
    .select({
      sessionId: authSessions.id,
      userId: authSessions.userId,
      csrfToken: authSessions.csrfToken,
      expiresAt: authSessions.expiresAt,
      mfaCompleted: authSessions.mfaCompleted,
      email: users.email,
      userType: users.userType,
      status: users.status,
    })
    .from(authSessions)
    .innerJoin(users, eq(authSessions.userId, users.id))
    .where(
      and(
        eq(authSessions.id, payload.sessionId),
        eq(authSessions.userId, payload.userId),
        eq(authSessions.tokenHash, tokenHash),
      ),
    )
    .limit(1);

  const row = sessionRows[0];
  if (!row || row.expiresAt <= Date.now()) {
    return next();
  }

  const session: AuthSession = {
    id: row.sessionId,
    csrfToken: row.csrfToken,
    expiresAt: row.expiresAt,
    mfaCompleted: Boolean(row.mfaCompleted),
    user: {
      id: row.userId,
      email: row.email,
      userType: row.userType,
      status: row.status,
      mfaRequired: row.userType === "moderator",
    },
  };

  c.set("authSession", session);
  return next();
};
