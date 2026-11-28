"use client";

import { Suspense, useEffect, useState } from "react";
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
  Menu,
  X,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  matchPrefix: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard/farmer",
    matchPrefix: "/dashboard/farmer",
    label: "Farmer Hub",
    description: "Cooperative plots & harvest readiness",
    icon: LayoutDashboard,
  },
  {
    href: "/map",
    matchPrefix: "/map",
    label: "Spatial Map",
    description: "PostGIS hubs, threshers & processors",
    icon: MapPin,
  },
  {
    href: "/dashboard/aggregator",
    matchPrefix: "/dashboard/aggregator",
    label: "Aggregation",
    description: "Lot pooling & intake moisture grading",
    icon: Layers,
  },
  {
    href: "/marketplace",
    matchPrefix: "/marketplace",
    label: "Marketplace",
    description: "Verified KS EAS 762 bulk lots",
    icon: Store,
  },
  {
    href: "/traceability/SSK-2026-SYA-084",
    matchPrefix: "/traceability",
    label: "QR Passport",
    description: "Cryptographic batch chain of custody",
    icon: QrCode,
  },
  {
    href: "/assistant",
    matchPrefix: "/assistant",
    label: "AI Agronomist",
    description: "KEBS, KALRO & KEPHIS advisory",
    icon: Sparkles,
  },
];

function NavbarContent() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer automatically on route navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close on Escape key and lock background scroll while mobile menu is open
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    if (mobileOpen) {
      document.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActiveRoute = (item: NavItem): boolean => {
    if (!pathname) return false;
    return (
      pathname === item.href ||
      pathname === item.matchPrefix ||
      pathname.startsWith(`${item.matchPrefix}/`)
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-forest/10 bg-cream/90 backdrop-blur-md supports-[backdrop-filter]:bg-cream/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left Zone: S+HUB-Inspired Architectural Brand Lockup */}
        <Link
          href="/"
          aria-label="SoyaSync Kenya Home"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl py-1 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-harvest shadow-xs ring-1 ring-forest/20 transition-transform duration-200 group-hover:scale-[1.03]">
            <Sprout className="h-4.5 w-4.5" strokeWidth={2.1} />
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-harvest text-[9px] font-black leading-none text-forest ring-2 ring-cream"
            >
              +
            </span>
          </div>
          <div className="flex flex-col leading-none">
            <div className="flex items-center gap-1.5">
              <span className="text-[16px] font-extrabold tracking-[-0.025em] text-forest">
                SoyaSync
              </span>
              <span className="rounded-md border border-forest/10 bg-sage/80 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-forest">
                Kenya
              </span>
            </div>
            <span className="mt-0.5 hidden text-[10px] font-medium tracking-wide text-charcoal/60 sm:block">
              Grain Traceability Hub
            </span>
          </div>
        </Link>

        {/* Center Zone: Balanced Desktop Navigation Pill Rail */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex lg:items-center lg:rounded-full lg:border lg:border-forest/10 lg:bg-sage/40 lg:p-1"
        >
          <ul className="flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActiveRoute(item);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest",
                      active
                        ? "bg-forest text-white shadow-xs"
                        : "text-charcoal/80 hover:bg-white/80 hover:text-forest"
                    )}
                  >
                    <Icon
                      strokeWidth={active ? 2.15 : 1.85}
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 transition-colors duration-150",
                        active
                          ? "text-harvest"
                          : "text-forest/65 group-hover:text-forest"
                      )}
                    />
                    <span>{item.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 h-1.5 w-1.5 rounded-full bg-harvest"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right Zone: Live Compliance Badge, Primary CTA & Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2.5">
          <span
            title="East African Standard for Human-Food-Grade Soybeans"
            className="hidden items-center gap-1.5 rounded-full border border-agri/30 bg-sage/60 px-3 py-1.5 text-[11.5px] font-semibold tracking-tight text-forest xl:inline-flex"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-agri opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-agri" />
            </span>
            KEBS EAS 762 Live
          </span>

          <Link
            href="/dashboard/farmer"
            className="hidden items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-[13px] font-semibold tracking-[-0.01em] text-white shadow-xs transition-all duration-150 hover:bg-forest-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 sm:inline-flex"
          >
            <span>Launch App</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-harvest" strokeWidth={2.2} />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-panel"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-forest/15 bg-white/80 text-forest transition-colors hover:bg-sage/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={2} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-x-0 top-16 bottom-0 z-40 bg-charcoal/25 backdrop-blur-[2px] lg:hidden"
          />

          <div
            id="mobile-navigation-panel"
            className="relative z-50 border-b border-forest/10 bg-cream px-4 pt-3 pb-5 shadow-xl sm:px-6 lg:hidden"
          >
            <nav aria-label="Mobile Navigation">
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveRoute(item);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between rounded-xl border px-3.5 py-3 transition-all",
                          active
                            ? "border-forest bg-forest text-white shadow-xs"
                            : "border-forest/10 bg-white/85 text-charcoal hover:border-forest/25 hover:bg-sage/50"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                              active
                                ? "border-white/15 bg-white/10 text-harvest"
                                : "border-forest/10 bg-sage/50 text-forest"
                            )}
                          >
                            <Icon className="h-4 w-4" strokeWidth={2} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 text-sm font-bold tracking-[-0.01em]">
                              <span>{item.label}</span>
                              {active && (
                                <span className="rounded-full bg-harvest px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-forest">
                                  Active
                                </span>
                              )}
                            </div>
                            <p
                              className={cn(
                                "mt-0.5 text-xs",
                                active ? "text-white/80" : "text-charcoal/65"
                              )}
                            >
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <ArrowUpRight
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active ? "text-harvest" : "text-forest/50"
                          )}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Drawer Footer: Live Compliance Status + Mobile Primary Action */}
            <div className="mt-4 flex flex-col gap-2.5 border-t border-forest/10 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex items-center gap-2 rounded-full border border-agri/30 bg-sage/60 px-3 py-1.5 text-xs font-semibold text-forest">
                <span className="h-2 w-2 rounded-full bg-agri animate-pulse" />
                <span>KEBS EAS 762 Live • Western Kenya</span>
              </div>

              <Link
                href="/dashboard/farmer"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-light sm:hidden"
              >
                <span>Launch App</span>
                <ArrowUpRight className="h-4 w-4 text-harvest" />
              </Link>
            </div>
          </div>
        </>
      )}
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-50 h-16 border-b border-forest/10 bg-cream/90 backdrop-blur-md" />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}

export default Navbar;
