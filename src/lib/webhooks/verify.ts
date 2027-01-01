import crypto from "crypto";

export interface VerifyWebhookParams {
  rawBody: string;
  signature: string | null;
  timestamp: string | null;
  secret: string;
  maxAgeSeconds?: number;
  nowMs?: number;
}

export interface VerifyWebhookResult {
  valid: boolean;
  reason?: string;
}

/**
 * Computes an HMAC-SHA256 signature over `${timestamp}.${rawBody}`.
 */
export function signWebhookPayload(
  rawBody: string,
  timestamp: string,
  secret: string
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");
}

/**
 * Verifies webhook HMAC-SHA256 signature using constant-time comparison
 * and rejects stale or future timestamps outside the replay window.
 */
export function verifyWebhookSignature({
  rawBody,
  signature,
  timestamp,
  secret,
  maxAgeSeconds = 300,
  nowMs = Date.now(),
}: VerifyWebhookParams): VerifyWebhookResult {
  if (!signature || !timestamp) {
    return { valid: false, reason: "Missing signature or timestamp header." };
  }

  const parsedTsSeconds = Number(timestamp);
  if (!Number.isFinite(parsedTsSeconds)) {
    return { valid: false, reason: "Invalid webhook timestamp." };
  }

  const ageSeconds = Math.abs(Math.floor(nowMs / 1000) - parsedTsSeconds);
  if (ageSeconds > maxAgeSeconds) {
    return {
      valid: false,
      reason: `Webhook timestamp outside allowed ${maxAgeSeconds}s replay window.`,
    };
  }

  const expectedHex = signWebhookPayload(rawBody, timestamp, secret);
  const providedHex = signature.trim().toLowerCase();

  if (expectedHex.length !== providedHex.length) {
    return { valid: false, reason: "Signature mismatch." };
  }

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const providedBuf = Buffer.from(providedHex, "hex");

  if (
    expectedBuf.length === 0 ||
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return { valid: false, reason: "Signature mismatch." };
  }

  return { valid: true };
}
