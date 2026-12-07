/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "#app/server/types";
import type { UserType } from "#app/shared/types";

export const requireAuth = (): MiddlewareHandler<AppEnv> => async (c, next) => {
  const session = c.get("authSession");

  if (!session) {
    return c.json(
      {
        ok: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Authentication is required.",
        },
      },
      401,
    );
  }

  if (session.user.status !== "active") {
    return c.json(
      {
        ok: false,
        error: {
          code: "ACCOUNT_INACTIVE",
          message: "Account is not active.",
        },
      },
      403,
    );
  }

  if (session.user.mfaRequired && !session.mfaCompleted) {
    return c.json(
      {
        ok: false,
        error: {
          code: "MFA_REQUIRED",
          message: "MFA verification is required for moderator operations.",
        },
      },
      403,
    );
  }

  return next();
};

export const requireRoles =
  (...roles: UserType[]): MiddlewareHandler<AppEnv> =>
  async (c, next) => {
    const session = c.get("authSession");

    if (!session) {
      return c.json(
        {
          ok: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication is required.",
          },
        },
        401,
      );
    }

    if (!roles.includes(session.user.userType)) {
      return c.json(
        {
          ok: false,
          error: {
            code: "FORBIDDEN",
            message: "You are not authorized to perform this action.",
          },
        },
        403,
      );
    }

    return next();
  };
