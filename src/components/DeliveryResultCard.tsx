import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock, MapPin, Truck } from "lucide-react";
import type { DeliveryCheckResult } from "@/lib/types";

interface DeliveryResultCardProps {
  result: DeliveryCheckResult;
}

export function DeliveryResultCard({ result }: DeliveryResultCardProps) {
  const { canDeliver, nearestDeliverableBranch, nearestBranch, branches } = result;
  const topBranches = branches.slice(0, 4);

  return (
    <div className="mt-4 space-y-4">
      {/* Main eligibility banner */}
      {canDeliver && nearestDeliverableBranch ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-emerald-900">
                  Delivery available to your location!
                </p>
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                  {nearestDeliverableBranch.zoneTier} zone
                </span>
              </div>

              {result.label && (
                <p className="mt-1 text-xs text-emerald-800">{result.label}</p>
              )}

              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  <span>
                    <strong>{nearestDeliverableBranch.distanceKm.toFixed(2)} km</strong> away
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-emerald-600" />
                  <span>
                    ~<strong>{nearestDeliverableBranch.estimatedDeliveryMinutes} mins</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-emerald-600" />
                  <span>
                    Fee:{" "}
                    <strong>
                      {nearestDeliverableBranch.deliveryFeeInr === 0
                        ? "Free"
                        : `₹${nearestDeliverableBranch.deliveryFeeInr}`}
                    </strong>
                  </span>
                </div>
              </div>

              <p className="mt-2.5 text-xs text-emerald-800">
                Fulfilled by{" "}
                <Link
                  href={`/stores/${nearestDeliverableBranch.branch.slug}`}
                  className="font-semibold underline hover:text-emerald-950"
                >
                  {nearestDeliverableBranch.branch.name}
                </Link>{" "}
                (delivery radius: {nearestDeliverableBranch.branch.deliveryRadiusKm} km)
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold text-amber-900">
                Outside our delivery radius
              </p>
              <p className="mt-1 text-sm text-amber-800">
                Sorry, this address is currently out of range for doorstep delivery.
                The nearest store for in-store pickup is{" "}
                <Link
                  href={`/stores/${nearestBranch.branch.slug}`}
                  className="font-semibold underline hover:text-amber-950"
                >
                  {nearestBranch.branch.name}
                </Link>{" "}
                ({nearestBranch.distanceKm.toFixed(2)} km away, delivers within{" "}
                {nearestBranch.branch.deliveryRadiusKm} km).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Ranked nearby branches */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Nearest Branches Ranked by Distance
        </h3>
        <ul className="mt-3 divide-y divide-slate-100">
          {topBranches.map((item) => (
            <li
              key={item.branch.id}
              className="flex items-center justify-between gap-3 py-2.5 text-sm"
            >
              <div className="min-w-0">
                <Link
                  href={`/stores/${item.branch.slug}`}
                  className="font-medium text-slate-900 hover:text-emerald-600"
                >
                  {item.branch.name}
                </Link>
                <p className="text-xs text-slate-500">
                  Radius: {item.branch.deliveryRadiusKm} km
                  {item.branch.status === "busy" ? " · Busy" : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <span className="text-xs font-semibold text-slate-700">
                  {item.distanceKm.toFixed(2)} km
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    item.isWithinRadius
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {item.isWithinRadius ? "In range" : "Out of range"}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
