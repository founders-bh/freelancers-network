/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { z } from "zod";
import { parseQuery } from "#app/server/lib/http";

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().min(1).max(120).optional(),
  sort: z.string().trim().min(1).max(64).optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const getPagination = (c: Parameters<typeof parseQuery>[0]) => {
  const query = parseQuery(c, listQuerySchema);
  const offset = (query.page - 1) * query.limit;

  return {
    ...query,
    offset,
  };
};
