/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { drizzle } from "drizzle-orm/d1";

export const createDb = (db: D1Database) => drizzle(db);

export type AppDb = ReturnType<typeof createDb>;
