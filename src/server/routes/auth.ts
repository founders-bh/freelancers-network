/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { and, eq, isNull } from "drizzle-orm";
import { deleteCookie, setCookie } from "hono/cookie";
import { Hono } from "hono";
import type { AppEnv } from "#app/server/types";
import { z } from "zod";
import {
  clientProfiles,
  mfaBackupCodes,
  mfaFactors,
  passwordResetTokens,
  users,
  verificationTokens,
} from "#app/db/schema";
import { sendEmail } from "#app/server/integrations/email";
import { sendSms } from "#app/server/integrations/sms";
import {
  decryptFromStorage,
  encryptForStorage,
  generateTotpSecret,
  hashPassword,
  randomToken,
  sha256,
  verifyPassword,
  verifyTotpCode,
} from "#app/server/lib/crypto";
import { getRequiredSession } from "#app/server/lib/guards";
import { HttpError, ok, parseJson } from "#app/server/lib/http";
import { ulid } from "#app/server/lib/ulid";
import {
  createAuthSession,
  getUserByEmail,
  markSessionMfaCompleted,
  revokeAuthSession,
  updateLastLogin,
} from "#app/server/services/auth";
import { writeAuditLog } from "#app/server/services/audit";
import { PASSWORD_RESET_TTL_SECONDS, VERIFICATION_TOKEN_TTL_SECONDS } from "#app/shared/constants";
import { GCC_COUNTRY_CODES, USER_TYPES } from "#app/shared/types";

const oauthProviders = ["google", "linkedin", "github"] as const;

const registerSchema = z.object({
  email: z.string().email().max(320),
  password: z.string().min(10).max(128),
  userType: z.enum(USER_TYPES),
  fullName: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/u, "Invalid phone format")
    .optional(),
  countryCode: z.string().trim().toUpperCase().length(2).optional(),
});

const loginSchema = z.object({
  email: z.string().email().max(320),
  password: z.string().min(10).max(128),
  rememberMe: z.boolean().optional(),
});

const verifyTokenSchema = z.object({
  token: z.string().min(20).max(256),
});

const forgotPasswordSchema = z.object({
  email: z.string().email().max(320),
});

const resetPasswordSchema = z.object({
  token: z.string().min(20).max(256),
  password: z.string().min(10).max(128),
});

const mfaVerifySchema = z.object({
  code: z.string().trim().min(6).max(16),
});

const toPublicUser = (user: typeof users.$inferSelect) => ({
  id: user.id,
  email: user.email,
  emailVerified: user.emailVerified,
  phone: user.phone,
  phoneVerified: user.phoneVerified,
  userType: user.userType,
  status: user.status,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
  lastLogin: user.lastLogin,
});

const generateBackupCodes = async (): Promise<{ plain: string[]; hashed: string[] }> => {
  const plain = Array.from({ length: 8 }).map(() => `${Math.floor(10000000 + Math.random() * 90000000)}`);
  const hashed = await Promise.all(plain.map((code) => sha256(code)));
  return { plain, hashed };
};

export const authRoutes = new Hono<AppEnv>();

