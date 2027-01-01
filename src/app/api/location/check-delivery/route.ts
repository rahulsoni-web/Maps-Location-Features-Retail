import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getRuntimeBranches } from "@/lib/store/branchStore";
import { evaluateDeliveryEligibility } from "@/lib/geo/distance";

const CheckDeliverySchema = z.object({
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
  label: z.string().trim().max(200).optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = CheckDeliverySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid coordinates provided.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { lat, lng, label } = parsed.data;
  const result = evaluateDeliveryEligibility(
    { lat, lng },
    getRuntimeBranches(),
    label
  );

  return NextResponse.json(result, { status: 200 });
}
