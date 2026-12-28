import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { reverseGeocode } from "@/lib/geo/provider";

const CoordsSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

export async function GET(request: NextRequest) {
  const parsed = CoordsSchema.safeParse({
    lat: request.nextUrl.searchParams.get("lat"),
    lng: request.nextUrl.searchParams.get("lng"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid coordinates",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const result = await reverseGeocode(parsed.data);

    if (!result) {
      return NextResponse.json(
        { error: "No address found for these coordinates." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { address: result },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=300",
        },
      }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to reverse geocode coordinates";
    console.error("[location/geocode]", message);

    return NextResponse.json(
      {
        error: "Unable to look up your address right now. Please try again.",
      },
      { status: 502 }
    );
  }
}
