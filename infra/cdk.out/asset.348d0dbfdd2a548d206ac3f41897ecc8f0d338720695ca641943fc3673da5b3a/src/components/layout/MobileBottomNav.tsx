"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MapPin,
  Store,
  QrCode,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MOBILE_ITEMS = [
  { href: "/dashboard/farmer", label: "Farm", icon: LayoutDashboard },
  { href: "/map", label: "Map", icon: MapPin },
  { href: "/marketplace", label: "Market", icon: Store },
  { href: "/traceability/SSK-2026-SYA-084", label: "Batch QR", icon: QrCode },
  { href: "/assistant", label: "AI Coach", icon: Sparkles },
];

function MobileBottomNavContent() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-forest/10 bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {MOBILE_ITEMS.map((item) => {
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
                "flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition-colors",
                active
                  ? "bg-sage text-forest"
                  : "text-muted hover:text-forest"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function MobileBottomNav() {
  return (
    <Suspense fallback={null}>
      <MobileBottomNavContent />
    </Suspense>
  );
}