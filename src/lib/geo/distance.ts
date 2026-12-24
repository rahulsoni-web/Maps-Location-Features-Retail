import type {
  BranchEligibility,
  Coordinates,
  DeliveryCheckResult,
  StoreBranch,
} from "@/lib/types";

const EARTH_RADIUS_KM = 6371;
const DEG_TO_RAD = Math.PI / 180;

/**
 * Calculates great-circle distance between two coordinates using the Haversine formula.
 * Returns distance in kilometres rounded to 2 decimal places.
 */
export function calculateHaversineDistanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = (b.lat - a.lat) * DEG_TO_RAD;
  const dLng = (b.lng - a.lng) * DEG_TO_RAD;

  const lat1 = a.lat * DEG_TO_RAD;
  const lat2 = b.lat * DEG_TO_RAD;

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);

  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;

  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  const rawKm = EARTH_RADIUS_KM * c;

  return Math.round(rawKm * 100) / 100;
}

/**
 * Evaluates a single branch's delivery eligibility, zone tier, fee, and ETA.
 * Boundary rule: distance <= deliveryRadiusKm is eligible.
 * Closed branches are never eligible for delivery even if within radius.
 */
export function evaluateBranchEligibility(
  userLocation: Coordinates,
  branch: StoreBranch
): BranchEligibility {
  const distanceKm = calculateHaversineDistanceKm(userLocation, branch.coordinates);
  const isOpenForDelivery = branch.status !== "temporarily_closed";
  const isWithinRadius = isOpenForDelivery && distanceKm <= branch.deliveryRadiusKm;

  if (!isWithinRadius) {
    return {
      branch,
      distanceKm,
      isWithinRadius: false,
      deliveryFeeInr: null,
      estimatedDeliveryMinutes: null,
      zoneTier: "out_of_range",
    };
  }

  // Express zone covers the inner 50% of a branch's delivery radius.
  const isExpressZone = distanceKm <= branch.deliveryRadiusKm * 0.5;
  const travelMinutes = Math.ceil(distanceKm * 5.5);
  const busyBuffer = branch.status === "busy" ? 10 : 0;
  const estimatedDeliveryMinutes =
    branch.estimatedPrepMinutes + travelMinutes + busyBuffer;

  return {
    branch,
    distanceKm,
    isWithinRadius: true,
    deliveryFeeInr: isExpressZone
      ? Math.max(0, branch.standardDeliveryFeeInr - 10)
      : branch.standardDeliveryFeeInr,
    estimatedDeliveryMinutes,
    zoneTier: isExpressZone ? "express" : "standard",
  };
}

/**
 * Evaluates all supermarket branches against a customer's coordinates and returns
 * them sorted by distance, highlighting the nearest branch and nearest eligible branch.
 */
export function evaluateDeliveryEligibility(
  userLocation: Coordinates,
  branches: StoreBranch[],
  label?: string
): DeliveryCheckResult {
  if (branches.length === 0) {
    throw new Error("At least one store branch is required to evaluate delivery.");
  }

  const evaluated = branches
    .map((branch) => evaluateBranchEligibility(userLocation, branch))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const nearestBranch = evaluated[0];
  const nearestDeliverableBranch =
    evaluated.find((item) => item.isWithinRadius) ?? null;

  return {
    queryLocation: userLocation,
    label,
    canDeliver: nearestDeliverableBranch !== null,
    nearestBranch,
    nearestDeliverableBranch,
    branches: evaluated,
    checkedAt: new Date().toISOString(),
  };
}
