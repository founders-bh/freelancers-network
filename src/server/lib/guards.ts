/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { Context } from "hono";
import type { AppEnv } from "#app/server/types";
import { HttpError } from "#app/server/lib/http";

export const getRequiredSession = (c: Context<AppEnv>) => {
  const session = c.get("authSession");
  if (!session) {
    throw new HttpError(401, "UNAUTHORIZED", "Authentication is required.");
  }
  return session;
};

export const ensureSelfOrModerator = (c: Context<AppEnv>, targetUserId: string): void => {
  const session = getRequiredSession(c);

  if (session.user.id !== targetUserId && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to access this resource.");
  }
};

export const ensureModerator = (c: Context<AppEnv>): void => {
  const session = getRequiredSession(c);
  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Moderator privileges are required.");
  }

  if (!session.mfaCompleted) {
    throw new HttpError(403, "MFA_REQUIRED", "MFA verification is required.");
  }
};
