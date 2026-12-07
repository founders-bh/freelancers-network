/* eslint-disable @typescript-eslint/no-empty-object-type */
/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { AppBindings } from "#app/server/types";

declare global {
  interface Env extends AppBindings {}

  namespace Vike {
    interface PageContext {
      user?: {
        id: string;
        email: string;
        userType: string;
      } | null;
    }

    interface PageContextServer {
      env: Env;
    }
  }
}

export {};
