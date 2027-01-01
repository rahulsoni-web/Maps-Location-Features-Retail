import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerEnv } from "@/lib/env";
import {
  getRecentWebhookEvents,
  hasProcessedWebhook,
  recordProcessedWebhook,
  updateBranchRadius,
  updateBranchStatus,
} from "@/lib/store/branchStore";
import { verifyWebhookSignature } from "@/lib/webhooks/verify";

const WebhookPayloadSchema = z.discriminatedUnion("eventType", [
  z.object({
    eventType: z.literal("store.radius.updated"),
    branchId: z.string().min(1),
    deliveryRadiusKm: z.number().positive().max(25),
  }),
  z.object({
    eventType: z.literal("store.status.changed"),
    branchId: z.string().min(1),
    status: z.enum(["open", "busy", "temporarily_closed"]),
  }),
  z.object({
    eventType: z.literal("delivery.geofence.checked"),
    branchId: z.string().min(1).optional(),
    note: z.string().max(200).optional(),
  }),
]);

export async function GET() {
  return NextResponse.json({
    events: getRecentWebhookEvents(),
  });
}

export async function POST(request: NextRequest) {
  const env = getServerEnv();
  const rawBody = await request.text();
  const signature = request.headers.get("x-webhook-signature");
  const timestamp = request.headers.get("x-webhook-timestamp");
  const idempotencyKey = request.headers.get("x-idempotency-key")?.trim();

  // 1. Verify HMAC-SHA256 signature & replay window
  const verification = verifyWebhookSignature({
    rawBody,
    signature,
    timestamp,
    secret: env.webhookSecret,
    maxAgeSeconds: env.webhookMaxAgeSeconds,
  });

  if (!verification.valid) {
    console.warn(
      JSON.stringify({
        event: "webhook_rejected",
        reason: verification.reason,
      })
    );
    return NextResponse.json(
      { error: verification.reason || "Unauthorized webhook signature." },
      { status: 401 }
    );
  }

  // 2. Require idempotency key for safe deduplication
  if (!idempotencyKey) {
    return NextResponse.json(
      { error: "Missing x-idempotency-key header." },
      { status: 400 }
    );
  }

  if (hasProcessedWebhook(idempotencyKey)) {
    return NextResponse.json(
      {
        ok: true,
        deduplicated: true,
        message: "Event already processed.",
      },
      { status: 200 }
    );
  }

  // 3. Parse and validate JSON payload
  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = WebhookPayloadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid webhook payload schema.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // 4. Apply event update to sandbox runtime store
  const payload = parsed.data;
  let summary = "";

  if (payload.eventType === "store.radius.updated") {
    const updated = updateBranchRadius(payload.branchId, payload.deliveryRadiusKm);
    if (!updated) {
      return NextResponse.json(
        { error: `Unknown branchId: ${payload.branchId}` },
        { status: 404 }
      );
    }
    summary = `Updated ${updated.name} delivery radius to ${updated.deliveryRadiusKm} km`;
  } else if (payload.eventType === "store.status.changed") {
    const updated = updateBranchStatus(payload.branchId, payload.status);
    if (!updated) {
      return NextResponse.json(
        { error: `Unknown branchId: ${payload.branchId}` },
        { status: 404 }
      );
    }
    summary = `Updated ${updated.name} status to ${updated.status}`;
  } else {
    summary = payload.note || "Recorded geofence check event";
  }

  recordProcessedWebhook({
    idempotencyKey,
    eventType: payload.eventType,
    branchId: payload.branchId,
    summary,
    receivedAt: new Date().toISOString(),
  });

  console.info(
    JSON.stringify({
      event: "webhook_processed",
      idempotencyKey,
      eventType: payload.eventType,
      summary,
    })
  );

  return NextResponse.json(
    {
      ok: true,
      deduplicated: false,
      summary,
    },
    { status: 200 }
  );
}
