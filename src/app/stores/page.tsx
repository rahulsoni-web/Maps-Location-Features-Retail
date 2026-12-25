import type { Metadata } from "next";
import { SEEDED_BRANCHES } from "@/data/branches";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StoreCard } from "@/components/StoreCard";

export const metadata: Metadata = {
  title: "All Stores in Ahmedabad",
  description:
    "Browse all 8 FreshMart neighbourhood supermarket branches in Ahmedabad with addresses, opening hours, phone numbers, and delivery radius details.",
  alternates: {
    canonical: "/stores",
  },
  openGraph: {
    title: "All FreshMart Stores in Ahmedabad",
    description:
      "Find store hours, phone numbers, and delivery zones for every FreshMart supermarket branch.",
    type: "website",
  },
};

export default function StoresPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
        <header className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            FreshMart Store Directory
          </h1>
          <p className="mt-2 text-slate-600">
            Showing all {SEEDED_BRANCHES.length} neighbourhood branches across Ahmedabad.
            Select any branch to view full details, hours, amenities, and delivery coverage.
          </p>
        </header>

        <section
          aria-label="Store branches"
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SEEDED_BRANCHES.map((branch) => (
            <StoreCard key={branch.id} branch={branch} />
          ))}
        </section>
      </main>

      <Footer />
    </div>
  );
}
