"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { DeliveryResultCard } from "@/components/DeliveryResultCard";
import type { AddressSuggestion, DeliveryCheckResult } from "@/lib/types";

export function LocationSearchPreview() {
  const [result, setResult] = useState<DeliveryCheckResult | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);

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

  return (
    <div className="mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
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

      {result && !isChecking && <DeliveryResultCard result={result} />}
    </div>
  );
}
