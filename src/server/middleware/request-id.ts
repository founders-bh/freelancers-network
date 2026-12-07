/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "#app/server/types";

export const requestIdMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const requestId = c.req.header("x-request-id") ?? crypto.randomUUID();
  c.set("requestId", requestId);
  await next();
  c.header("x-request-id", requestId);
};
