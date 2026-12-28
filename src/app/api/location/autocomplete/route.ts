import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { autocompleteAddress } from "@/lib/geo/provider";

const QuerySchema = z.object({
  q: z.string().trim().min(2, "Query must be at least 2 characters").max(120),
});

export async function GET(request: NextRequest) {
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
