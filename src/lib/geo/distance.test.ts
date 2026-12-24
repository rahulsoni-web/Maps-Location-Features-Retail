import { describe, expect, it } from "vitest";
import { SEEDED_BRANCHES } from "@/data/branches";
import {
  calculateHaversineDistanceKm,
  evaluateBranchEligibility,
  evaluateDeliveryEligibility,
} from "./distance";

describe("calculateHaversineDistanceKm", () => {
  it("returns 0 for identical coordinates", () => {
    const point = { lat: 23.0372, lng: 72.5612 };
    expect(calculateHaversineDistanceKm(point, point)).toBe(0);
  });

  it("calculates realistic distance between Navrangpura and Satellite branches", () => {
    const navrangpura = SEEDED_BRANCHES[0].coordinates;
    const satellite = SEEDED_BRANCHES[1].coordinates;
    const km = calculateHaversineDistanceKm(navrangpura, satellite);

    // Known straight-line distance is ~4.1 km
    expect(km).toBeGreaterThan(3.8);
    expect(km).toBeLessThan(4.5);
  });
});

describe("evaluateBranchEligibility", () => {
  const navrangpura = SEEDED_BRANCHES[0]; // radius 4.5 km

  it("marks customer at store coordinates as express eligible", () => {
    const result = evaluateBranchEligibility(navrangpura.coordinates, navrangpura);
    expect(result.isWithinRadius).toBe(true);
    expect(result.zoneTier).toBe("express");
    expect(result.deliveryFeeInr).toBe(navrangpura.standardDeliveryFeeInr - 10);
    expect(result.estimatedDeliveryMinutes).toBeGreaterThan(0);
  });

  it("marks faraway coordinates as out of range", () => {
    const farPoint = { lat: 23.22, lng: 72.65 }; // Gandhinagar area
    const result = evaluateBranchEligibility(farPoint, navrangpura);
    expect(result.isWithinRadius).toBe(false);
    expect(result.zoneTier).toBe("out_of_range");
    expect(result.deliveryFeeInr).toBeNull();
    expect(result.estimatedDeliveryMinutes).toBeNull();
  });

  it("marks temporarily closed branches as ineligible even inside radius", () => {
    const closedBranch = { ...navrangpura, status: "temporarily_closed" as const };
    const result = evaluateBranchEligibility(navrangpura.coordinates, closedBranch);
    expect(result.isWithinRadius).toBe(false);
    expect(result.zoneTier).toBe("out_of_range");
  });
});

describe("evaluateDeliveryEligibility", () => {
  it("picks the nearest eligible branch when overlapping zones exist", () => {
    const point = { lat: 23.0385, lng: 72.5295 }; // right near Vastrapur
    const result = evaluateDeliveryEligibility(point, SEEDED_BRANCHES, "Vastrapur Lake");
    expect(result.canDeliver).toBe(true);
    expect(result.nearestDeliverableBranch?.branch.id).toBe("fm-vastrapur");
    expect(result.branches[0].branch.id).toBe("fm-vastrapur");
  });

  it("returns canDeliver=false when outside all branch radii", () => {
    const outsideCity = { lat: 22.3072, lng: 73.1812 }; // Vadodara
    const result = evaluateDeliveryEligibility(outsideCity, SEEDED_BRANCHES);
    expect(result.canDeliver).toBe(false);
    expect(result.nearestDeliverableBranch).toBeNull();
    expect(result.nearestBranch).toBeDefined();
  });
});
