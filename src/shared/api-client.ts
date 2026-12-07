/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { ApiResult } from "#app/shared/api";

export const apiRequest = async <T>(
  path: string,
  options: RequestInit & {
    csrfToken?: string | null;
  } = {},
): Promise<ApiResult<T>> => {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (options.csrfToken) {
    headers.set("x-csrf-token", options.csrfToken);
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
  });

  return (await response.json()) as ApiResult<T>;
};

export const apiGet = <T>(path: string) => apiRequest<T>(path, { method: "GET" });

export const apiPost = <T>(path: string, body: unknown, csrfToken?: string | null) =>
  apiRequest<T>(path, { method: "POST", body: JSON.stringify(body), csrfToken });

export const apiPut = <T>(path: string, body: unknown, csrfToken?: string | null) =>
  apiRequest<T>(path, { method: "PUT", body: JSON.stringify(body), csrfToken });

export const apiDelete = <T>(path: string, csrfToken?: string | null) =>
  apiRequest<T>(path, { method: "DELETE", csrfToken });
