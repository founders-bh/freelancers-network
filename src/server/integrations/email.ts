/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

export type EmailPayload = {
  to: string;
  subject: string;
  text: string;
};

export const sendEmail = async (env: Env, payload: EmailPayload): Promise<void> => {
  if (!env.EMAIL_API_KEY || !env.EMAIL_FROM) {
    console.log("[mock-email]", payload);
    return;
  }

  console.log("[email]", payload);
};
