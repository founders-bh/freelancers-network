/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { cors } from "hono/cors";
import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "#app/server/types";

const parseAllowedOrigins = (authUrl?: string): string[] => {
  if (!authUrl) {
    return [];
  }

  return authUrl
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const corsMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const allowedOrigins = parseAllowedOrigins(c.env.AUTH_URL);

  return cors({
    origin: (origin) => {
      if (!origin) {
        return "*";
      }
      if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return origin;
      }
      return allowedOrigins[0] ?? "*";
    },
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-CSRF-Token", "X-Request-ID"],
    credentials: true,
    maxAge: 86400,
  })(c, next);
};

export const securityHeadersMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  await next();

  c.header("x-content-type-options", "nosniff");
  c.header("x-frame-options", "DENY");
  c.header("x-xss-protection", "1; mode=block");
  c.header("referrer-policy", "strict-origin-when-cross-origin");
  c.header("permissions-policy", "camera=(), microphone=(), geolocation=()", { append: false });
  c.header(
    "content-security-policy",
    [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self' https:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  );
};
