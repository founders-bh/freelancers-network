/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "#app/server/types";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const CSRF_EXEMPT_PATHS = new Set([
  "/api/auth/register",
  "/api/auth/login",
  "/api/auth/verify-email",
  "/api/auth/verify-phone",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
]);

export const csrfMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const method = c.req.method.toUpperCase();
  if (SAFE_METHODS.has(method)) {
    return next();
  }

  const pathname = new URL(c.req.url).pathname;
  if (pathname.startsWith("/api/webhooks") || CSRF_EXEMPT_PATHS.has(pathname)) {
    return next();
  }

  const session = c.get("authSession");
  if (!session) {
    return c.json(
      {
        ok: false,
        error: {
          code: "CSRF_SESSION_REQUIRED",
          message: "Authenticated session required for state-changing requests.",
        },
      },
      401,
    );
  }

  const csrfToken = c.req.header("x-csrf-token");
  if (!csrfToken || csrfToken !== session.csrfToken) {
    return c.json(
      {
        ok: false,
        error: {
          code: "CSRF_INVALID_TOKEN",
          message: "Invalid CSRF token.",
        },
      },
      403,
    );
  }

  return next();
};
