/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { notifications } from "#app/db/schema";
import { getRequiredSession } from "#app/server/lib/guards";
import { HttpError, ok } from "#app/server/lib/http";

export const notificationRoutes = new Hono<AppEnv>();

notificationRoutes.get("/", async (c) => {
  const session = getRequiredSession(c);
  const rows = await c
    .get("db")
    .select()
    .from(notifications)
    .where(eq(notifications.userId, session.user.id))
    .orderBy(desc(notifications.createdAt));

  return ok(c, rows);
});

notificationRoutes.put("/:id/read", async (c) => {
  const session = getRequiredSession(c);
  const notificationId = c.req.param("id");

  const rows = await c.get("db").select().from(notifications).where(eq(notifications.id, notificationId)).limit(1);
  const notification = rows[0];

  if (!notification) {
    throw new HttpError(404, "NOTIFICATION_NOT_FOUND", "Notification not found.");
  }

  if (notification.userId !== session.user.id && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to update this notification.");
  }

  await c
    .get("db")
    .update(notifications)
    .set({
      read: true,
    })
    .where(eq(notifications.id, notificationId));

  return ok(c, { updated: true });
});

notificationRoutes.put("/read-all", async (c) => {
  const session = getRequiredSession(c);

  await c
    .get("db")
    .update(notifications)
    .set({
      read: true,
    })
    .where(and(eq(notifications.userId, session.user.id), eq(notifications.read, false)));

  return ok(c, { updated: true });
});

notificationRoutes.delete("/:id", async (c) => {
  const session = getRequiredSession(c);
  const notificationId = c.req.param("id");

  const rows = await c.get("db").select().from(notifications).where(eq(notifications.id, notificationId)).limit(1);
  const notification = rows[0];

  if (!notification) {
    throw new HttpError(404, "NOTIFICATION_NOT_FOUND", "Notification not found.");
  }

  if (notification.userId !== session.user.id && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "You are not allowed to delete this notification.");
  }

  await c.get("db").delete(notifications).where(eq(notifications.id, notificationId));

  return ok(c, { deleted: true });
});
