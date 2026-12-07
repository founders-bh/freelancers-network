/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, desc, eq, like, sql } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { matches, sellerProfiles, transactions } from "#app/db/schema";
import { ensureSelfOrModerator } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { getPagination } from "#app/server/lib/query";
import { GCC_COUNTRY_CODES } from "#app/shared/types";

const updateSellerSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  bio: z.string().trim().max(2000).optional(),
  location: z.string().trim().max(120).optional(),
  countryCode: z.string().trim().toUpperCase().length(2).optional(),
  salesExperienceYears: z.number().int().min(0).max(60).optional(),
  industryExpertise: z.array(z.string().trim().min(1).max(50)).max(30).optional(),
  targetSegments: z.array(z.string().trim().min(1).max(50)).max(30).optional(),
  linkedinUrl: z.string().url().max(300).optional(),
  averageCommissionRate: z.number().min(0).max(100).optional(),
});

export const sellerRoutes = new Hono<AppEnv>();

sellerRoutes.get("/", async (c) => {
  const pagination = getPagination(c);

  const conditions = [eq(sellerProfiles.applicationStatus, "approved")];
  if (pagination.q) {
    conditions.push(like(sellerProfiles.fullName, `%${pagination.q}%`));
  }

  const rows = await c
    .get("db")
    .select()
    .from(sellerProfiles)
    .where(and(...conditions))
    .limit(pagination.limit)
    .offset(pagination.offset)
    .orderBy(desc(sellerProfiles.createdAt));

  return ok(c, rows, 200, { page: pagination.page, limit: pagination.limit, total: rows.length });
});

sellerRoutes.get("/:id", async (c) => {
  const sellerId = c.req.param("id");
  const rows = await c.get("db").select().from(sellerProfiles).where(eq(sellerProfiles.userId, sellerId)).limit(1);
  const seller = rows[0];

  if (!seller) {
    throw new HttpError(404, "SELLER_NOT_FOUND", "Seller profile not found.");
  }

  return ok(c, seller);
});

sellerRoutes.put("/:id", async (c) => {
  const sellerId = c.req.param("id");
  ensureSelfOrModerator(c, sellerId);

  const input = await parseJson(c, updateSellerSchema);
  if (input.countryCode && !GCC_COUNTRY_CODES.includes(input.countryCode as (typeof GCC_COUNTRY_CODES)[number])) {
    throw new HttpError(400, "GCC_RESTRICTION", "Seller country must be within GCC during Phase 1.");
  }

  await c
    .get("db")
    .update(sellerProfiles)
    .set({
      fullName: input.fullName,
      bio: input.bio,
      location: input.location,
      countryCode: input.countryCode,
      salesExperienceYears: input.salesExperienceYears,
      industryExpertise: input.industryExpertise ? JSON.stringify(input.industryExpertise) : undefined,
      targetSegments: input.targetSegments ? JSON.stringify(input.targetSegments) : undefined,
      linkedinUrl: input.linkedinUrl,
      averageCommissionRate: input.averageCommissionRate,
      updatedAt: Date.now(),
    })
    .where(eq(sellerProfiles.userId, sellerId));

  const rows = await c.get("db").select().from(sellerProfiles).where(eq(sellerProfiles.userId, sellerId)).limit(1);

  return ok(c, rows[0]);
});

sellerRoutes.get("/:id/matches", async (c) => {
  const sellerId = c.req.param("id");
  ensureSelfOrModerator(c, sellerId);

  const rows = await c
    .get("db")
    .select()
    .from(matches)
    .where(eq(matches.sellerId, sellerId))
    .orderBy(desc(matches.createdAt));

  return ok(c, rows);
});

sellerRoutes.get("/:id/commissions", async (c) => {
  const sellerId = c.req.param("id");
  ensureSelfOrModerator(c, sellerId);

  const rows = await c
    .get("db")
    .select({
      totalCommissions: sql<number>`coalesce(sum(${transactions.sellerCommission}), 0)`,
    })
    .from(transactions)
    .where(and(eq(transactions.sellerId, sellerId), eq(transactions.status, "released")));

  return ok(c, {
    totalCommissions: Number(rows[0]?.totalCommissions ?? 0),
  });
});

sellerRoutes.get("/:id/analytics", async (c) => {
  const sellerId = c.req.param("id");
  ensureSelfOrModerator(c, sellerId);

  const [statusRows, releasedRows] = await Promise.all([
    c
      .get("db")
      .select({
        status: matches.status,
        total: sql<number>`count(*)`,
      })
      .from(matches)
      .where(eq(matches.sellerId, sellerId))
      .groupBy(matches.status),
    c
      .get("db")
      .select({
        releasedCount: sql<number>`count(*)`,
      })
      .from(transactions)
      .where(and(eq(transactions.sellerId, sellerId), eq(transactions.status, "released"))),
  ]);

  const totalsByStatus = statusRows.reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = Number(row.total);
    return acc;
  }, {});

  const completed = Number(totalsByStatus.completed ?? 0);
  const total = Object.values(totalsByStatus).reduce((sum, value) => sum + value, 0);

  return ok(c, {
    totalsByStatus,
    conversionRate: total === 0 ? 0 : completed / total,
    releasedTransactions: Number(releasedRows[0]?.releasedCount ?? 0),
  });
});
