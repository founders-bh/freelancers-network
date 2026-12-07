/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { projects, reviews } from "#app/db/schema";
import { getRequiredSession } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { ulid } from "#app/server/lib/ulid";
import { MAX_REVIEW_COMMENT_LENGTH } from "#app/shared/constants";

const ratingSchema = z.number().int().min(1).max(5);

const createReviewSchema = z.object({
  projectId: z.string().min(20).max(36),
  revieweeId: z.string().min(20).max(36),
  rating: ratingSchema,
  communicationRating: ratingSchema.optional(),
  qualityRating: ratingSchema.optional(),
  timelinessRating: ratingSchema.optional(),
  professionalismRating: ratingSchema.optional(),
  comment: z.string().trim().max(MAX_REVIEW_COMMENT_LENGTH).optional(),
});

const responseSchema = z.object({
  response: z.string().trim().max(MAX_REVIEW_COMMENT_LENGTH),
});

export const reviewRoutes = new Hono<AppEnv>();

reviewRoutes.post("/", async (c) => {
  const session = getRequiredSession(c);
  const input = await parseJson(c, createReviewSchema);

  const projectRows = await c.get("db").select().from(projects).where(eq(projects.id, input.projectId)).limit(1);
  const project = projectRows[0];
  if (!project) {
    throw new HttpError(404, "PROJECT_NOT_FOUND", "Project not found.");
  }

  if (![project.clientId, project.assignedCreatorId].includes(session.user.id)) {
    throw new HttpError(403, "FORBIDDEN", "Only project participants can submit reviews.");
  }

  if (project.status !== "completed") {
    throw new HttpError(400, "PROJECT_NOT_COMPLETED", "Reviews can only be submitted for completed projects.");
  }

  const existing = await c
    .get("db")
    .select()
    .from(reviews)
    .where(
      and(
        eq(reviews.projectId, input.projectId),
        eq(reviews.reviewerId, session.user.id),
        eq(reviews.revieweeId, input.revieweeId),
      ),
    )
    .limit(1);

  if (existing[0]) {
    throw new HttpError(409, "REVIEW_EXISTS", "You already reviewed this user for this project.");
  }

  const now = Date.now();
  const reviewerType = session.user.userType === "client" ? "client" : "creator";

  await c
    .get("db")
    .insert(reviews)
    .values({
      id: ulid(),
      projectId: input.projectId,
      reviewerId: session.user.id,
      revieweeId: input.revieweeId,
      reviewerType,
      rating: input.rating,
      communicationRating: input.communicationRating,
      qualityRating: input.qualityRating,
      timelinessRating: input.timelinessRating,
      professionalismRating: input.professionalismRating,
      comment: input.comment ?? null,
      response: null,
      createdAt: now,
      updatedAt: now,
    });

  return ok(c, { submitted: true }, 201);
});

reviewRoutes.get("/project/:projectId", async (c) => {
  const projectId = c.req.param("projectId");
  const rows = await c
    .get("db")
    .select()
    .from(reviews)
    .where(eq(reviews.projectId, projectId))
    .orderBy(desc(reviews.createdAt));

  return ok(c, rows);
});

reviewRoutes.get("/user/:userId", async (c) => {
  const userId = c.req.param("userId");
  const rows = await c
    .get("db")
    .select()
    .from(reviews)
    .where(eq(reviews.revieweeId, userId))
    .orderBy(desc(reviews.createdAt));

  return ok(c, rows);
});

reviewRoutes.put("/:id/response", async (c) => {
  const reviewId = c.req.param("id");
  const session = getRequiredSession(c);
  const input = await parseJson(c, responseSchema);

  const rows = await c.get("db").select().from(reviews).where(eq(reviews.id, reviewId)).limit(1);
  const review = rows[0];
  if (!review) {
    throw new HttpError(404, "REVIEW_NOT_FOUND", "Review not found.");
  }

  if (review.revieweeId !== session.user.id && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only the review recipient can respond.");
  }

  await c
    .get("db")
    .update(reviews)
    .set({
      response: input.response,
      updatedAt: Date.now(),
    })
    .where(eq(reviews.id, reviewId));

  return ok(c, { updated: true });
});
