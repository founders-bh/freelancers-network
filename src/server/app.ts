/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { authMiddleware } from "#app/server/middleware/auth";
import { csrfMiddleware } from "#app/server/middleware/csrf";
import { dbMiddleware } from "#app/server/middleware/db";
import { rateLimitMiddleware } from "#app/server/middleware/rate-limit";
import { requestIdMiddleware } from "#app/server/middleware/request-id";
import { corsMiddleware, securityHeadersMiddleware } from "#app/server/middleware/security";
import { adminRoutes } from "#app/server/routes/admin";
import { applicationRoutes } from "#app/server/routes/applications";
import { authRoutes } from "#app/server/routes/auth";
import { creatorRoutes } from "#app/server/routes/creators";
import { disputeRoutes } from "#app/server/routes/disputes";
import { matchRoutes } from "#app/server/routes/matches";
import { messageRoutes } from "#app/server/routes/messages";
import { notificationRoutes } from "#app/server/routes/notifications";
import { projectRoutes } from "#app/server/routes/projects";
import { reviewRoutes } from "#app/server/routes/reviews";
import { sellerRoutes } from "#app/server/routes/sellers";
import { transactionRoutes } from "#app/server/routes/transactions";
import { userRoutes } from "#app/server/routes/users";
import { webhookRoutes } from "#app/server/routes/webhooks";
import { HttpError, fail, ok } from "#app/server/lib/http";

export const createApp = () => {
  const app = new Hono<AppEnv>();

  app.use("*", requestIdMiddleware);
  app.use("*", corsMiddleware);
  app.use("*", securityHeadersMiddleware);
  app.use("*", dbMiddleware);
  app.use("*", rateLimitMiddleware);
  app.use("*", authMiddleware);
  app.use("*", csrfMiddleware);

  app.get("/api/health", (c) =>
    ok(c, {
      status: "healthy",
      timestamp: Date.now(),
      requestId: c.get("requestId"),
    }),
  );

  app.route("/api/auth", authRoutes);
  app.route("/api/users", userRoutes);
  app.route("/api/creators", creatorRoutes);
  app.route("/api/sellers", sellerRoutes);
  app.route("/api/projects", projectRoutes);
  app.route("/api/matches", matchRoutes);
  app.route("/api/transactions", transactionRoutes);
  app.route("/api/reviews", reviewRoutes);
  app.route("/api/messages", messageRoutes);
  app.route("/api/applications", applicationRoutes);
  app.route("/api/disputes", disputeRoutes);
  app.route("/api/notifications", notificationRoutes);
  app.route("/api/admin", adminRoutes);
  app.route("/api/webhooks", webhookRoutes);

  app.notFound((c) => fail(c, 404, "NOT_FOUND", "Requested resource was not found."));

  app.onError((error, c) => {
    if (error instanceof HttpError) {
      return fail(c, error.status, error.code, error.message, error.fieldErrors);
    }

    console.error("[server-error]", error);
    return fail(c, 500, "INTERNAL_SERVER_ERROR", "An unexpected error occurred.");
  });

  return app;
};
