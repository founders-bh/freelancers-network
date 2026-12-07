/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, desc, eq, like, sql } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { creatorProfiles, fileUploads, projects, reviews, transactions } from "#app/db/schema";
import { uploadToBucket } from "#app/server/integrations/storage";
import { ensureSelfOrModerator } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { getPagination } from "#app/server/lib/query";
import { ulid } from "#app/server/lib/ulid";
import { GCC_COUNTRY_CODES, PROJECT_CATEGORIES } from "#app/shared/types";

const updateCreatorSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  professionalTitle: z.string().trim().max(120).optional(),
  category: z.enum(PROJECT_CATEGORIES).optional(),
  specializations: z.array(z.string().trim().min(1).max(50)).max(40).optional(),
  bio: z.string().trim().max(2000).optional(),
  location: z.string().trim().max(120).optional(),
  countryCode: z.string().trim().toUpperCase().length(2).optional(),
  hourlyRate: z.number().min(0).max(100000).optional(),
  yearsExperience: z.number().int().min(0).max(80).optional(),
  languages: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  availabilityStatus: z.enum(["available", "busy", "unavailable"]).optional(),
  portfolioUrl: z.string().url().max(300).optional(),
  linkedinUrl: z.string().url().max(300).optional(),
  githubUrl: z.string().url().max(300).optional(),
  websiteUrl: z.string().url().max(300).optional(),
});

const withdrawSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().length(3).default("USD"),
  ibanOrWalletInfo: z.string().trim().min(8).max(120),
});

export const creatorRoutes = new Hono<AppEnv>();

creatorRoutes.get("/", async (c) => {
  const pagination = getPagination(c);
  const category = c.req.query("category");

  const conditions = [eq(creatorProfiles.applicationStatus, "approved")];
  if (category && PROJECT_CATEGORIES.includes(category as (typeof PROJECT_CATEGORIES)[number])) {
    conditions.push(eq(creatorProfiles.category, category as (typeof PROJECT_CATEGORIES)[number]));
  }
  if (pagination.q) {
    conditions.push(like(creatorProfiles.fullName, `%${pagination.q}%`));
  }

  const rows = await c
    .get("db")
    .select()
    .from(creatorProfiles)
    .where(and(...conditions))
    .limit(pagination.limit)
    .offset(pagination.offset)
    .orderBy(desc(creatorProfiles.createdAt));

  return ok(c, rows, 200, { page: pagination.page, limit: pagination.limit, total: rows.length });
});

creatorRoutes.get("/:id", async (c) => {
  const creatorId = c.req.param("id");
  const rows = await c.get("db").select().from(creatorProfiles).where(eq(creatorProfiles.userId, creatorId)).limit(1);
  const profile = rows[0];

  if (!profile) {
    throw new HttpError(404, "CREATOR_NOT_FOUND", "Creator profile not found.");
  }

  return ok(c, profile);
});

creatorRoutes.put("/:id", async (c) => {
  const creatorId = c.req.param("id");
  ensureSelfOrModerator(c, creatorId);

  const input = await parseJson(c, updateCreatorSchema);

  if (input.countryCode && !GCC_COUNTRY_CODES.includes(input.countryCode as (typeof GCC_COUNTRY_CODES)[number])) {
    throw new HttpError(400, "GCC_RESTRICTION", "Creator country must be within GCC during Phase 1.");
  }

  await c
    .get("db")
    .update(creatorProfiles)
    .set({
      fullName: input.fullName,
      professionalTitle: input.professionalTitle,
      category: input.category,
      specializations: input.specializations ? JSON.stringify(input.specializations) : undefined,
      bio: input.bio,
      location: input.location,
      countryCode: input.countryCode,
      hourlyRate: input.hourlyRate,
      yearsExperience: input.yearsExperience,
      languages: input.languages ? JSON.stringify(input.languages) : undefined,
      availabilityStatus: input.availabilityStatus,
      portfolioUrl: input.portfolioUrl,
      linkedinUrl: input.linkedinUrl,
      githubUrl: input.githubUrl,
      websiteUrl: input.websiteUrl,
      updatedAt: Date.now(),
    })
    .where(eq(creatorProfiles.userId, creatorId));

  const updated = await c
    .get("db")
    .select()
    .from(creatorProfiles)
    .where(eq(creatorProfiles.userId, creatorId))
    .limit(1);

  return ok(c, updated[0]);
});

creatorRoutes.post("/:id/portfolio", async (c) => {
  const creatorId = c.req.param("id");
  ensureSelfOrModerator(c, creatorId);

  const formData = await c.req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    throw new HttpError(400, "FILE_REQUIRED", "Portfolio file is required.");
  }

  const buffer = await file.arrayBuffer();
  const upload = await uploadToBucket(c.env.PORTFOLIO_BUCKET, "portfolios", file.name, buffer, file.type);

  const fileId = ulid();
  await c
    .get("db")
    .insert(fileUploads)
    .values({
      id: fileId,
      userId: creatorId,
      bucket: c.env.PORTFOLIO_BUCKET ? "portfolios" : "mock",
      objectKey: upload.key,
      url: upload.url,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      createdAt: Date.now(),
    });

  return ok(c, { itemId: fileId, url: upload.url }, 201);
});

creatorRoutes.delete("/:id/portfolio/:itemId", async (c) => {
  const creatorId = c.req.param("id");
  const itemId = c.req.param("itemId");

  ensureSelfOrModerator(c, creatorId);

  await c
    .get("db")
    .delete(fileUploads)
    .where(and(eq(fileUploads.id, itemId), eq(fileUploads.userId, creatorId)));

  return ok(c, { deleted: true });
});

creatorRoutes.get("/:id/projects", async (c) => {
  const creatorId = c.req.param("id");
  const rows = await c
    .get("db")
    .select()
    .from(projects)
    .where(eq(projects.assignedCreatorId, creatorId))
    .orderBy(desc(projects.createdAt));

  return ok(c, rows);
});

creatorRoutes.get("/:id/reviews", async (c) => {
  const creatorId = c.req.param("id");
  const rows = await c
    .get("db")
    .select()
    .from(reviews)
    .where(eq(reviews.revieweeId, creatorId))
    .orderBy(desc(reviews.createdAt));

  return ok(c, rows);
});

creatorRoutes.get("/:id/earnings", async (c) => {
  const creatorId = c.req.param("id");
  ensureSelfOrModerator(c, creatorId);

  const rows = await c
    .get("db")
    .select({
      totalEarnings: sql<number>`coalesce(sum(${transactions.amount}), 0)`,
    })
    .from(transactions)
    .where(and(eq(transactions.creatorId, creatorId), eq(transactions.status, "released")));

  return ok(c, {
    totalEarnings: Number(rows[0]?.totalEarnings ?? 0),
  });
});

creatorRoutes.post("/:id/withdraw", async (c) => {
  const creatorId = c.req.param("id");
  ensureSelfOrModerator(c, creatorId);

  const input = await parseJson(c, withdrawSchema);

  if (input.amount < 50) {
    throw new HttpError(400, "MIN_WITHDRAWAL", "Minimum withdrawal threshold is 50.");
  }

  return ok(
    c,
    {
      requestId: ulid(),
      status: "requested",
      amount: input.amount,
      currency: input.currency,
      processingTime: "3-5 business days",
    },
    201,
  );
});
