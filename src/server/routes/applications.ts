/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { desc, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { applications, creatorProfiles, sellerProfiles, users } from "#app/db/schema";
import { notifyTelegramGroup } from "#app/server/integrations/telegram";
import { getRequiredSession } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { ulid } from "#app/server/lib/ulid";
import { GCC_COUNTRY_CODES } from "#app/shared/types";

const submitApplicationSchema = z.object({
  userType: z.enum(["creator", "seller"]),
  countryCode: z.string().toUpperCase().length(2),
  portfolioUrls: z.array(z.string().url().max(400)).max(20).optional(),
  workSamples: z.array(z.string().url().max(400)).max(20).optional(),
  skills: z.array(z.string().trim().min(1).max(50)).max(40).optional(),
  salesBackground: z.string().trim().max(3000).optional(),
  references: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
  questionnaireResponses: z.record(z.string(), z.unknown()).optional(),
});

const updateApplicationSchema = submitApplicationSchema.partial();

const scheduleInterviewSchema = z.object({
  interviewScheduledAt: z.number().int().positive(),
  interviewNotes: z.string().trim().max(2000).optional(),
});

const moderationSchema = z.object({
  reviewNotes: z.string().trim().max(2000).optional(),
  rejectionReason: z.string().trim().max(2000).optional(),
});

export const applicationRoutes = new Hono<AppEnv>();

applicationRoutes.post("/", async (c) => {
  const session = getRequiredSession(c);
  if (!["creator", "seller"].includes(session.user.userType)) {
    throw new HttpError(403, "FORBIDDEN", "Only creators and sellers can submit applications.");
  }

  const input = await parseJson(c, submitApplicationSchema);

  if (input.userType !== session.user.userType) {
    throw new HttpError(400, "INVALID_USER_TYPE", "Application type must match your account type.");
  }

  if (!GCC_COUNTRY_CODES.includes(input.countryCode as (typeof GCC_COUNTRY_CODES)[number])) {
    throw new HttpError(400, "GCC_RESTRICTION", "Only GCC-based creators and sellers are allowed during Phase 1.");
  }

  const now = Date.now();
  const applicationId = ulid();

  await c
    .get("db")
    .insert(applications)
    .values({
      id: applicationId,
      userId: session.user.id,
      userType: input.userType,
      portfolioUrls: input.portfolioUrls ? JSON.stringify(input.portfolioUrls) : null,
      workSamples: input.workSamples ? JSON.stringify(input.workSamples) : null,
      skills: input.skills ? JSON.stringify(input.skills) : null,
      salesBackground: input.salesBackground ?? null,
      references: input.references ? JSON.stringify(input.references) : null,
      questionnaireResponses: input.questionnaireResponses ? JSON.stringify(input.questionnaireResponses) : null,
      status: "pending",
      interviewScheduledAt: null,
      interviewNotes: null,
      reviewedBy: null,
      reviewNotes: null,
      createdAt: now,
      updatedAt: now,
    });

  return ok(c, { applicationId, status: "pending" }, 201);
});

applicationRoutes.get("/pending", async (c) => {
  const session = getRequiredSession(c);
  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only moderators can access pending applications.");
  }

  const rows = await c
    .get("db")
    .select()
    .from(applications)
    .where(inArray(applications.status, ["pending", "under_review", "interview_scheduled"]))
    .orderBy(desc(applications.createdAt));

  return ok(c, rows);
});

applicationRoutes.get("/:id", async (c) => {
  const appId = c.req.param("id");
  const session = getRequiredSession(c);

  const rows = await c.get("db").select().from(applications).where(eq(applications.id, appId)).limit(1);
  const application = rows[0];

  if (!application) {
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }

  if (session.user.userType !== "moderator" && session.user.id !== application.userId) {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to access this application.");
  }

  return ok(c, application);
});

applicationRoutes.put("/:id", async (c) => {
  const appId = c.req.param("id");
  const session = getRequiredSession(c);
  const input = await parseJson(c, updateApplicationSchema);

  const rows = await c.get("db").select().from(applications).where(eq(applications.id, appId)).limit(1);
  const application = rows[0];

  if (!application) {
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }

  if (session.user.id !== application.userId) {
    throw new HttpError(403, "FORBIDDEN", "You can only update your own application.");
  }

  if (!["pending", "under_review"].includes(application.status)) {
    throw new HttpError(400, "APPLICATION_LOCKED", "This application can no longer be updated.");
  }

  await c
    .get("db")
    .update(applications)
    .set({
      userType: input.userType,
      portfolioUrls: input.portfolioUrls ? JSON.stringify(input.portfolioUrls) : undefined,
      workSamples: input.workSamples ? JSON.stringify(input.workSamples) : undefined,
      skills: input.skills ? JSON.stringify(input.skills) : undefined,
      salesBackground: input.salesBackground,
      references: input.references ? JSON.stringify(input.references) : undefined,
      questionnaireResponses: input.questionnaireResponses ? JSON.stringify(input.questionnaireResponses) : undefined,
      updatedAt: Date.now(),
    })
    .where(eq(applications.id, appId));

  return ok(c, { updated: true });
});

