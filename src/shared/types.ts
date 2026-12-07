/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as
 * published by the Free Software Foundation, version 3.
 */

export const USER_TYPES = ["client", "creator", "seller", "moderator"] as const;
export type UserType = (typeof USER_TYPES)[number];

export const USER_STATUSES = ["pending", "active", "suspended", "banned"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const PROJECT_CATEGORIES = ["application", "multimedia"] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const PROJECT_STATUSES = ["draft", "open", "in_progress", "completed", "cancelled", "disputed"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const MATCH_STATUSES = ["pending", "accepted", "rejected", "in_progress", "completed"] as const;
export type MatchStatus = (typeof MATCH_STATUSES)[number];

export const TRANSACTION_STATUSES = ["pending", "escrowed", "released", "refunded"] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const APPLICATION_STATUSES = ["pending", "under_review", "interview_scheduled", "approved", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const DISPUTE_STATUSES = ["open", "under_review", "resolved", "closed"] as const;
export type DisputeStatus = (typeof DISPUTE_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "project_match",
  "message_received",
  "payment_update",
  "application_update",
  "system_announcement",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const GCC_COUNTRY_CODES = ["BH", "SA", "AE", "KW", "OM", "QA"] as const;
export type GccCountryCode = (typeof GCC_COUNTRY_CODES)[number];
