/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { MiddlewareHandler } from "hono";
import type { AppEnv } from "#app/server/types";
import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOWS } from "#app/shared/constants";

type RateLimitBucket = keyof typeof RATE_LIMIT_MAX;

type RateState = {
  count: number;
  resetAt: number;
};

const memoryStore = new Map<string, RateState>();

const getBucket = (path: string, method: string): RateLimitBucket => {
  if (path.startsWith("/api/auth") || path.includes("/verify") || path.includes("/forgot-password")) {
    return "auth";
  }

  if (path.startsWith("/api/webhooks")) {
    return "webhook";
  }

  if (method === "GET") {
    return "read";
  }

  return "write";
};

const loadStateFromKv = async (namespace: KVNamespace, key: string): Promise<RateState | null> => {
  const raw = await namespace.get(key, "json");
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const count = Number(candidate.count);
  const resetAt = Number(candidate.resetAt);

  if (!Number.isFinite(count) || !Number.isFinite(resetAt)) {
    return null;
  }

  return { count, resetAt };
};

const saveStateToKv = async (
  namespace: KVNamespace,
  key: string,
  state: RateState,
  ttlSeconds: number,
): Promise<void> => {
  await namespace.put(key, JSON.stringify(state), { expirationTtl: ttlSeconds });
};

export const rateLimitMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const path = new URL(c.req.url).pathname;
  const method = c.req.method.toUpperCase();
  const bucket = getBucket(path, method);

  const windowSeconds = RATE_LIMIT_WINDOWS[bucket];
  const maxRequests = RATE_LIMIT_MAX[bucket];
  const now = Date.now();
  const resetAt = now + windowSeconds * 1000;

  const ipAddress = c.req.header("cf-connecting-ip") ?? c.req.header("x-forwarded-for") ?? "unknown";
  const key = `rate:${bucket}:${ipAddress}`;

  const kv = c.env.RATE_LIMIT_KV;
  let state: RateState | null = kv ? await loadStateFromKv(kv, key) : (memoryStore.get(key) ?? null);

  if (!state || state.resetAt <= now) {
    state = { count: 0, resetAt };
  }

  state.count += 1;

  if (kv) {
    await saveStateToKv(kv, key, state, windowSeconds);
  } else {
    memoryStore.set(key, state);
  }

  c.header("x-ratelimit-limit", String(maxRequests));
  c.header("x-ratelimit-remaining", String(Math.max(maxRequests - state.count, 0)));
  c.header("x-ratelimit-reset", String(Math.floor(state.resetAt / 1000)));

  if (state.count > maxRequests) {
    return c.json(
      {
        ok: false,
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests. Please try again later.",
        },
      },
      429,
    );
  }

  return next();
};
