import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, ShieldCheck, Truck } from "lucide-react";
import { SEEDED_BRANCHES } from "@/data/branches";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StoreCard } from "@/components/StoreCard";
import { LocationSearchPreview } from "@/components/LocationSearchPreview";

export const metadata: Metadata = {
  title: "FreshMart | Neighbourhood Supermarket & Delivery Finder",
  description:
    "Explore 8 FreshMart neighbourhood supermarket branches across Ahmedabad with fast local delivery-radius coverage and daily fresh produce.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "FreshMart | Neighbourhood Supermarket & Delivery Finder",
    description:
      "Find your nearest FreshMart branch in Ahmedabad, check delivery radius, and view store hours.",
    type: "website",
  },
};

export default function HomePage() {
  const featuredBranches = SEEDED_BRANCHES.slice(0, 3);
  const openCount = SEEDED_BRANCHES.filter((b) => b.status === "open").length;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                <MapPin className="h-3.5 w-3.5" />
                {SEEDED_BRANCHES.length} Neighbourhood Stores in Ahmedabad
              </p>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Fresh groceries from your nearest{" "}
                <span className="text-emerald-600">FreshMart</span>
              </h1>
              <p className="mt-4 text-lg text-slate-600">
                Browse all neighbourhood branches, check store hours and delivery zones,
                and get everyday essentials delivered straight to your doorstep.
              </p>
              <LocationSearchPreview />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/stores"
                  className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
                >
                  Browse All Stores
                </Link>
                <Link
                  href={`/stores/${SEEDED_BRANCHES[0].slug}`}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Visit Flagship Store
                </Link>
              </div>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold text-slate-900">{openCount} Open Right Now</p>
                  <p className="text-sm text-slate-600">Across key Ahmedabad neighbourhoods</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold text-slate-900">3–5 km Delivery Radius</p>
                  <p className="text-sm text-slate-600">Per-branch zones with express tiers</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold text-slate-900">SEO-Ready SSR / SSG</p>
                  <p className="text-sm text-slate-600">Pre-rendered HTML & structured data</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Branches */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Featured Neighbourhood Branches
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Popular FreshMart stores with fast local delivery.
              </p>
            </div>
            <Link
              href="/stores"
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View all {SEEDED_BRANCHES.length} →
            </Link>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {featuredBranches.map((branch) => (
              <StoreCard key={branch.id} branch={branch} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
