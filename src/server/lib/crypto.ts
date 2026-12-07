/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

const toArrayBuffer = (bytes: Uint8Array): ArrayBuffer =>
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;

const bytesToHex = (bytes: Uint8Array): string =>
  Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

const hexToBytes = (hex: string): Uint8Array => {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
};

export const randomToken = (bytes = 32): string => {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return bytesToHex(buffer);
};

export const sha256 = async (value: string): Promise<string> => {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return bytesToHex(new Uint8Array(digest));
};

const derivePasswordBits = async (password: string, salt: Uint8Array, iterations: number): Promise<ArrayBuffer> => {
  const keyMaterial = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);

  return crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: toArrayBuffer(salt),
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
};

export const hashPassword = async (password: string): Promise<string> => {
  const iterations = 210_000;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derivePasswordBits(password, salt, iterations);
  const hash = bytesToHex(new Uint8Array(derived));

  return `pbkdf2$${iterations}$${bytesToHex(salt)}$${hash}`;
};

export const verifyPassword = async (password: string, storedHash: string): Promise<boolean> => {
  const [algorithm, iterationRaw, saltHex, hash] = storedHash.split("$");

  if (algorithm !== "pbkdf2" || !iterationRaw || !saltHex || !hash) {
    return false;
  }

  const iterations = Number.parseInt(iterationRaw, 10);
  if (!Number.isFinite(iterations)) {
    return false;
  }

  const salt = hexToBytes(saltHex);
  const derived = await derivePasswordBits(password, salt, iterations);
  const candidate = bytesToHex(new Uint8Array(derived));

  return candidate === hash;
};

const base32Encode = (bytes: Uint8Array): string => {
  let bits = "";
  let output = "";

  for (const byte of bytes) {
    bits += byte.toString(2).padStart(8, "0");
  }

  for (let index = 0; index < bits.length; index += 5) {
    const chunk = bits.slice(index, index + 5);
    if (chunk.length < 5) {
      output += BASE32_ALPHABET[Number.parseInt(chunk.padEnd(5, "0"), 2)];
    } else {
      output += BASE32_ALPHABET[Number.parseInt(chunk, 2)];
    }
  }

  return output;
};

const base32Decode = (value: string): Uint8Array => {
  let bits = "";

  for (const character of value.replace(/=+$/u, "").toUpperCase()) {
    const index = BASE32_ALPHABET.indexOf(character);
    if (index === -1) {
      continue;
    }
    bits += index.toString(2).padStart(5, "0");
  }

  const bytes: number[] = [];
  for (let index = 0; index + 8 <= bits.length; index += 8) {
    bytes.push(Number.parseInt(bits.slice(index, index + 8), 2));
  }

  return new Uint8Array(bytes);
};

export const generateTotpSecret = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  return base32Encode(bytes);
};

const intToBytes = (value: number): Uint8Array => {
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  view.setUint32(4, value, false);
  return new Uint8Array(buffer);
};

const hotp = async (secret: string, counter: number, digits = 6): Promise<string> => {
  const keyBytes = base32Decode(secret);
  const key = await crypto.subtle.importKey("raw", toArrayBuffer(keyBytes), { name: "HMAC", hash: "SHA-1" }, false, [
    "sign",
  ]);
  const signature = await crypto.subtle.sign("HMAC", key, toArrayBuffer(intToBytes(counter)));
  const hmac = new Uint8Array(signature);
  const offset = hmac[hmac.length - 1] & 0x0f;

  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const code = binary % 10 ** digits;
  return code.toString().padStart(digits, "0");
};

export const generateTotpCode = async (secret: string, timestamp = Date.now(), stepSeconds = 30): Promise<string> => {
  const counter = Math.floor(timestamp / 1000 / stepSeconds);
  return hotp(secret, counter);
};

export const verifyTotpCode = async (secret: string, code: string, window = 1): Promise<boolean> => {
  const baseCounter = Math.floor(Date.now() / 1000 / 30);

  for (let offset = -window; offset <= window; offset += 1) {
    const candidate = await hotp(secret, baseCounter + offset);
    if (candidate === code) {
      return true;
    }
  }

  return false;
};

const base64UrlEncode = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/gu, "-")
    .replace(/\//gu, "_")
    .replace(/=+$/gu, "");

const base64UrlDecode = (value: string): Uint8Array => {
  const normalized = value.replace(/-/gu, "+").replace(/_/gu, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const decoded = atob(`${normalized}${padding}`);
  return Uint8Array.from(decoded, (char) => char.charCodeAt(0));
};

const deriveAesKey = async (secret: string): Promise<CryptoKey> => {
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(secret));
  return crypto.subtle.importKey("raw", hashBuffer, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
};

export const encryptForStorage = async (plainText: string, secret: string): Promise<string> => {
  const key = await deriveAesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    key,
    encoder.encode(plainText),
  );

  return `${base64UrlEncode(iv)}.${base64UrlEncode(new Uint8Array(encrypted))}`;
};

export const decryptFromStorage = async (cipherText: string, secret: string): Promise<string> => {
  const [ivPart, dataPart] = cipherText.split(".");
  if (!ivPart || !dataPart) {
    throw new Error("Invalid encrypted payload");
  }

  const key = await deriveAesKey(secret);
  const iv = base64UrlDecode(ivPart);
  const data = base64UrlDecode(dataPart);
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: toArrayBuffer(iv) }, key, toArrayBuffer(data));

  return decoder.decode(decrypted);
};
