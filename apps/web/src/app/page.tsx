"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Leaf,
  Layers,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Sprout,
  Store,
  TrendingUp,
} from "lucide-react";
import {
  AnimatedCounter,
  FadeUpReveal,
  MagneticButton,
  SpotlightCard,
} from "@/components/motion/primitives";
import { HERO_IMPACT_STATS, SAMPLE_BATCH_PASSPORT } from "@/lib/mock-data";

const PLATFORM_MODULES = [
  {
    title: "AI Yield & Crop Vision Hub",
    description:
      "XGBoost yield forecasting paired with instant leaf disease diagnostics and moisture-to-food-grade scoring.",
    href: "/dashboard/farmer",
    badge: "Farmer Copilot",
    icon: Sprout,
    accent: "bg-forest text-harvest",
  },
  {
    title: "Western Kenya Spatial Map",
    description:
      "Locate KEPHIS-certified SB19 seed dealers, shared mobile threshers, hermetic silos, and active farmer clusters.",
    href: "/map",
    badge: "PostGIS Geospatial",
    icon: MapPin,
    accent: "bg-agri text-white",
  },
  {
    title: "Human-Food Off-Take Exchange",
    description:
      "Lock harvests directly into Nairobi, Kisumu, and Eldoret soy milk, TSP meat-alternative, and UNIMIX flour contracts.",
    href: "/marketplace",
    badge: "KS EAS 762 Graded",
    icon: Store,
    accent: "bg-harvest text-forest",
  },
  {
    title: "QR Batch Traceability & Carbon",
    description:
      "Farm-to-factory digital passports verifying 21-day pesticide-free intervals, protein content, and HESTIA carbon credits.",
    href: "/traceability/SSK-2026-SYA-084",
    badge: "Verified Provenance",
    icon: QrCode,
    accent: "bg-forest-light text-sage",
  },
];

