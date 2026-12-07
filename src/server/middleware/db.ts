/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "#app/server/types";
import { createDb } from "#app/server/db";

export const dbMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  c.set("db", createDb(c.env.DB));
  await next();
};
