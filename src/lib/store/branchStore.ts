import { SEEDED_BRANCHES } from "@/data/branches";
import type { BranchStatus, StoreBranch, WebhookEventRecord } from "@/lib/types";

const MAX_EVENT_LOG = 50;

// In-memory runtime state for sandbox mode (initialized from SEEDED_BRANCHES)
const branchState: StoreBranch[] = SEEDED_BRANCHES.map((branch) => ({ ...branch }));
const processedKeys = new Set<string>();
const eventHistory: WebhookEventRecord[] = [];

export function getRuntimeBranches(): StoreBranch[] {
  return branchState;
}

export function hasProcessedWebhook(idempotencyKey: string): boolean {
  return processedKeys.has(idempotencyKey);
}

export function recordProcessedWebhook(record: WebhookEventRecord): void {
  processedKeys.add(record.idempotencyKey);
  eventHistory.unshift(record);
  if (eventHistory.length > MAX_EVENT_LOG) {
    eventHistory.pop();
  }
}

export function getRecentWebhookEvents(): WebhookEventRecord[] {
  return eventHistory;
}

export function updateBranchRadius(
  branchId: string,
  deliveryRadiusKm: number
): StoreBranch | null {
  const index = branchState.findIndex((b) => b.id === branchId);
  if (index === -1) return null;

  const updated: StoreBranch = {
    ...branchState[index],
    deliveryRadiusKm,
    updatedAt: new Date().toISOString(),
  };
  branchState[index] = updated;
  return updated;
}

export function updateBranchStatus(
  branchId: string,
  status: BranchStatus
): StoreBranch | null {
  const index = branchState.findIndex((b) => b.id === branchId);
  if (index === -1) return null;

  const updated: StoreBranch = {
    ...branchState[index],
    status,
    updatedAt: new Date().toISOString(),
  };
  branchState[index] = updated;
  return updated;
}
