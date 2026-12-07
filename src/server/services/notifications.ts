/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { notifications } from "#app/db/schema";
import type { AppDb } from "#app/server/db";
import type { NotificationType } from "#app/shared/types";
import { ulid } from "#app/server/lib/ulid";

export const createNotification = async (
  db: AppDb,
  input: {
    userId: string;
    type: NotificationType | string;
    title: string;
    message: string;
    link?: string;
  },
): Promise<void> => {
  await db.insert(notifications).values({
    id: ulid(),
    userId: input.userId,
    type: input.type,
    title: input.title,
    message: input.message,
    link: input.link ?? null,
    read: false,
    createdAt: Date.now(),
  });
};
