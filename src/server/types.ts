/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { UserType } from "#app/shared/types";
import type { AppDb } from "#app/server/db";

export type AppBindings = {
  DB: D1Database;
  PORTFOLIO_BUCKET?: R2Bucket;
  DOCUMENTS_BUCKET?: R2Bucket;
  SESSIONS_KV?: KVNamespace;
  CACHE_KV?: KVNamespace;
  RATE_LIMIT_KV?: KVNamespace;
  CHAT_DO?: DurableObjectNamespace;
  AUTH_SECRET?: string;
  AUTH_URL?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  LINKEDIN_CLIENT_ID?: string;
  LINKEDIN_CLIENT_SECRET?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  TAP_SECRET_KEY?: string;
  TAP_PUBLIC_KEY?: string;
  TAP_WEBHOOK_SECRET?: string;
  EMAIL_FROM?: string;
  EMAIL_API_KEY?: string;
  SMS_ACCOUNT_SID?: string;
  SMS_AUTH_TOKEN?: string;
  SMS_FROM_NUMBER?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_GROUP_ID?: string;
};

export type AuthUser = {
  id: string;
  email: string;
  userType: UserType;
  status: string;
  mfaRequired: boolean;
};

export type AuthSession = {
  id: string;
  user: AuthUser;
  csrfToken: string;
  expiresAt: number;
  mfaCompleted: boolean;
};

export type AppVariables = {
  db: AppDb;
  authSession: AuthSession | null;
  requestId: string;
};

export type AppEnv = {
  Bindings: AppBindings;
  Variables: AppVariables;
};
