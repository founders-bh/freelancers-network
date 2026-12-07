/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

export const SESSION_TTL_SECONDS = 60 * 60;
export const PASSWORD_RESET_TTL_SECONDS = 60 * 30;
export const VERIFICATION_TOKEN_TTL_SECONDS = 60 * 15;

export const RATE_LIMIT_WINDOWS = {
  auth: 60,
  write: 60,
  read: 60,
  webhook: 60,
} as const;

export const RATE_LIMIT_MAX = {
  auth: 20,
  write: 60,
  read: 300,
  webhook: 30,
} as const;

export const MAX_MESSAGE_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const MAX_REVIEW_COMMENT_LENGTH = 500;
