import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:px-6">
        <p>© 2026 FreshMart Neighbourhood Supermarkets · Ahmedabad</p>
        <div className="flex items-center gap-4">
          <Link href="/stores" className="hover:text-emerald-600">
            All Stores
          </Link>
          <Link href="/sitemap.xml" className="hover:text-emerald-600">
            Sitemap
          </Link>
        </div>
      </div>
    </footer>
  );
}
