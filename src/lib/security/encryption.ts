import crypto from "crypto";

/**
 * AES-256-GCM field-level encryption for sensitive data at rest
 * (Aadhaar/PAN numbers, bank account numbers).
 *
 * Requires ENCRYPTION_KEY: a 32-byte key, base64-encoded, in .env.
 * Generate one with: openssl rand -base64 32
 *
 * Never log, return, or expose decrypted values through an API response —
 * KYC endpoints should only ever return `idNumberLast4` to the frontend.
 */
function getKey(): Buffer {
  const raw = process.env.ENCRYPTION_KEY;
  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("ENCRYPTION_KEY must be set in production");
    }
    // Deterministic dev-only fallback so local seeding/demoing works
    // without extra setup. Never used in production (guarded above).
    return crypto.createHash("sha256").update("onmyway-dev-only-key").digest();
  }
  return Buffer.from(raw, "base64");
}

export function encryptField(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const key = getKey();
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return [iv.toString("base64"), authTag.toString("base64"), encrypted.toString("base64")].join(".");
}

export function decryptField(payload: string): string {
  const [ivB64, tagB64, dataB64] = payload.split(".");
  const key = getKey();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(dataB64, "base64")), decipher.final()]);
  return decrypted.toString("utf8");
}

export function lastFour(value: string): string {
  return value.slice(-4);
}
