/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, desc, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { conversationParticipants, fileUploads, messages } from "#app/db/schema";
import { uploadToBucket } from "#app/server/integrations/storage";
import { getRequiredSession } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { ulid } from "#app/server/lib/ulid";
import { MAX_MESSAGE_ATTACHMENT_BYTES } from "#app/shared/constants";

const sendMessageSchema = z.object({
  conversationId: z.string().trim().min(8).max(120),
  receiverId: z.string().min(20).max(36),
  content: z.string().trim().min(1).max(4000),
  attachments: z.array(z.string().url().max(400)).max(10).optional(),
});

export const messageRoutes = new Hono<AppEnv>();

messageRoutes.get("/ws/:conversationId", async (c) => {
  const session = getRequiredSession(c);
  const conversationId = c.req.param("conversationId");

  const participants = await c
    .get("db")
    .select()
    .from(conversationParticipants)
    .where(
      and(
        eq(conversationParticipants.conversationId, conversationId),
        eq(conversationParticipants.userId, session.user.id),
      ),
    )
    .limit(1);

  if (!participants[0]) {
    throw new HttpError(403, "FORBIDDEN", "You are not a participant in this conversation.");
  }

  if (!c.env.CHAT_DO) {
    throw new HttpError(503, "CHAT_NOT_CONFIGURED", "Real-time chat transport is not configured.");
  }

  const durableId = c.env.CHAT_DO.idFromName(conversationId);
  const stub = c.env.CHAT_DO.get(durableId);

  return stub.fetch(c.req.raw);
});

messageRoutes.get("/conversations", async (c) => {
  const session = getRequiredSession(c);

  const rows = await c
    .get("db")
    .select({
      conversationId: conversationParticipants.conversationId,
      lastMessageAt: sql<number>`max(${messages.createdAt})`,
      unreadCount: sql<number>`sum(case when ${messages.receiverId} = ${session.user.id} and ${messages.read} = 0 then 1 else 0 end)`,
    })
    .from(conversationParticipants)
    .leftJoin(messages, eq(messages.conversationId, conversationParticipants.conversationId))
    .where(eq(conversationParticipants.userId, session.user.id))
    .groupBy(conversationParticipants.conversationId)
    .orderBy(desc(sql`max(${messages.createdAt})`));

  return ok(c, rows);
});

messageRoutes.get("/conversation/:conversationId", async (c) => {
  const session = getRequiredSession(c);
  const conversationId = c.req.param("conversationId");

  const participants = await c
    .get("db")
    .select()
    .from(conversationParticipants)
    .where(
      and(
        eq(conversationParticipants.conversationId, conversationId),
        eq(conversationParticipants.userId, session.user.id),
      ),
    )
    .limit(1);

  if (!participants[0]) {
    throw new HttpError(403, "FORBIDDEN", "You are not a participant in this conversation.");
  }

  const rows = await c
    .get("db")
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(desc(messages.createdAt));

  return ok(c, rows);
});

messageRoutes.post("/", async (c) => {
  const session = getRequiredSession(c);
  const input = await parseJson(c, sendMessageSchema);

  if (input.receiverId === session.user.id) {
    throw new HttpError(400, "INVALID_RECEIVER", "Sender and receiver cannot be the same user.");
  }

  const participantRows = await c
    .get("db")
    .select()
    .from(conversationParticipants)
    .where(
      and(
        eq(conversationParticipants.conversationId, input.conversationId),
        eq(conversationParticipants.userId, session.user.id),
      ),
    )
    .limit(1);

  if (!participantRows[0]) {
    await c
      .get("db")
      .insert(conversationParticipants)
      .values([
        {
          id: ulid(),
          conversationId: input.conversationId,
          userId: session.user.id,
          createdAt: Date.now(),
        },
        {
          id: ulid(),
          conversationId: input.conversationId,
          userId: input.receiverId,
          createdAt: Date.now(),
        },
      ]);
  }

  const messageId = ulid();

  await c
    .get("db")
    .insert(messages)
    .values({
      id: messageId,
      conversationId: input.conversationId,
      senderId: session.user.id,
      receiverId: input.receiverId,
      content: input.content,
      attachments: input.attachments ? JSON.stringify(input.attachments) : null,
      read: false,
      readAt: null,
      createdAt: Date.now(),
    });

  return ok(c, { messageId }, 201);
});

messageRoutes.post("/attachment", async (c) => {
  const session = getRequiredSession(c);

  const formData = await c.req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    throw new HttpError(400, "FILE_REQUIRED", "Attachment file is required.");
  }

  if (file.size > MAX_MESSAGE_ATTACHMENT_BYTES) {
    throw new HttpError(400, "FILE_TOO_LARGE", "Attachments must be 10MB or less.");
  }

  const buffer = await file.arrayBuffer();
  const upload = await uploadToBucket(c.env.DOCUMENTS_BUCKET, "message-attachments", file.name, buffer, file.type);

  await c
    .get("db")
    .insert(fileUploads)
    .values({
      id: ulid(),
      userId: session.user.id,
      bucket: c.env.DOCUMENTS_BUCKET ? "documents" : "mock",
      objectKey: upload.key,
      url: upload.url,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      createdAt: Date.now(),
    });

  return ok(c, { url: upload.url, key: upload.key }, 201);
});

messageRoutes.put("/:id/read", async (c) => {
  const session = getRequiredSession(c);
  const messageId = c.req.param("id");

  const rows = await c.get("db").select().from(messages).where(eq(messages.id, messageId)).limit(1);
  const message = rows[0];

  if (!message) {
    throw new HttpError(404, "MESSAGE_NOT_FOUND", "Message not found.");
  }

  if (message.receiverId !== session.user.id && session.user.userType !== "moderator") {
    throw new HttpError(403, "FORBIDDEN", "Only the receiver can mark this message as read.");
  }

  await c
    .get("db")
    .update(messages)
    .set({
      read: true,
      readAt: Date.now(),
    })
    .where(eq(messages.id, messageId));

  return ok(c, { read: true });
});

messageRoutes.get("/unread-count", async (c) => {
  const session = getRequiredSession(c);

  const rows = await c
    .get("db")
    .select({
      unreadCount: sql<number>`count(*)`,
    })
    .from(messages)
    .where(and(eq(messages.receiverId, session.user.id), eq(messages.read, false)));

  return ok(c, {
    unreadCount: Number(rows[0]?.unreadCount ?? 0),
  });
});
