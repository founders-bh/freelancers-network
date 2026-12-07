/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

export const notifyTelegramGroup = async (env: Env, text: string): Promise<void> => {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_GROUP_ID) {
    console.log("[mock-telegram]", { text });
    return;
  }

  console.log("[telegram]", { groupId: env.TELEGRAM_GROUP_ID, text });
};
