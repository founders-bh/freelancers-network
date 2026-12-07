/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, eq } from "drizzle-orm";
import { authSessions, users } from "#app/db/schema";
import type { AppDb } from "#app/server/db";
import { randomToken, sha256 } from "#app/server/lib/crypto";
import { createSessionToken } from "#app/server/lib/session-token";
import { ulid } from "#app/server/lib/ulid";
import { SESSION_TTL_SECONDS } from "#app/shared/constants";

export const createAuthSession = async (
  db: AppDb,
  secret: string,
  params: { userId: string; mfaCompleted?: boolean },
): Promise<{ token: string; csrfToken: string; expiresAt: number; sessionId: string }> => {
  const sessionId = ulid();
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const sessionToken = await createSessionToken(
    {
      sessionId,
      userId: params.userId,
      exp: Math.floor(expiresAt / 1000),
    },
    secret,
  );

  const tokenHash = await sha256(sessionToken);
  const csrfToken = randomToken(24);

  await db.insert(authSessions).values({
    id: sessionId,
    userId: params.userId,
    tokenHash,
    csrfToken,
    expiresAt,
    mfaCompleted: params.mfaCompleted ?? false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });

  return {
    token: sessionToken,
    csrfToken,
    expiresAt,
    sessionId,
  };
};

export const revokeAuthSession = async (db: AppDb, sessionId: string): Promise<void> => {
  await db.delete(authSessions).where(eq(authSessions.id, sessionId));
};

export const markSessionMfaCompleted = async (db: AppDb, sessionId: string): Promise<void> => {
  await db
    .update(authSessions)
    .set({
      mfaCompleted: true,
      updatedAt: Date.now(),
    })
    .where(eq(authSessions.id, sessionId));
};

export const getUserByEmail = async (db: AppDb, email: string) => {
  const rows = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  return rows[0] ?? null;
};

export const getUserById = async (db: AppDb, userId: string) => {
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return rows[0] ?? null;
};

export const updateLastLogin = async (db: AppDb, userId: string): Promise<void> => {
  await db
    .update(users)
    .set({
      lastLogin: Date.now(),
      updatedAt: Date.now(),
    })
    .where(and(eq(users.id, userId), eq(users.status, "active")));
};
