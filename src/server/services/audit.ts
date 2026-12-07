/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { auditLogs } from "#app/db/schema";
import type { AppDb } from "#app/server/db";
import { ulid } from "#app/server/lib/ulid";

export type AuditLogInput = {
  actorUserId?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export const writeAuditLog = async (db: AppDb, input: AuditLogInput): Promise<void> => {
  await db.insert(auditLogs).values({
    id: ulid(),
    actorUserId: input.actorUserId ?? null,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId ?? null,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    ipAddress: input.ipAddress ?? null,
    userAgent: input.userAgent ?? null,
    createdAt: Date.now(),
  });
};
