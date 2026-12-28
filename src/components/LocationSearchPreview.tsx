"use client";

import { useState } from "react";
import { CheckCircle2, MapPin } from "lucide-react";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import type { AddressSuggestion } from "@/lib/types";

export function LocationSearchPreview() {
  const [selected, setSelected] = useState<AddressSuggestion | null>(null);

  return (
    <div className="mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      <label className="mb-2 block text-sm font-semibold text-slate-900">
        Search your delivery address
      </label>
      <AddressAutocomplete onSelect={(item) => setSelected(item)} />

      {selected && (
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <div>
            <p className="font-semibold">Selected location</p>
            <p className="text-emerald-800">{selected.label}</p>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-emerald-700">
              <MapPin className="h-3 w-3" />
              {selected.coordinates.lat.toFixed(5)}, {selected.coordinates.lng.toFixed(5)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
