/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

export const sendSms = async (env: Env, to: string, text: string): Promise<void> => {
  if (!env.SMS_ACCOUNT_SID || !env.SMS_AUTH_TOKEN || !env.SMS_FROM_NUMBER) {
    console.log("[mock-sms]", { to, text });
    return;
  }

  console.log("[sms]", { to, text });
};