authRoutes.post("/register", async (c) => {
  const db = c.get("db");
  const input = await parseJson(c, registerSchema);

  if (["creator", "seller"].includes(input.userType)) {
    if (!input.countryCode || !GCC_COUNTRY_CODES.includes(input.countryCode as (typeof GCC_COUNTRY_CODES)[number])) {
      throw new HttpError(
        400,
        "GCC_RESTRICTION",
        "Creators and sellers must be based in GCC countries during Phase 1.",
      );
    }
  }

  const existing = await getUserByEmail(db, input.email);
  if (existing) {
    throw new HttpError(409, "EMAIL_IN_USE", "Email already registered.");
  }

  const userId = ulid();
  const now = Date.now();

  await db.insert(users).values({
    id: userId,
    email: input.email.toLowerCase(),
    passwordHash: await hashPassword(input.password),
    phone: input.phone ?? null,
    phoneVerified: false,
    emailVerified: false,
    userType: input.userType,
    status: "pending",
    createdAt: now,
    updatedAt: now,
    lastLogin: null,
  });

  if (input.userType === "client") {
    await db.insert(clientProfiles).values({
      id: ulid(),
      userId,
      fullName: input.fullName,
      companyName: null,
      businessType: null,
      industry: null,
      location: null,
      timezone: null,
      totalProjects: 0,
      totalSpent: 0,
      averageRating: 0,
      createdAt: now,
      updatedAt: now,
    });
  }

  const emailToken = randomToken(24);
  await db.insert(verificationTokens).values({
    id: ulid(),
    userId,
    email: input.email.toLowerCase(),
    phone: null,
    tokenHash: await sha256(emailToken),
    purpose: "verify_email",
    expiresAt: now + VERIFICATION_TOKEN_TTL_SECONDS * 1000,
    consumedAt: null,
    createdAt: now,
  });

  await sendEmail(c.env, {
    to: input.email,
    subject: "Verify your Freelancers Network email",
    text: `Use this token to verify your email: ${emailToken}`,
  });

  if (input.phone) {
    const phoneToken = randomToken(8);
    await db.insert(verificationTokens).values({
      id: ulid(),
      userId,
      email: null,
      phone: input.phone,
      tokenHash: await sha256(phoneToken),
      purpose: "verify_phone",
      expiresAt: now + VERIFICATION_TOKEN_TTL_SECONDS * 1000,
      consumedAt: null,
      createdAt: now,
    });

    await sendSms(c.env, input.phone, `Your Freelancers Network phone verification token: ${phoneToken}`);
  }

  await writeAuditLog(db, {
    actorUserId: userId,
    action: "auth.register",
    targetType: "user",
    targetId: userId,
    metadata: { userType: input.userType },
    ipAddress: c.req.header("cf-connecting-ip"),
    userAgent: c.req.header("user-agent"),
  });

  return ok(
    c,
    {
      id: userId,
      email: input.email,
      userType: input.userType,
      status: "pending",
    },
    201,
  );
});

authRoutes.post("/login", async (c) => {
  const db = c.get("db");
  const input = await parseJson(c, loginSchema);
  const user = await getUserByEmail(db, input.email);

  if (!user || !user.passwordHash) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
  }

  const validPassword = await verifyPassword(input.password, user.passwordHash);
  if (!validPassword) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Invalid email or password.");
  }

  const factorRows = await db.select().from(mfaFactors).where(eq(mfaFactors.userId, user.id)).limit(1);
  const factor = factorRows[0] ?? null;

  if (user.userType === "moderator" && (!factor || !factor.enabled)) {
    throw new HttpError(403, "MFA_SETUP_REQUIRED", "Moderator account requires MFA setup before login completion.");
  }

  const mfaCompleted = user.userType === "moderator" ? false : !factor?.enabled;
  const authSecret = c.env.AUTH_SECRET;
  if (!authSecret) {
    throw new HttpError(500, "AUTH_SECRET_MISSING", "Server auth configuration is incomplete.");
  }

  const session = await createAuthSession(db, authSecret, {
    userId: user.id,
    mfaCompleted,
  });

  const cookieMaxAge = input.rememberMe ? 60 * 60 * 24 * 30 : 60 * 60;
  setCookie(c, "fn_session", session.token, {
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    path: "/",
    maxAge: cookieMaxAge,
  });

  await updateLastLogin(db, user.id);

  await writeAuditLog(db, {
    actorUserId: user.id,
    action: "auth.login",
    targetType: "session",
    targetId: session.sessionId,
    ipAddress: c.req.header("cf-connecting-ip"),
    userAgent: c.req.header("user-agent"),
  });

  return ok(c, {
    user: toPublicUser(user),
    csrfToken: session.csrfToken,
    mfaRequired: user.userType === "moderator" || Boolean(factor?.enabled),
    mfaCompleted,
  });
});

authRoutes.post("/logout", async (c) => {
  const session = c.get("authSession");
  if (session) {
    await revokeAuthSession(c.get("db"), session.id);
  }

  deleteCookie(c, "fn_session", { path: "/" });

  return ok(c, { loggedOut: true });
});

