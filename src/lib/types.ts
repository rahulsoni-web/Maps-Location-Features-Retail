export interface Coordinates {
  lat: number;
  lng: number;
}

export type BranchStatus = "open" | "busy" | "temporarily_closed";

export interface StoreBranch {
  id: string;
  slug: string;
  name: string;
  neighbourhood: string;
  city: string;
  state: string;
  postalCode: string;
  address: string;
  coordinates: Coordinates;
  phone: string;
  openingHours: {
    weekdays: string;
    weekends: string;
    opensAt: string;
    closesAt: string;
  };
  deliveryRadiusKm: number;
  freeDeliveryAboveInr: number;
  standardDeliveryFeeInr: number;
  estimatedPrepMinutes: number;
  status: BranchStatus;
  features: string[];
  description: string;
  updatedAt: string;
}

export interface AddressSuggestion {
  id: string;
  label: string;
  addressLine1: string;
  addressLine2: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  coordinates: Coordinates;
  source: "geoapify" | "fallback";
}

export interface BranchEligibility {
  branch: StoreBranch;
  distanceKm: number;
  isWithinRadius: boolean;
  deliveryFeeInr: number | null;
  estimatedDeliveryMinutes: number | null;
  zoneTier: "express" | "standard" | "out_of_range";
}

export interface DeliveryCheckResult {
  queryLocation: Coordinates;
  label?: string;
  canDeliver: boolean;
  nearestBranch: BranchEligibility;
  nearestDeliverableBranch: BranchEligibility | null;
  branches: BranchEligibility[];
  checkedAt: string;
}

export interface WebhookEventRecord {
  idempotencyKey: string;
  eventType: string;
  branchId?: string;
  summary: string;
  receivedAt: string;
}
