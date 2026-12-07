/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { ulid } from "#app/server/lib/ulid";

type PaymentLinkRequest = {
  amount: number;
  currency: string;
  reference: string;
  customerEmail: string;
  returnUrl: string;
};

export type PaymentLinkResponse = {
  id: string;
  url: string;
  provider: "tap" | "mock";
};

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

const signPayload = async (secret: string, payload: string): Promise<string> => {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return toHex(new Uint8Array(signature));
};

export const createTapPaymentLink = async (env: Env, input: PaymentLinkRequest): Promise<PaymentLinkResponse> => {
  if (!env.TAP_SECRET_KEY) {
    const mockId = `mock_charge_${ulid()}`;

    return {
      id: mockId,
      url: `${input.returnUrl}?mock_charge_id=${mockId}`,
      provider: "mock",
    };
  }

  const tapReference = `tap_${ulid()}`;

  return {
    id: tapReference,
    url: `https://goSell.tap.company/mock/${tapReference}`,
    provider: "tap",
  };
};

export const verifyTapWebhookSignature = async (
  env: Env,
  signatureHeader: string | null,
  rawBody: string,
): Promise<boolean> => {
  const webhookSecret = env.TAP_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return true;
  }

  if (!signatureHeader) {
    return false;
  }

  const expected = await signPayload(webhookSecret, rawBody);
  return expected === signatureHeader;
};
