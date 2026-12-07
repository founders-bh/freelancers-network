/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { desc, eq, inArray, sql } from "drizzle-orm";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import { applications, disputes, projects, transactions, users } from "#app/db/schema";
import { ensureModerator } from "#app/server/lib/guards";
import { ok, parseJson } from "#app/server/lib/http";
import { getPagination } from "#app/server/lib/query";

const userStatusSchema = z.object({
  status: z.enum(["suspended", "banned", "active", "pending"]),
});

export const adminRoutes = new Hono<AppEnv>();

adminRoutes.get("/dashboard", async (c) => {
  ensureModerator(c);

  const [usersCount, pendingApplications, openDisputes, pendingTransactions] = await Promise.all([
    c
      .get("db")
      .select({ total: sql<number>`count(*)` })
      .from(users),
    c
      .get("db")
      .select({ total: sql<number>`count(*)` })
      .from(applications)
      .where(inArray(applications.status, ["pending", "under_review", "interview_scheduled"])),
    c
      .get("db")
      .select({ total: sql<number>`count(*)` })
      .from(disputes)
      .where(inArray(disputes.status, ["open", "under_review"])),
    c
      .get("db")
      .select({ total: sql<number>`count(*)` })
      .from(transactions)
      .where(inArray(transactions.status, ["pending", "escrowed"])),
  ]);

  return ok(c, {
    users: Number(usersCount[0]?.total ?? 0),
    pendingApplications: Number(pendingApplications[0]?.total ?? 0),
    openDisputes: Number(openDisputes[0]?.total ?? 0),
    pendingTransactions: Number(pendingTransactions[0]?.total ?? 0),
  });
});

adminRoutes.get("/users", async (c) => {
  ensureModerator(c);
  const pagination = getPagination(c);
  const status = c.req.query("status");

  const rows = await c
    .get("db")
    .select()
    .from(users)
    .where(status ? eq(users.status, status as typeof users.$inferSelect.status) : undefined)
    .limit(pagination.limit)
    .offset(pagination.offset)
    .orderBy(desc(users.createdAt));

  return ok(c, rows, 200, { page: pagination.page, limit: pagination.limit, total: rows.length });
});

adminRoutes.put("/users/:id/status", async (c) => {
  ensureModerator(c);
  const userId = c.req.param("id");
  const input = await parseJson(c, userStatusSchema);

  await c
    .get("db")
    .update(users)
    .set({
      status: input.status,
      updatedAt: Date.now(),
    })
    .where(eq(users.id, userId));

  return ok(c, { updated: true });
});

adminRoutes.get("/reports", async (c) => {
  ensureModerator(c);

  const [projectStatusBreakdown, transactionStatusBreakdown] = await Promise.all([
    c
      .get("db")
      .select({ status: projects.status, total: sql<number>`count(*)` })
      .from(projects)
      .groupBy(projects.status),
    c
      .get("db")
      .select({ status: transactions.status, total: sql<number>`count(*)` })
      .from(transactions)
      .groupBy(transactions.status),
  ]);

  return ok(c, {
    projectStatusBreakdown,
    transactionStatusBreakdown,
  });
});

adminRoutes.get("/analytics", async (c) => {
  ensureModerator(c);

  const [grossVolume, releasedVolume] = await Promise.all([
    c
      .get("db")
      .select({ total: sql<number>`coalesce(sum(${transactions.amount}), 0)` })
      .from(transactions),
    c
      .get("db")
      .select({ total: sql<number>`coalesce(sum(${transactions.amount}), 0)` })
      .from(transactions)
      .where(eq(transactions.status, "released")),
  ]);

  return ok(c, {
    grossVolume: Number(grossVolume[0]?.total ?? 0),
    releasedVolume: Number(releasedVolume[0]?.total ?? 0),
  });
});
