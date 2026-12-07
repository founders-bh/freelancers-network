/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

const ENCODING = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

const encodeTime = (now: number, length: number): string => {
  let value = now;
  let output = "";

  for (let index = length; index > 0; index -= 1) {
    output = ENCODING[value % 32] + output;
    value = Math.floor(value / 32);
  }

  return output;
};

const encodeRandom = (length: number): string => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);

  return Array.from(bytes)
    .map((value) => ENCODING[value % 32])
    .join("");
};

export const ulid = (time = Date.now()): string => `${encodeTime(time, 10)}${encodeRandom(16)}`;
