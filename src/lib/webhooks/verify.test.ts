import { describe, expect, it } from "vitest";
import { signWebhookPayload, verifyWebhookSignature } from "./verify";

describe("verifyWebhookSignature", () => {
  const secret = "test_secret_123";
  const rawBody = JSON.stringify({
    eventType: "store.radius.updated",
    branchId: "fm-navrangpura",
    deliveryRadiusKm: 5.5,
  });

  it("accepts a valid HMAC-SHA256 signature within replay window", () => {
    const nowMs = Date.now();
    const timestamp = String(Math.floor(nowMs / 1000));
    const signature = signWebhookPayload(rawBody, timestamp, secret);

    const result = verifyWebhookSignature({
      rawBody,
      signature,
      timestamp,
      secret,
      maxAgeSeconds: 300,
      nowMs,
    });

    expect(result.valid).toBe(true);
  });

  it("rejects a tampered signature", () => {
    const nowMs = Date.now();
    const timestamp = String(Math.floor(nowMs / 1000));

    const result = verifyWebhookSignature({
      rawBody,
      signature: "ab".repeat(32),
      timestamp,
      secret,
      maxAgeSeconds: 300,
      nowMs,
    });

    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/mismatch/i);
  });

  it("rejects an expired timestamp outside replay window", () => {
    const nowMs = Date.now();
    const expiredTs = String(Math.floor(nowMs / 1000) - 600);
    const signature = signWebhookPayload(rawBody, expiredTs, secret);

    const result = verifyWebhookSignature({
      rawBody,
      signature,
      timestamp: expiredTs,
      secret,
      maxAgeSeconds: 300,
      nowMs,
    });

    expect(result.valid).toBe(false);
    expect(result.reason).toMatch(/replay/i);
  });

  it("rejects missing signature or timestamp headers", () => {
    const result = verifyWebhookSignature({
      rawBody,
      signature: null,
      timestamp: null,
      secret,
    });

    expect(result.valid).toBe(false);
  });
});
