"use client";

import { useState } from "react";
import { List, Loader2, Map as MapIcon } from "lucide-react";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { DeliveryResultCard } from "@/components/DeliveryResultCard";
import { StoreMapDynamic } from "@/components/map/StoreMapDynamic";
import { SEEDED_BRANCHES } from "@/data/branches";
import type { AddressSuggestion, DeliveryCheckResult } from "@/lib/types";

export function LocationSearchPreview() {
  const [result, setResult] = useState<DeliveryCheckResult | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("map");

  async function handleSelect(item: AddressSuggestion) {
    setIsChecking(true);
    setCheckError(null);

    try {
      const response = await fetch("/api/location/check-delivery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: item.coordinates.lat,
          lng: item.coordinates.lng,
          label: item.label,
        }),
      });

      const data = (await response.json()) as DeliveryCheckResult & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "Unable to check delivery eligibility.");
      }

      setResult(data);
    } catch (err) {
      setResult(null);
      setCheckError(
        err instanceof Error ? err.message : "Could not check delivery availability."
      );
    } finally {
      setIsChecking(false);
    }
  }

  const highlightedBranchId =
    result?.nearestDeliverableBranch?.branch.id ??
    result?.nearestBranch.branch.id ??
    null;

  return (
    <div className="mt-8 space-y-5">
      <div className="relative z-20 max-w-2xl rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <label className="mb-2 block text-sm font-semibold text-slate-900">
          Check delivery availability at your address
        </label>
        <AddressAutocomplete onSelect={handleSelect} />

        {isChecking && (
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
            Calculating distance to nearest FreshMart branches…
          </div>
        )}

        {checkError && (
          <p role="alert" className="mt-3 text-xs font-medium text-rose-600">
            {checkError}
          </p>
        )}

        {result && !isChecking && (
          <div className="mt-4 flex gap-2 md:hidden" role="group" aria-label="View toggle">
            <button
              type="button"
              onClick={() => setMobileView("list")}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                mobileView === "list"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border border-slate-300 bg-white text-slate-700"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Results List
            </button>
            <button
              type="button"
              onClick={() => setMobileView("map")}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                mobileView === "map"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border border-slate-300 bg-white text-slate-700"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map View
            </button>
          </div>
        )}

        {result && !isChecking && (
          <div className={mobileView === "list" ? "block" : "hidden md:block"}>
            <DeliveryResultCard result={result} />
          </div>
        )}
      </div>

      <div className={mobileView === "map" || !result ? "block" : "hidden md:block"}>
        <StoreMapDynamic
          branches={SEEDED_BRANCHES}
          userLocation={result?.queryLocation ?? null}
          userLabel={result?.label ?? "Your selected location"}
          highlightedBranchId={highlightedBranchId}
          heightClassName="h-[380px]"
        />
      </div>
    </div>
  );
}
