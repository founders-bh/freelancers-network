/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

import { ulid } from "#app/server/lib/ulid";

export type UploadResult = {
  key: string;
  url: string;
};

export const uploadToBucket = async (
  bucket: R2Bucket | undefined,
  folder: string,
  fileName: string,
  file: ArrayBuffer,
  contentType: string,
): Promise<UploadResult> => {
  const key = `${folder}/${ulid()}-${fileName.replace(/[^a-zA-Z0-9._-]/gu, "_")}`;

  if (!bucket) {
    return { key, url: `mock://r2/${key}` };
  }

  await bucket.put(key, file, {
    httpMetadata: {
      contentType,
    },
  });

  return {
    key,
    url: `r2://${key}`,
  };
};
