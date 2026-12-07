/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { z } from "zod";

export const idSchema = z.string().min(20).max(36);

export const listQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().min(1).max(120).optional(),
  sort: z.string().trim().min(1).max(64).optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[1-9]\d{7,14}$/u, "Invalid phone format")
  .optional();

export const emailSchema = z.string().trim().email().max(320);

export const passwordSchema = z
  .string()
  .min(10)
  .max(128)
  .regex(/[A-Z]/u, "Must include at least one uppercase letter")
  .regex(/[a-z]/u, "Must include at least one lowercase letter")
  .regex(/\d/u, "Must include at least one number");

export const userTypeSchema = z.enum(["client", "creator", "seller", "moderator"]);
