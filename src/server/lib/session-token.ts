/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

const encoder = new TextEncoder();

const base64UrlEncode = (value: string): string =>
  btoa(value).replace(/\+/gu, "-").replace(/\//gu, "_").replace(/=+$/gu, "");

const base64UrlDecode = (value: string): string => {
  const normalized = value.replace(/-/gu, "+").replace(/_/gu, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return atob(`${normalized}${padding}`);
};

const toHex = (buffer: ArrayBuffer): string =>
  Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

const sign = async (value: string, secret: string): Promise<string> => {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return toHex(signature);
};

export type SessionTokenPayload = {
  sessionId: string;
  userId: string;
  exp: number;
};

export const createSessionToken = async (payload: SessionTokenPayload, secret: string): Promise<string> => {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${header}.${body}`;
  const signature = await sign(signingInput, secret);

  return `${signingInput}.${signature}`;
};

export const verifySessionToken = async (token: string, secret: string): Promise<SessionTokenPayload | null> => {
  const [header, body, signature] = token.split(".");
  if (!header || !body || !signature) {
    return null;
  }

  const expected = await sign(`${header}.${body}`, secret);
  if (expected !== signature) {
    return null;
  }

  const payload = JSON.parse(base64UrlDecode(body)) as SessionTokenPayload;
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  return payload;
};
