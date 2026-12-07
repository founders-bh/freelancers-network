/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
};

export type ApiSuccess<T> = {
  ok: true;
  data: T;
  meta?: PaginationMeta;
};

export type ApiError = {
  ok: false;
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string>;
  };
};

export type ApiResult<T> = ApiSuccess<T> | ApiError;

export type ListQuery = {
  page?: number;
  limit?: number;
  q?: string;
  sort?: string;
  order?: "asc" | "desc";
};