authRoutes.post("/verify-email", async (c) => {
  const db = c.get("db");
  const input = await parseJson(c, verifyTokenSchema);
  const tokenHash = await sha256(input.token);
  const now = Date.now();

  const rows = await db
    .select()
    .from(verificationTokens)
    .where(
      and(
        eq(verificationTokens.purpose, "verify_email"),
        eq(verificationTokens.tokenHash, tokenHash),
        isNull(verificationTokens.consumedAt),
      ),
    )
    .limit(1);

  const token = rows[0];
  if (!token || token.expiresAt < now || !token.userId) {
    throw new HttpError(400, "INVALID_TOKEN", "Invalid or expired verification token.");
  }

  await db
    .update(users)
    .set({
      emailVerified: true,
      status: "active",
      updatedAt: now,
    })
    .where(eq(users.id, token.userId));

  await db.update(verificationTokens).set({ consumedAt: now }).where(eq(verificationTokens.id, token.id));

  return ok(c, { verified: true });
});

authRoutes.post("/verify-phone", async (c) => {
  const db = c.get("db");
  const input = await parseJson(c, verifyTokenSchema);
  const tokenHash = await sha256(input.token);
  const now = Date.now();

  const rows = await db
    .select()
    .from(verificationTokens)
    .where(
      and(
        eq(verificationTokens.purpose, "verify_phone"),
        eq(verificationTokens.tokenHash, tokenHash),
        isNull(verificationTokens.consumedAt),
      ),
    )
    .limit(1);

  const token = rows[0];
  if (!token || token.expiresAt < now || !token.userId) {
    throw new HttpError(400, "INVALID_TOKEN", "Invalid or expired verification token.");
  }

  await db
    .update(users)
    .set({
      phoneVerified: true,
      updatedAt: now,
    })
    .where(eq(users.id, token.userId));

  await db.update(verificationTokens).set({ consumedAt: now }).where(eq(verificationTokens.id, token.id));

  return ok(c, { verified: true });
});

authRoutes.post("/forgot-password", async (c) => {
  const db = c.get("db");
  const input = await parseJson(c, forgotPasswordSchema);
  const user = await getUserByEmail(db, input.email);

  if (!user) {
    return ok(c, { requested: true });
  }

  const rawToken = randomToken(24);
  const now = Date.now();

  await db.insert(passwordResetTokens).values({
    id: ulid(),
    userId: user.id,
    tokenHash: await sha256(rawToken),
    expiresAt: now + PASSWORD_RESET_TTL_SECONDS * 1000,
    consumedAt: null,
    createdAt: now,
  });

  await sendEmail(c.env, {
    to: user.email,
    subject: "Freelancers Network password reset",
    text: `Use this token to reset your password: ${rawToken}`,
  });

  return ok(c, { requested: true });
});

authRoutes.post("/reset-password", async (c) => {
  const db = c.get("db");
  const input = await parseJson(c, resetPasswordSchema);
  const now = Date.now();

  const rows = await db
    .select()
    .from(passwordResetTokens)
    .where(and(eq(passwordResetTokens.tokenHash, await sha256(input.token)), isNull(passwordResetTokens.consumedAt)))
    .limit(1);

  const token = rows[0];

  if (!token || token.expiresAt < now) {
    throw new HttpError(400, "INVALID_TOKEN", "Invalid or expired reset token.");
  }

  await db
    .update(users)
    .set({
      passwordHash: await hashPassword(input.password),
      updatedAt: now,
    })
    .where(eq(users.id, token.userId));

  await db.update(passwordResetTokens).set({ consumedAt: now }).where(eq(passwordResetTokens.id, token.id));

  return ok(c, { reset: true });
});

authRoutes.get("/session", async (c) => {
  const session = c.get("authSession");

  if (!session) {
    return ok(c, { authenticated: false, user: null, csrfToken: null });
  }

  const rows = await c.get("db").select().from(users).where(eq(users.id, session.user.id)).limit(1);
  const user = rows[0];

  if (!user) {
    return ok(c, { authenticated: false, user: null, csrfToken: null });
  }

  return ok(c, {
    authenticated: true,
    user: toPublicUser(user),
    csrfToken: session.csrfToken,
    mfaCompleted: session.mfaCompleted,
  });
});

