/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import type { Context } from "hono";
import type { ZodSchema } from "zod";
import { ZodError } from "zod";
import type { ApiError, ApiSuccess } from "#app/shared/api";

export class HttpError extends Error {
  status: number;

  code: string;

  fieldErrors?: Record<string, string>;

  constructor(status: number, code: string, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export const ok = <T>(c: Context, data: T, status = 200, meta?: ApiSuccess<T>["meta"]) =>
  c.json<ApiSuccess<T>>({ ok: true, data, meta }, { status: status as never });

export const fail = (c: Context, status: number, code: string, message: string, fieldErrors?: Record<string, string>) =>
  c.json<ApiError>({ ok: false, error: { code, message, fieldErrors } }, { status: status as never });

export const parseJson = async <T>(c: Context, schema: ZodSchema<T>): Promise<T> => {
  try {
    return schema.parse(await c.req.json());
  } catch (error) {
    if (error instanceof ZodError) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of error.issues) {
        const path = issue.path.join(".") || "root";
        fieldErrors[path] = issue.message;
      }
      throw new HttpError(400, "INVALID_INPUT", "Request validation failed", fieldErrors);
    }

    throw error;
  }
};

export const parseQuery = <T>(c: Context, schema: ZodSchema<T>): T => {
  try {
    return schema.parse(c.req.query());
  } catch (error) {
    if (error instanceof ZodError) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of error.issues) {
        const path = issue.path.join(".") || "root";
        fieldErrors[path] = issue.message;
      }
      throw new HttpError(400, "INVALID_QUERY", "Query validation failed", fieldErrors);
    }

    throw error;
  }
};
