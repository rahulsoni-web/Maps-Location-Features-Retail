import Link from "next/link";
import { MapPin } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <MapPin className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Fresh<span className="text-emerald-600">Mart</span>
          </span>
        </Link>

        <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/" className="transition-colors hover:text-emerald-600">
            Home
          </Link>
          <Link href="/stores" className="transition-colors hover:text-emerald-600">
            Stores
          </Link>
        </nav>
      </div>
    </header>
  );
}