authRoutes.post("/mfa/setup", async (c) => {
  const db = c.get("db");
  const session = getRequiredSession(c);
  const authSecret = c.env.AUTH_SECRET;

  if (!authSecret) {
    throw new HttpError(500, "AUTH_SECRET_MISSING", "Server auth configuration is incomplete.");
  }

  const secret = generateTotpSecret();
  const encryptedSecret = await encryptForStorage(secret, authSecret);
  const backupCodes = await generateBackupCodes();

  const existing = await db.select().from(mfaFactors).where(eq(mfaFactors.userId, session.user.id)).limit(1);
  const now = Date.now();

  if (existing[0]) {
    await db
      .update(mfaFactors)
      .set({
        secretEncrypted: encryptedSecret,
        enabled: false,
        updatedAt: now,
      })
      .where(eq(mfaFactors.userId, session.user.id));

    await db.delete(mfaBackupCodes).where(eq(mfaBackupCodes.userId, session.user.id));
  } else {
    await db.insert(mfaFactors).values({
      id: ulid(),
      userId: session.user.id,
      secretEncrypted: encryptedSecret,
      enabled: false,
      createdAt: now,
      updatedAt: now,
    });
  }

  await db.insert(mfaBackupCodes).values(
    backupCodes.hashed.map((codeHash) => ({
      id: ulid(),
      userId: session.user.id,
      codeHash,
      usedAt: null,
      createdAt: now,
    })),
  );

  return ok(c, {
    secret,
    otpAuthUri: `otpauth://totp/FreelancersNetwork:${encodeURIComponent(session.user.email)}?secret=${secret}&issuer=FreelancersNetwork`,
    backupCodes: backupCodes.plain,
  });
});

authRoutes.post("/mfa/verify", async (c) => {
  const db = c.get("db");
  const session = getRequiredSession(c);
  const input = await parseJson(c, mfaVerifySchema);
  const authSecret = c.env.AUTH_SECRET;

  if (!authSecret) {
    throw new HttpError(500, "AUTH_SECRET_MISSING", "Server auth configuration is incomplete.");
  }

  const factorRows = await db.select().from(mfaFactors).where(eq(mfaFactors.userId, session.user.id)).limit(1);
  const factor = factorRows[0];

  if (!factor) {
    throw new HttpError(404, "MFA_NOT_CONFIGURED", "MFA is not configured.");
  }

  let verified = false;

  const backupCodeHash = await sha256(input.code);
  const backupRows = await db
    .select()
    .from(mfaBackupCodes)
    .where(
      and(
        eq(mfaBackupCodes.userId, session.user.id),
        eq(mfaBackupCodes.codeHash, backupCodeHash),
        isNull(mfaBackupCodes.usedAt),
      ),
    )
    .limit(1);

  if (backupRows[0]) {
    verified = true;
    await db.update(mfaBackupCodes).set({ usedAt: Date.now() }).where(eq(mfaBackupCodes.id, backupRows[0].id));
  } else {
    const secret = await decryptFromStorage(factor.secretEncrypted, authSecret);
    verified = await verifyTotpCode(secret, input.code);
  }

  if (!verified) {
    throw new HttpError(400, "INVALID_MFA_CODE", "Invalid MFA code.");
  }

  if (!factor.enabled) {
    await db.update(mfaFactors).set({ enabled: true, updatedAt: Date.now() }).where(eq(mfaFactors.id, factor.id));
  }

  await markSessionMfaCompleted(db, session.id);

  return ok(c, { verified: true });
});

authRoutes.get("/oauth/:provider", async (c) => {
  const provider = c.req.param("provider");
  if (!oauthProviders.includes(provider as (typeof oauthProviders)[number])) {
    throw new HttpError(404, "OAUTH_PROVIDER_NOT_SUPPORTED", "OAuth provider is not supported.");
  }

  return ok(c, {
    provider,
    status: "configured",
    message: "OAuth entrypoint available. Configure provider credentials and callback wiring for production.",
  });
});

authRoutes.get("/oauth/:provider/callback", async (c) => {
  const provider = c.req.param("provider");
  if (!oauthProviders.includes(provider as (typeof oauthProviders)[number])) {
    throw new HttpError(404, "OAUTH_PROVIDER_NOT_SUPPORTED", "OAuth provider is not supported.");
  }

  return ok(c, {
    provider,
    status: "pending_implementation",
    message: "OAuth callback route is mounted and ready for provider token exchange wiring.",
  });
});
