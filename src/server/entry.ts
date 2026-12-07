/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { apply, serve } from "@photonjs/hono";
import { createApp } from "#app/server/app";
import { ChatDurableObject } from "#app/server/chat-do";

const app = createApp();

apply(app);

export { ChatDurableObject };
export default serve(app);
