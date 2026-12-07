/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, desc, eq, like } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { projectApplications, projects } from "#app/db/schema";
import { getRequiredSession } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { getPagination } from "#app/server/lib/query";
import { ulid } from "#app/server/lib/ulid";
import { PROJECT_CATEGORIES } from "#app/shared/types";

const projectPayloadSchema = z.object({
  title: z.string().trim().min(5).max(150),
  description: z.string().trim().min(20).max(5000),
  category: z.enum(PROJECT_CATEGORIES),
  budgetType: z.enum(["fixed", "hourly"]).optional(),
  budgetMin: z.number().min(0).optional(),
  budgetMax: z.number().min(0).optional(),
  timelineDays: z.number().int().min(1).max(3650).optional(),
  deadline: z.number().int().optional(),
  attachments: z.array(z.string().url().max(400)).max(20).optional(),
  status: z.enum(["draft", "open", "in_progress", "completed", "cancelled", "disputed"]).optional(),
  assignedCreatorId: z.string().min(20).max(36).optional(),
  matchedBySellerId: z.string().min(20).max(36).optional(),
});

const projectApplySchema = z.object({
  proposal: z.string().trim().min(10).max(3000).optional(),
});

export const projectRoutes = new Hono<AppEnv>();

projectRoutes.get("/", async (c) => {
  const pagination = getPagination(c);
  const category = c.req.query("category");
  const status = c.req.query("status");

  const conditions = [];
  if (category && PROJECT_CATEGORIES.includes(category as (typeof PROJECT_CATEGORIES)[number])) {
    conditions.push(eq(projects.category, category as (typeof PROJECT_CATEGORIES)[number]));
  }
  if (status) {
    conditions.push(eq(projects.status, status as typeof projects.$inferSelect.status));
  }
  if (pagination.q) {
    conditions.push(like(projects.title, `%${pagination.q}%`));
  }

  const rows = await c
    .get("db")
    .select()
    .from(projects)
    .where(conditions.length ? and(...conditions) : undefined)
    .limit(pagination.limit)
    .offset(pagination.offset)
    .orderBy(desc(projects.createdAt));

  return ok(c, rows, 200, { page: pagination.page, limit: pagination.limit, total: rows.length });
});

projectRoutes.post("/", async (c) => {
  const session = getRequiredSession(c);
  if (session.user.userType !== "client" && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only clients can create projects.");
  }

  const input = await parseJson(c, projectPayloadSchema);
  const now = Date.now();
  const projectId = ulid();

  await c
    .get("db")
    .insert(projects)
    .values({
      id: projectId,
      clientId: session.user.id,
      title: input.title,
      description: input.description,
      category: input.category,
      budgetType: input.budgetType,
      budgetMin: input.budgetMin,
      budgetMax: input.budgetMax,
      timelineDays: input.timelineDays,
      deadline: input.deadline,
      status: input.status ?? "open",
      assignedCreatorId: input.assignedCreatorId,
      matchedBySellerId: input.matchedBySellerId,
      attachments: input.attachments ? JSON.stringify(input.attachments) : null,
      createdAt: now,
      updatedAt: now,
      startedAt: null,
      completedAt: null,
    });

  const rows = await c.get("db").select().from(projects).where(eq(projects.id, projectId)).limit(1);

  return ok(c, rows[0], 201);
});

projectRoutes.get("/:id", async (c) => {
  const projectId = c.req.param("id");
  const rows = await c.get("db").select().from(projects).where(eq(projects.id, projectId)).limit(1);
  const project = rows[0];

  if (!project) {
    throw new HttpError(404, "PROJECT_NOT_FOUND", "Project not found.");
  }

  return ok(c, project);
});

projectRoutes.put("/:id", async (c) => {
  const projectId = c.req.param("id");
  const session = getRequiredSession(c);

  const rows = await c.get("db").select().from(projects).where(eq(projects.id, projectId)).limit(1);
  const existing = rows[0];

  if (!existing) {
    throw new HttpError(404, "PROJECT_NOT_FOUND", "Project not found.");
  }

  if (existing.clientId !== session.user.id && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "You can only update your own projects.");
  }

  const input = await parseJson(c, projectPayloadSchema.partial());

  await c
    .get("db")
    .update(projects)
    .set({
      ...input,
      attachments: input.attachments ? JSON.stringify(input.attachments) : undefined,
      updatedAt: Date.now(),
    })
    .where(eq(projects.id, projectId));

  const updated = await c.get("db").select().from(projects).where(eq(projects.id, projectId)).limit(1);

  return ok(c, updated[0]);
});

projectRoutes.delete("/:id", async (c) => {
  const projectId = c.req.param("id");
  const session = getRequiredSession(c);

  const rows = await c.get("db").select().from(projects).where(eq(projects.id, projectId)).limit(1);
  const existing = rows[0];

  if (!existing) {
    throw new HttpError(404, "PROJECT_NOT_FOUND", "Project not found.");
  }

  if (existing.clientId !== session.user.id && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "You can only delete your own projects.");
  }

  await c.get("db").delete(projects).where(eq(projects.id, projectId));

  return ok(c, { deleted: true });
});

projectRoutes.post("/:id/apply", async (c) => {
  const projectId = c.req.param("id");
  const session = getRequiredSession(c);

  if (session.user.userType !== "creator") {
    throw new HttpError(403, "FORBIDDEN", "Only creators can apply to projects.");
  }

  const input = await parseJson(c, projectApplySchema);

  const rows = await c.get("db").select().from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!rows[0]) {
    throw new HttpError(404, "PROJECT_NOT_FOUND", "Project not found.");
  }

  await c
    .get("db")
    .insert(projectApplications)
    .values({
      id: ulid(),
      projectId,
      creatorId: session.user.id,
      proposal: input.proposal ?? null,
      status: "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

  return ok(c, { applied: true }, 201);
});

projectRoutes.get("/:id/applicants", async (c) => {
  const projectId = c.req.param("id");
  const session = getRequiredSession(c);

  const rows = await c.get("db").select().from(projects).where(eq(projects.id, projectId)).limit(1);
  const project = rows[0];

  if (!project) {
    throw new HttpError(404, "PROJECT_NOT_FOUND", "Project not found.");
  }

  if (project.clientId !== session.user.id && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only the project owner can view applicants.");
  }

  const applicants = await c
    .get("db")
    .select()
    .from(projectApplications)
    .where(eq(projectApplications.projectId, projectId))
    .orderBy(desc(projectApplications.createdAt));

  return ok(c, applicants);
});
