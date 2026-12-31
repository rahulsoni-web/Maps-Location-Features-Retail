import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchWithRetry, HttpRetryError } from "./fetchWithRetry";

describe("fetchWithRetry", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("retries on transient 503 and succeeds on the next attempt", async () => {
    const mockFetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("Service Unavailable", { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const res = await fetchWithRetry(
      "https://example.com/test",
      {},
      { maxRetries: 2, baseDelayMs: 1, timeoutMs: 1000 }
    );

    expect(res.ok).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("fails fast on non-retryable 400 client error without retrying", async () => {
    const mockFetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("Bad Request", { status: 400 }));

    await expect(
      fetchWithRetry(
        "https://example.com/bad",
        {},
        { maxRetries: 2, baseDelayMs: 1, timeoutMs: 1000 }
      )
    ).rejects.toThrow(HttpRetryError);

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("respects Retry-After header and recovers after 429", async () => {
    const mockFetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response("Too Many Requests", {
          status: 429,
          headers: { "Retry-After": "0" },
        })
      )
      .mockResolvedValueOnce(new Response("OK", { status: 200 }));

    const res = await fetchWithRetry(
      "https://example.com/rate-limited",
      {},
      { maxRetries: 1, baseDelayMs: 1, timeoutMs: 1000 }
    );

    expect(res.status).toBe(200);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