export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="hero-story relative isolate overflow-hidden border-b border-forest/10 py-12 sm:py-20 lg:py-24">
        <Image
          src="https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=2200&q=82"
          alt="Farmer tending a green crop field"
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover object-center"
        />
        <div aria-hidden="true" className="photo-overlay absolute inset-0 -z-10" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Column: Value Proposition */}
            <div className="lg:col-span-7">
              <FadeUpReveal>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-white backdrop-blur-sm">
                  <ShieldCheck className="h-4 w-4 text-agri" />
                  <span>KS EAS 762 HUMAN-FOOD VALUE CHAIN • KENYA</span>
                </div>
              </FadeUpReveal>

              <FadeUpReveal delay={0.08}>
                <h1 className="mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]">
                  Turn Smallholder Soya Into{" "}
                  <span className="text-harvest">High-Margin</span> Human Food.
                </h1>
              </FadeUpReveal>

              <FadeUpReveal delay={0.16}>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
                  SoyaSync Kenya equips smallholder farmers across Siaya,
                  Bungoma, and Kakamega with AI agronomy, spatial cluster
                  aggregation, and verified QR batch passports—unlocking direct
                  off-take contracts with Kenyan soy milk and plant-protein
                  processors.
                </p>
              </FadeUpReveal>

              <FadeUpReveal delay={0.24}>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link href="/dashboard/farmer">
                    <MagneticButton className="bg-forest px-6 py-3.5 text-sm font-bold text-white shadow-elevated hover:bg-forest-light sm:text-base">
                      <span>Launch Farmer Dashboard</span>
                      <ArrowRight className="h-4 w-4 text-harvest" />
                    </MagneticButton>
                  </Link>

                  <Link
                    href="/marketplace"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-base"
                  >
                    <Store className="h-4 w-4 text-agri" />
                    <span>Explore Food-Grade Pools</span>
                  </Link>
                </div>
              </FadeUpReveal>

              <FadeUpReveal delay={0.3}>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-white/80 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-agri" />
                    KALRO SB19 & Gazelle Cultivars
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-agri" />
                    Biofix Rhizobium N-Fixation
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-agri" />
                    SACCO Input Credit Ready
                  </span>
                </div>
              </FadeUpReveal>
            </div>

            {/* Right Column: Live Batch Passport & Price Arbitrage Preview */}
            <div className="lg:col-span-5">
              <FadeUpReveal delay={0.18}>
                <SpotlightCard
                  spotlightColor="rgba(229, 173, 69, 0.16)"
                  className="border-white/30 bg-white/95 p-6 sm:p-7"
                >
                  <div className="flex items-center justify-between border-b border-forest/10 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted">
                        Live Traceable Lot
                      </p>
                      <p className="mt-0.5 font-mono text-base font-bold text-forest">
                        {SAMPLE_BATCH_PASSPORT.batchId}
                      </p>
                    </div>
                    <span className="rounded-full bg-sage px-3 py-1 text-xs font-extrabold text-forest">
                      Score {SAMPLE_BATCH_PASSPORT.foodGradeScore}/100
                    </span>
                  </div>

                  {/* Price Uplift Comparison Bar */}
                  <div className="mt-5 rounded-xl bg-cream p-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-muted">
                      <span>Farm-Gate Off-Take Arbitrage</span>
                      <span className="font-bold text-agri">+94.7% Uplift</span>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      <div>
                        <div className="flex justify-between text-xs font-bold text-forest">
                          <span>SoyaSync Human-Food Pool (TSP)</span>
                          <span className="font-mono">KES 148 / kg</span>
                        </div>
                        <div className="mt-1 h-2.5 w-full rounded-full bg-sage">
                          <div className="h-2.5 w-full rounded-full bg-agri" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs font-medium text-muted">
                          <span>Raw Animal-Feed Middleman</span>
                          <span className="font-mono">KES 76 / kg</span>
                        </div>
                        <div className="mt-1 h-2 w-full rounded-full bg-sage/60">
                          <div className="h-2 w-[51%] rounded-full bg-muted/60" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Laboratory & Sustainability Metrics */}
                  <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl border border-forest/10 bg-sage-light/60 p-3">
                      <p className="text-[11px] font-semibold text-muted">
                        Crude Protein
                      </p>
                      <p className="mt-1 font-mono text-lg font-extrabold text-forest">
                        {SAMPLE_BATCH_PASSPORT.proteinPct}%
                      </p>
                    </div>
                    <div className="rounded-xl border border-forest/10 bg-sage-light/60 p-3">
                      <p className="text-[11px] font-semibold text-muted">
                        Moisture
                      </p>
                      <p className="mt-1 font-mono text-lg font-extrabold text-agri-dark">
                        {SAMPLE_BATCH_PASSPORT.moisturePct}%
                      </p>
                    </div>
                    <div className="rounded-xl border border-forest/10 bg-sage-light/60 p-3">
                      <p className="text-[11px] font-semibold text-muted">
                        Carbon Saved
                      </p>
                      <p className="mt-1 font-mono text-lg font-extrabold text-forest">
                        {SAMPLE_BATCH_PASSPORT.carbonSavedTco2e}t
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-forest/10 pt-4 text-xs">
                    <span className="font-medium text-muted">
                      Origin: 24 Farms • Ugunja, Siaya
                    </span>
                    <Link
                      href={`/traceability/${SAMPLE_BATCH_PASSPORT.batchId}`}
                      className="inline-flex items-center gap-1 font-bold text-forest hover:text-agri"
                    >
                      <span>Inspect QR Passport</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </SpotlightCard>
              </FadeUpReveal>
            </div>
          </div>
        </div>
      </section>

      {/* IMPACT METRICS STRIP */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HERO_IMPACT_STATS.map((stat, idx) => (
            <FadeUpReveal key={stat.label} delay={idx * 0.06}>
              <SpotlightCard className="h-full">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold text-forest">
                  <AnimatedCounter
                    value={stat.value}
                    decimals={stat.decimals ?? 0}
                    prefix={stat.prefix ?? ""}
                    suffix={stat.suffix ?? ""}
                  />
                </p>
                <p className="mt-2 text-xs leading-relaxed text-charcoal/75">
                  {stat.detail}
                </p>
              </SpotlightCard>
            </FadeUpReveal>
          ))}
        </div>
      </section>

      {/* INTEGRATED PLATFORM CAPABILITIES */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-agri-dark">
              End-to-End Value Chain Infrastructure
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
              From Inoculated Seed to Factory Silo
            </h2>
          </div>
          <Link
            href="/assistant"
            className="inline-flex items-center gap-2 text-sm font-bold text-forest hover:text-agri"
          >
            <Sparkles className="h-4 w-4 text-harvest-dark" />
            <span>Ask the KALRO AI Agronomist</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {PLATFORM_MODULES.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <FadeUpReveal key={mod.title} delay={idx * 0.07}>
                <Link href={mod.href} className="block h-full">
                  <SpotlightCard className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl ${mod.accent}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-full bg-sage-light px-3 py-1 text-xs font-bold text-forest">
                          {mod.badge}
                        </span>
                      </div>
                      <h3 className="mt-5 text-xl font-bold text-forest">
                        {mod.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
                        {mod.description}
                      </p>
                    </div>
                    <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-agri-dark group-hover:text-forest">
                      <span>Open Module</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </SpotlightCard>
                </Link>
              </FadeUpReveal>
            );
          })}
        </div>
      </section>

      {/* CLIMATE-SMART ECONOMICS BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="photo-panel relative bg-forest p-8 text-white sm:p-12">
          <Image
            src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1800&q=80"
            alt="Healthy crop rows on a farm"
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="-z-20 object-cover object-center"
          />
          <div aria-hidden="true" className="photo-overlay absolute inset-0 -z-10" />
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-harvest">
                <Leaf className="h-3.5 w-3.5" />
                <span>CLIMATE-SMART REGENERATIVE ROTATION</span>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Replace Imported Synthetic Nitrogen with Biological Fixation
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-sage sm:text-base">
                Coating certified KALRO SB19 seeds with Biofix{" "}
                <em>Bradyrhizobium</em> inoculant fixes up to 90 kg N/ha into
                depleted Western Kenya soils—cutting fertilizer bills by 64%
                while boosting subsequent maize rotation yields.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <Link href="/dashboard/farmer" className="w-full sm:w-auto">
                <MagneticButton className="w-full bg-harvest px-6 py-3.5 text-sm font-extrabold text-forest hover:bg-harvest/90 sm:w-auto">
                  <TrendingUp className="h-4 w-4" />
                  <span>Simulate Your Plot Profit</span>
                </MagneticButton>
              </Link>
              <Link
                href="/dashboard/aggregator"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-sage hover:text-white"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>View Cooperative Aggregation Hub</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
