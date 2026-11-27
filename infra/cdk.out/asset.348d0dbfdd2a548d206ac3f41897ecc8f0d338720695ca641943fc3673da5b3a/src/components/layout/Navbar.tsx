"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sprout,
  MapPin,
  Store,
  Layers,
  QrCode,
  Sparkles,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard/farmer", label: "Farmer Hub", icon: LayoutDashboard },
  { href: "/map", label: "Spatial Map", icon: MapPin },
  { href: "/marketplace", label: "Marketplace", icon: Store },
  { href: "/dashboard/aggregator", label: "Aggregation", icon: Layers },
  { href: "/traceability/SSK-2026-SYA-084", label: "QR Passport", icon: QrCode },
  { href: "/assistant", label: "AI Agronomist", icon: Sparkles },
];

function NavbarContent() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-harvest shadow-sm">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-forest">
              SoyaSync
            </span>
            <span className="ml-1.5 rounded-md bg-sage px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-forest">
              Kenya
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href.startsWith("/traceability") &&
                pathname?.startsWith("/traceability"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-forest text-white shadow-xs"
                    : "text-charcoal/80 hover:bg-sage/60 hover:text-forest"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-agri/30 bg-sage/60 px-3 py-1 text-xs font-semibold text-forest sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-agri animate-pulse" />
            KEBS EAS 762 Live
          </span>
          <Link
            href="/dashboard/farmer"
            className="rounded-xl bg-forest px-4 py-2 text-sm font-semibold text-white transition hover:bg-forest-light"
          >
            Launch App
          </Link>
        </div>
      </div>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 h-16 border-b border-forest/10 bg-cream/85 backdrop-blur-md" />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}