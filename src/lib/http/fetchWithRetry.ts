export interface FetchWithRetryOptions {
  timeoutMs?: number;
  maxRetries?: number;
  baseDelayMs?: number;
  retryableStatuses?: number[];
  requestId?: string;
}

export class HttpRetryError extends Error {
  status?: number;
  attempts: number;

  constructor(message: string, attempts: number, status?: number) {
    super(message);
    this.name = "HttpRetryError";
    this.attempts = attempts;
    this.status = status;
  }
}

const DEFAULT_RETRYABLE_STATUSES = [429, 502, 503, 504];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getRetryAfterMs(headerValue: string | null): number | null {
  if (!headerValue) return null;
  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, 10_000);
  }
  const dateMs = Date.parse(headerValue);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, Math.min(dateMs - Date.now(), 10_000));
  }
  return null;
}

function getBackoffDelayMs(attempt: number, baseDelayMs: number): number {
  const exponential = baseDelayMs * Math.pow(2, attempt);
  const jitter = Math.floor(Math.random() * Math.max(1, baseDelayMs));
  return exponential + jitter;
}

/**
 * Fetches a URL with per-attempt AbortController timeout and exponential backoff + jitter
 * on transient upstream errors (429, 502, 503, 504, network errors, timeouts).
 * Fails fast on non-retryable client errors (400, 401, 403, 404).
 */
export async function fetchWithRetry(
  url: string,
  init: RequestInit = {},
  options: FetchWithRetryOptions = {}
): Promise<Response> {
  const {
    timeoutMs = 4000,
    maxRetries = 2,
    baseDelayMs = 250,
    retryableStatuses = DEFAULT_RETRYABLE_STATUSES,
    requestId = crypto.randomUUID(),
  } = options;

  let lastError: unknown;
  let lastStatus: number | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const attemptNumber = attempt + 1;
    const startedAt = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });

      const latencyMs = Date.now() - startedAt;

      if (response.ok) {
        console.info(
          JSON.stringify({
            event: "http_request_ok",
            requestId,
            attempt: attemptNumber,
            status: response.status,
            latencyMs,
          })
        );
        return response;
      }

      lastStatus = response.status;
      const shouldRetry =
        attempt < maxRetries && retryableStatuses.includes(response.status);

      console.warn(
        JSON.stringify({
          event: "http_request_error",
          requestId,
          attempt: attemptNumber,
          status: response.status,
          latencyMs,
          retrying: shouldRetry,
        })
      );

      if (!shouldRetry) {
        throw new HttpRetryError(
          `Upstream request failed with status ${response.status}`,
          attemptNumber,
          response.status
        );
      }

      const retryAfterMs = getRetryAfterMs(response.headers.get("retry-after"));
      const delayMs = retryAfterMs ?? getBackoffDelayMs(attempt, baseDelayMs);
      await sleep(delayMs);
    } catch (error) {
      if (error instanceof HttpRetryError) {
        throw error;
      }

      lastError = error;
      const isTimeout = error instanceof Error && error.name === "AbortError";
      const shouldRetry = attempt < maxRetries;
      const latencyMs = Date.now() - startedAt;

      console.warn(
        JSON.stringify({
          event: isTimeout ? "http_request_timeout" : "http_request_network_error",
          requestId,
          attempt: attemptNumber,
          latencyMs,
          retrying: shouldRetry,
        })
      );

      if (!shouldRetry) {
        const message = isTimeout
          ? `Upstream request timed out after ${timeoutMs}ms`
          : error instanceof Error
            ? error.message
            : "Network error";
        throw new HttpRetryError(message, attemptNumber, lastStatus);
      }

      await sleep(getBackoffDelayMs(attempt, baseDelayMs));
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new HttpRetryError(
    lastError instanceof Error ? lastError.message : "Request failed after retries",
    maxRetries + 1,
    lastStatus
  );
}
