import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { autocompleteAddress } from "@/lib/geo/provider";

const QuerySchema = z.object({
  q: z.string().trim().min(2, "Query must be at least 2 characters").max(120),
});

// Simple in-memory per-IP rate limit: 30 requests per 60 seconds
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const requestLog = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (requestLog.get(clientKey) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestLog.set(clientKey, recent);
    return true;
  }

  recent.push(now);
  requestLog.set(clientKey, recent);
  return false;
}

export async function GET(request: NextRequest) {
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local-client";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { error: "Too many search requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": "10" },
      }
    );
  }

  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const parsed = QuerySchema.safeParse({ q: rawQuery });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid search query",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const suggestions = await autocompleteAddress(parsed.data.q);

    return NextResponse.json(
      {
        query: parsed.data.q,
        count: suggestions.length,
        suggestions,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch address suggestions";
    console.error("[location/autocomplete]", message);

    return NextResponse.json(
      {
        error: "Unable to fetch address suggestions right now. Please try again.",
      },
      { status: 502 }
    );
  }
}
