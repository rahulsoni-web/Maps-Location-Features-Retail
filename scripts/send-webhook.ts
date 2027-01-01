import crypto from "crypto";
import fs from "fs";
import path from "path";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].trim();
    }
  }
}

function sign(rawBody: string, timestamp: string, secret: string) {
  return crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");
}

async function main() {
  loadEnvLocal();

  const args = process.argv.slice(2);
  const modeArg = args.find((a) => a.startsWith("--mode="));
  const mode = modeArg ? modeArg.split("=")[1] : "valid";
  const secret = process.env.WEBHOOK_SECRET || "dev_sandbox_webhook_secret_change_me";
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const endpoint = `${baseUrl.replace(/\/+$/, "")}/api/webhooks/location-events`;

  const payload = {
    eventType: "store.radius.updated",
    branchId: "fm-navrangpura",
    deliveryRadiusKm: 6.0,
  };
  const rawBody = JSON.stringify(payload);

  const nowSeconds = Math.floor(Date.now() / 1000);
  const timestamp =
    mode === "expired" ? String(nowSeconds - 900) : String(nowSeconds);
  const signature =
    mode === "tampered"
      ? "00".repeat(32)
      : sign(rawBody, timestamp, secret);
  const idempotencyKey =
    mode === "duplicate"
      ? "demo-duplicate-key-001"
      : `demo-${Date.now()}`;

  console.log(`Sending [${mode}] webhook to ${endpoint} ...`);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-webhook-timestamp": timestamp,
      "x-webhook-signature": signature,
      "x-idempotency-key": idempotencyKey,
    },
    body: rawBody,
  });

  const data = await response.json();
  console.log(`STATUS: ${response.status}`);
  console.log("RESPONSE:", JSON.stringify(data, null, 2));
}

main().catch((err) => {
  console.error("Failed to send webhook:", err);
  process.exit(1);
});
