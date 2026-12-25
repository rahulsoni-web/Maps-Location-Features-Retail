import Link from "next/link";
import { Clock, MapPin, Phone, Truck } from "lucide-react";
import type { StoreBranch } from "@/lib/types";

interface StoreCardProps {
  branch: StoreBranch;
}

const STATUS_BADGE: Record<StoreBranch["status"], { label: string; className: string }> = {
  open: {
    label: "Open",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  busy: {
    label: "Busy",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  temporarily_closed: {
    label: "Closed",
    className: "bg-rose-50 text-rose-700 ring-rose-200",
  },
};

export function StoreCard({ branch }: StoreCardProps) {
  const badge = STATUS_BADGE[branch.status];

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            <Link
              href={`/stores/${branch.slug}`}
              className="transition-colors hover:text-emerald-600"
            >
              {branch.name}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm font-medium text-emerald-600">
            {branch.neighbourhood}, {branch.city}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badge.className}`}
        >
          {badge.label}
        </span>
      </div>

      <p className="mt-3 text-sm text-slate-600 line-clamp-2">{branch.description}</p>

      <dl className="mt-4 space-y-2 text-sm text-slate-600">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <dd>{branch.address}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 shrink-0 text-slate-400" />
          <dd>{branch.openingHours.weekdays}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 shrink-0 text-slate-400" />
          <dd>
            Delivers within <strong className="text-slate-900">{branch.deliveryRadiusKm} km</strong>
          </dd>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 shrink-0 text-slate-400" />
          <dd>{branch.phone}</dd>
        </div>
      </dl>

      <div className="mt-5 pt-4 border-t border-slate-100">
        <Link
          href={`/stores/${branch.slug}`}
          className="inline-flex items-center text-sm font-semibold text-emerald-600 hover:text-emerald-700"
        >
          View store details →
        </Link>
      </div>
    </article>
  );
}
