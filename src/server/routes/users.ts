/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { authSessions, clientProfiles, creatorProfiles, fileUploads, sellerProfiles, users } from "#app/db/schema";
import { ensureSelfOrModerator } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { ulid } from "#app/server/lib/ulid";
import { uploadToBucket } from "#app/server/integrations/storage";

const updateUserSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/u, "Invalid phone format")
    .optional(),
  fullName: z.string().trim().min(2).max(120).optional(),
  companyName: z.string().trim().max(120).optional(),
  businessType: z.string().trim().max(80).optional(),
  industry: z.string().trim().max(80).optional(),
  location: z.string().trim().max(120).optional(),
  timezone: z.string().trim().max(64).optional(),
});

export const userRoutes = new Hono<AppEnv>();

userRoutes.get("/:id", async (c) => {
  const userId = c.req.param("id");

  ensureSelfOrModerator(c, userId);

  const userRows = await c.get("db").select().from(users).where(eq(users.id, userId)).limit(1);
  const user = userRows[0];
  if (!user) {
    throw new HttpError(404, "USER_NOT_FOUND", "User not found.");
  }

  let profile: Record<string, unknown> | null = null;
  if (user.userType === "client") {
    profile =
      (await c.get("db").select().from(clientProfiles).where(eq(clientProfiles.userId, userId)).limit(1))[0] ?? null;
  }

  if (user.userType === "creator") {
    profile =
      (await c.get("db").select().from(creatorProfiles).where(eq(creatorProfiles.userId, userId)).limit(1))[0] ?? null;
  }

  if (user.userType === "seller") {
    profile =
      (await c.get("db").select().from(sellerProfiles).where(eq(sellerProfiles.userId, userId)).limit(1))[0] ?? null;
  }

  return ok(c, { user, profile });
});

userRoutes.put("/:id", async (c) => {
  const userId = c.req.param("id");
  const input = await parseJson(c, updateUserSchema);

  ensureSelfOrModerator(c, userId);

  const db = c.get("db");
  const userRows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const user = userRows[0];

  if (!user) {
    throw new HttpError(404, "USER_NOT_FOUND", "User not found.");
  }

  await db
    .update(users)
    .set({
      phone: input.phone ?? user.phone,
      updatedAt: Date.now(),
    })
    .where(eq(users.id, userId));

  if (input.fullName && user.userType === "client") {
    await db
      .update(clientProfiles)
      .set({
        fullName: input.fullName,
        companyName: input.companyName,
        businessType: input.businessType,
        industry: input.industry,
        location: input.location,
        timezone: input.timezone,
        updatedAt: Date.now(),
      })
      .where(eq(clientProfiles.userId, userId));
  }

  if (input.fullName && user.userType === "creator") {
    await db
      .update(creatorProfiles)
      .set({
        fullName: input.fullName,
        location: input.location,
        updatedAt: Date.now(),
      })
      .where(eq(creatorProfiles.userId, userId));
  }

  if (input.fullName && user.userType === "seller") {
    await db
      .update(sellerProfiles)
      .set({
        fullName: input.fullName,
        location: input.location,
        updatedAt: Date.now(),
      })
      .where(eq(sellerProfiles.userId, userId));
  }

  const updated = await db.select().from(users).where(eq(users.id, userId)).limit(1);

  return ok(c, updated[0]);
});

userRoutes.post("/:id/avatar", async (c) => {
  const userId = c.req.param("id");

  ensureSelfOrModerator(c, userId);

  const formData = await c.req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    throw new HttpError(400, "FILE_REQUIRED", "Avatar file is required.");
  }

  const fileBuffer = await file.arrayBuffer();
  const upload = await uploadToBucket(c.env.DOCUMENTS_BUCKET, "avatars", file.name, fileBuffer, file.type);

  await c
    .get("db")
    .insert(fileUploads)
    .values({
      id: ulid(),
      userId,
      bucket: c.env.DOCUMENTS_BUCKET ? "documents" : "mock",
      objectKey: upload.key,
      url: upload.url,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      createdAt: Date.now(),
    });

  return ok(c, {
    uploaded: true,
    url: upload.url,
    key: upload.key,
  });
});

userRoutes.delete("/:id", async (c) => {
  const userId = c.req.param("id");
  ensureSelfOrModerator(c, userId);

  const db = c.get("db");
  await db.delete(users).where(eq(users.id, userId));

  const session = c.get("authSession");
  if (session && session.user.id === userId) {
    await db.delete(authSessions).where(and(eq(authSessions.userId, userId), eq(authSessions.id, session.id)));
  }

  return ok(c, { deleted: true });
});