applicationRoutes.post("/:id/schedule-interview", async (c) => {
  const appId = c.req.param("id");
  const session = getRequiredSession(c);

  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only moderators can schedule interviews.");
  }

  const input = await parseJson(c, scheduleInterviewSchema);

  await c
    .get("db")
    .update(applications)
    .set({
      status: "interview_scheduled",
      interviewScheduledAt: input.interviewScheduledAt,
      interviewNotes: input.interviewNotes ?? null,
      reviewedBy: session.user.id,
      updatedAt: Date.now(),
    })
    .where(eq(applications.id, appId));

  return ok(c, { scheduled: true });
});

applicationRoutes.post("/:id/approve", async (c) => {
  const appId = c.req.param("id");
  const session = getRequiredSession(c);

  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only moderators can approve applications.");
  }

  const input = await parseJson(c, moderationSchema);

  const appRows = await c.get("db").select().from(applications).where(eq(applications.id, appId)).limit(1);
  const application = appRows[0];

  if (!application) {
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "Application not found.");
  }

  await c
    .get("db")
    .update(applications)
    .set({
      status: "approved",
      reviewedBy: session.user.id,
      reviewNotes: input.reviewNotes ?? null,
      updatedAt: Date.now(),
    })
    .where(eq(applications.id, appId));

  await c
    .get("db")
    .update(users)
    .set({
      status: "active",
      updatedAt: Date.now(),
    })
    .where(eq(users.id, application.userId));

  const now = Date.now();

  if (application.userType === "creator") {
    const existing = await c
      .get("db")
      .select()
      .from(creatorProfiles)
      .where(eq(creatorProfiles.userId, application.userId))
      .limit(1);

    if (!existing[0]) {
      await c.get("db").insert(creatorProfiles).values({
        id: ulid(),
        userId: application.userId,
        fullName: "Pending Profile Completion",
        professionalTitle: null,
        category: "application",
        specializations: application.skills,
        bio: null,
        location: "GCC",
        countryCode: "BH",
        hourlyRate: null,
        yearsExperience: null,
        languages: null,
        availabilityStatus: "available",
        portfolioUrl: null,
        linkedinUrl: null,
        githubUrl: null,
        websiteUrl: null,
        averageRating: 0,
        totalReviews: 0,
        totalProjects: 0,
        totalEarnings: 0,
        bankAccountVerified: false,
        applicationStatus: "approved",
        applicationDate: application.createdAt,
        approvalDate: now,
        rejectionReason: null,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  if (application.userType === "seller") {
    const existing = await c
      .get("db")
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.userId, application.userId))
      .limit(1);

    if (!existing[0]) {
      await c.get("db").insert(sellerProfiles).values({
        id: ulid(),
        userId: application.userId,
        fullName: "Pending Profile Completion",
        bio: null,
        location: "GCC",
        countryCode: "BH",
        salesExperienceYears: null,
        industryExpertise: null,
        targetSegments: null,
        linkedinUrl: null,
        totalCommissions: 0,
        totalMatches: 0,
        successfulProjects: 0,
        conversionRate: 0,
        averageCommissionRate: null,
        applicationStatus: "approved",
        applicationDate: application.createdAt,
        approvalDate: now,
        rejectionReason: null,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  await notifyTelegramGroup(c.env, `Application approved for user ${application.userId}`);

  return ok(c, { approved: true });
});

applicationRoutes.post("/:id/reject", async (c) => {
  const appId = c.req.param("id");
  const session = getRequiredSession(c);

  if (session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only moderators can reject applications.");
  }

  const input = await parseJson(c, moderationSchema);

  await c
    .get("db")
    .update(applications)
    .set({
      status: "rejected",
      reviewedBy: session.user.id,
      reviewNotes: input.reviewNotes ?? null,
      updatedAt: Date.now(),
    })
    .where(eq(applications.id, appId));

  return ok(c, { rejected: true });
});
