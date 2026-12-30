import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, MapPin, Phone, Truck } from "lucide-react";
import { SEEDED_BRANCHES } from "@/data/branches";
import { getServerEnv } from "@/lib/env";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { StoreMapDynamic } from "@/components/map/StoreMapDynamic";

interface StoreDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const instant = false;

export function generateStaticParams() {
  return SEEDED_BRANCHES.map((branch) => ({
    slug: branch.slug,
  }));
}

export async function generateMetadata({
  params,
}: StoreDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const branch = SEEDED_BRANCHES.find((item) => item.slug === slug);

  if (!branch) {
    return { title: "Store Not Found" };
  }

  return {
    title: `${branch.name} (${branch.neighbourhood})`,
    description: `${branch.name} at ${branch.address}. Open ${branch.openingHours.weekdays}. Delivers within ${branch.deliveryRadiusKm} km.`,
    alternates: {
      canonical: `/stores/${branch.slug}`,
    },
    openGraph: {
      title: `${branch.name} | FreshMart`,
      description: branch.description,
      type: "website",
    },
  };
}

export default async function StoreDetailPage({ params }: StoreDetailPageProps) {
  const { slug } = await params;
  const branch = SEEDED_BRANCHES.find((item) => item.slug === slug);

  if (!branch) {
    notFound();
  }

  const { siteUrl } = getServerEnv();

  // JSON-LD structured data for SEO (schema.org GroceryStore)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "GroceryStore",
    name: branch.name,
    description: branch.description,
    url: `${siteUrl}/stores/${branch.slug}`,
    telephone: branch.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: branch.address,
      addressLocality: branch.city,
      addressRegion: branch.state,
      postalCode: branch.postalCode,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: branch.coordinates.lat,
      longitude: branch.coordinates.lng,
    },
    openingHours: `Mo-Fr ${branch.openingHours.opensAt}-${branch.openingHours.closesAt}`,
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <Link
          href="/stores"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-emerald-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all stores
        </Link>

        <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <p className="text-sm font-semibold text-emerald-600">
                {branch.neighbourhood}, {branch.city}
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                {branch.name}
              </h1>
              <p className="mt-3 max-w-2xl text-slate-600">{branch.description}</p>
            </div>

            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700 ring-1 ring-inset ring-emerald-200">
              {branch.status.replace("_", " ")}
            </span>
          </header>

          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <dt className="text-sm font-semibold text-slate-900">Address</dt>
                <dd className="mt-0.5 text-sm text-slate-600">{branch.address}</dd>
                <dd className="mt-1 text-xs text-slate-400">
                  Coords: {branch.coordinates.lat}, {branch.coordinates.lng}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <dt className="text-sm font-semibold text-slate-900">Phone</dt>
                <dd className="mt-0.5 text-sm text-slate-600">{branch.phone}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <dt className="text-sm font-semibold text-slate-900">Opening Hours</dt>
                <dd className="mt-0.5 text-sm text-slate-600">
                  Mon–Fri: {branch.openingHours.weekdays}
                </dd>
                <dd className="text-sm text-slate-600">
                  Sat–Sun: {branch.openingHours.weekends}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <dt className="text-sm font-semibold text-slate-900">Delivery Coverage</dt>
                <dd className="mt-0.5 text-sm text-slate-600">
                  Radius: <strong className="text-slate-900">{branch.deliveryRadiusKm} km</strong>
                </dd>
                <dd className="text-sm text-slate-600">
                  Standard fee: ₹{branch.standardDeliveryFeeInr} (Free above ₹
                  {branch.freeDeliveryAboveInr})
                </dd>
              </div>
            </div>
          </dl>

          <section className="mt-8 border-t border-slate-100 pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Store Features
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {branch.features.map((feature) => (
                <li
                  key={feature}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {feature}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 border-t border-slate-100 pt-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Location &amp; Delivery Radius Map
            </h2>
            <StoreMapDynamic
              branches={[branch]}
              highlightedBranchId={branch.id}
              heightClassName="h-[320px]"
              singleBranchZoom={13}
            />
          </section>
        </article>
      </main>

      <Footer />
    </div>
  );
}
