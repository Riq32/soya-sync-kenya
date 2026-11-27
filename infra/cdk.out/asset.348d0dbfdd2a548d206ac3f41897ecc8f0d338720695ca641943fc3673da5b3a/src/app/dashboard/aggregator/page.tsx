"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  PackageCheck,
  QrCode,
  Scale,
  ShieldAlert,
  Truck,
  Warehouse,
} from "lucide-react";
import {
  AnimatedCounter,
  FadeUpReveal,
  MagneticButton,
  SpotlightCard,
} from "@/components/motion/primitives";
import { MARKETPLACE_LISTINGS } from "@/lib/mock-data";
import { cn, formatKes, formatNumber } from "@/lib/utils";

interface IntakeLot {
  id: string;
  farmerName: string;
  ward: string;
  cultivar: "SB19" | "Gazelle";
  bags90Kg: number;
  moisturePct: number;
  splitsPct: number;
  mrlCleared: boolean;
  status: "VERIFIED" | "NEEDS_DRYING" | "PENDING_QC";
}

const INITIAL_INTAKE_LOTS: IntakeLot[] = [
  {
    id: "LOT-SYA-101",
    farmerName: "Grace Achieng (Ugunja Cluster)",
    ward: "Ugunja",
    cultivar: "SB19",
    bags90Kg: 28,
    moisturePct: 11.4,
    splitsPct: 1.3,
    mrlCleared: true,
    status: "VERIFIED",
  },
  {
    id: "LOT-SYA-102",
    farmerName: "Peter Odhiambo (Alego Group)",
    ward: "Alego Usonga",
    cultivar: "SB19",
    bags90Kg: 22,
    moisturePct: 11.7,
    splitsPct: 1.8,
    mrlCleared: true,
    status: "VERIFIED",
  },
  {
    id: "LOT-BGM-103",
    farmerName: "David Wekesa (Webuye Coop)",
    ward: "Mihuu",
    cultivar: "Gazelle",
    bags90Kg: 34,
    moisturePct: 11.8,
    splitsPct: 1.5,
    mrlCleared: true,
    status: "PENDING_QC",
  },
  {
    id: "LOT-KKG-104",
    farmerName: "Samuel Wanjala (Mumias South)",
    ward: "Sabatia",
    cultivar: "SB19",
    bags90Kg: 16,
    moisturePct: 13.4,
    splitsPct: 2.1,
    mrlCleared: true,
    status: "NEEDS_DRYING",
  },
];

export default function AggregatorDashboardPage() {
  const [intakeLots, setIntakeLots] =
    useState<IntakeLot[]>(INITIAL_INTAKE_LOTS);
  const [dispatchedTrucks, setDispatchedTrucks] = useState<
    Record<string, boolean>
  >({});

  const stats = useMemo(() => {
    const totalBags = intakeLots.reduce((acc, l) => acc + l.bags90Kg, 0);
    const totalKg = totalBags * 90;
    const verifiedKg = intakeLots
      .filter((l) => l.status === "VERIFIED")
      .reduce((acc, l) => acc + l.bags90Kg * 90, 0);
    const avgMoisture =
      intakeLots.reduce((acc, l) => acc + l.moisturePct, 0) /
      intakeLots.length;
    const estPayoutKes = verifiedKg * 148;

    return { totalBags, totalKg, verifiedKg, avgMoisture, estPayoutKes };
  }, [intakeLots]);

  function handleApproveLot(id: string) {
    setIntakeLots((prev) =>
      prev.map((lot) =>
        lot.id === id
          ? {
              ...lot,
              moisturePct: Math.min(lot.moisturePct, 11.8),
              status: "VERIFIED",
            }
          : lot
      )
    );
  }

  return (
    <div className="page-shell">
      <section className="photo-panel relative mb-8 min-h-44 p-6 text-white sm:min-h-48 sm:p-8">
        <Image
          src="https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=1600&q=80"
          alt="Agricultural storage and grain handling"
          fill sizes="(max-width: 1280px) 100vw, 1280px" className="-z-20 object-cover object-center"
        />
        <div aria-hidden="true" className="photo-overlay absolute inset-0 -z-10" />
        <div className="relative max-w-xl">
          <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-harvest">Aggregation control room</span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Quality at every handoff.</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/80">Coordinate intake, food-grade verification and dispatch without losing the human story behind each lot.</p>
        </div>
      </section>
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-forest/10 pb-6 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-xs font-extrabold text-forest">
            <Layers className="h-3.5 w-3.5 text-agri" />
            <span>COOPERATIVE AGGREGATION & QC HUB</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
            Siaya–Bungoma Pooled Intake & Dispatch
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-charcoal/75">
            Consolidate smallholder lots into full 28–40 MT truckloads, enforce
            KS EAS 762 moisture (&le;12.0%) and split-kernel thresholds, and
            mint QR batch passports prior to factory dispatch.
          </p>
        </div>

        <Link href="/traceability/SSK-2026-SYA-084">
          <MagneticButton className="bg-forest px-5 py-3 text-xs font-extrabold text-white shadow-card hover:bg-forest-light sm:text-sm">
            <QrCode className="h-4 w-4 text-harvest" />
            <span>Open Active Batch Passport</span>
          </MagneticButton>
        </Link>
      </div>

      {/* 4 AGGREGATION KPI CARDS */}
      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <SpotlightCard>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Hub Intake Volume
            </span>
            <Warehouse className="h-4 w-4 text-agri" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest">
            <AnimatedCounter
              value={stats.totalKg / 1000}
              decimals={2}
              suffix=" MT"
            />
          </p>
          <p className="mt-1 text-xs text-charcoal/75">
            {stats.totalBags} hermetic 90kg bags weighed
          </p>
        </SpotlightCard>

        <SpotlightCard>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              KS EAS 762 Cleared Stock
            </span>
            <PackageCheck className="h-4 w-4 text-agri" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest">
            <AnimatedCounter
              value={stats.verifiedKg / 1000}
              decimals={2}
              suffix=" MT"
            />
          </p>
          <p className="mt-1 text-xs font-bold text-agri-dark">
            Ready for sealed processor dispatch
          </p>
        </SpotlightCard>

        <SpotlightCard>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Mean Lot Moisture
            </span>
            <Scale className="h-4 w-4 text-agri" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest">
            <AnimatedCounter
              value={stats.avgMoisture}
              decimals={1}
              suffix="%"
            />
          </p>
          <p className="mt-1 text-xs text-charcoal/75">
            KEBS human-food ceiling: &le;12.0%
          </p>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(229, 173, 69, 0.18)">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Verified Farmer Disbursement
            </span>
            <ClipboardCheck className="h-4 w-4 text-harvest-dark" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest">
            {formatKes(stats.estPayoutKes)}
          </p>
          <p className="mt-1 text-xs text-charcoal/75">
            Escrow-backed via M-Pesa / SACCO
          </p>
        </SpotlightCard>
      </div>

      {/* MAIN GRID: INTAKE QUALITY TABLE + OUTBOUND TRUCK DISPATCH */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* LEFT 7 COLS: INTAKE QUALITY CHECKS */}
        <div className="lg:col-span-7">
          <SpotlightCard className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest/10 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-forest">
                  Farmer Cluster Intake & Moisture Grading
                </h2>
                <p className="text-xs text-muted">
                  Approve pending lots or clear solar-dried stock into the
                  export/processor pool
                </p>
              </div>
              <span className="rounded-full bg-sage-light px-3 py-1 font-mono text-xs font-bold text-forest">
                {intakeLots.length} Active Deliveries
              </span>
            </div>

            <div className="mt-5 space-y-3.5">
              {intakeLots.map((lot) => {
                const kg = lot.bags90Kg * 90;
                return (
                  <div
                    key={lot.id}
                    className="rounded-2xl border border-forest/10 bg-cream p-4 transition hover:border-agri/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-extrabold text-forest">
                            {lot.id}
                          </span>
                          <span className="rounded bg-white px-2 py-0.5 text-[11px] font-bold text-forest">
                            {lot.cultivar}
                          </span>
                          <span className="text-xs text-muted">
                            • {lot.ward}
                          </span>
                        </div>
                        <h3 className="mt-1 text-sm font-extrabold text-forest">
                          {lot.farmerName}
                        </h3>
                      </div>

                      {lot.status === "VERIFIED" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1 text-xs font-extrabold text-forest">
                          <CheckCircle2 className="h-3.5 w-3.5 text-agri" />
                          KS EAS 762 Passed
                        </span>
                      ) : lot.status === "NEEDS_DRYING" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-harvest/30 px-3 py-1 text-xs font-extrabold text-forest">
                          <ShieldAlert className="h-3.5 w-3.5 text-harvest-dark" />
                          Solar Dry-Down (&gt;12%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-charcoal">
                          <AlertCircle className="h-3.5 w-3.5 text-agri" />
                          Awaiting Lab Sign-Off
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 pt-3 text-xs">
                      <div className="flex flex-wrap gap-4 font-mono">
                        <span>
                          Weight:{" "}
                          <strong className="text-forest">
                            {formatNumber(kg)} kg
                          </strong>{" "}
                          ({lot.bags90Kg} bags)
                        </span>
                        <span>
                          Moisture:{" "}
                          <strong
                            className={
                              lot.moisturePct <= 12.0
                                ? "text-agri-dark"
                                : "text-harvest-dark"
                            }
                          >
                            {lot.moisturePct}%
                          </strong>
                        </span>
                        <span>
                          Splits:{" "}
                          <strong className="text-forest">
                            {lot.splitsPct}%
                          </strong>
                        </span>
                      </div>

                      {lot.status !== "VERIFIED" && (
                        <button
                          type="button"
                          onClick={() => handleApproveLot(lot.id)}
                          className="cursor-pointer rounded-xl bg-forest px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-forest-light"
                        >
                          {lot.status === "NEEDS_DRYING"
                            ? "Log Re-Dried & Approve"
                            : "Verify & Add to Pool"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </SpotlightCard>
        </div>

        {/* RIGHT 5 COLS: OUTBOUND LOGISTICS & CONTRACT DISPATCH */}
        <div className="space-y-6 lg:col-span-5">
          <SpotlightCard className="p-6">
            <div className="flex items-center gap-2.5 border-b border-forest/10 pb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-harvest">
                <Truck className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-forest">
                  Outbound Processor Dispatch
                </h2>
                <p className="text-xs text-muted">
                  Schedule sealed 28 MT trucks to off-take plants
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {MARKETPLACE_LISTINGS.map((pool, idx) => {
                const fillPct = Math.round(
                  (pool.committedVolumeKg / pool.targetVolumeKg) * 100
                );
                const dispatched = !!dispatchedTrucks[pool.id];

                return (
                  <FadeUpReveal key={pool.id} delay={idx * 0.05}>
                    <div className="rounded-2xl border border-forest/10 bg-cream p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-forest">
                          {pool.countyHub}
                        </span>
                        <span className="font-mono font-extrabold text-agri-dark">
                          {fillPct}% Filled
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-extrabold text-forest">
                        {pool.buyerName}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted">
                        Target: {formatNumber(pool.targetVolumeKg / 1000)} MT{" "}
                        {pool.cultivar} • Pickup {pool.pickupDate}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        {dispatched ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-3 py-2 text-xs font-extrabold text-forest">
                            <CheckCircle2 className="h-4 w-4 text-agri" />
                            Waybill & QR Seal Dispatched
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setDispatchedTrucks((prev) => ({
                                ...prev,
                                [pool.id]: true,
                              }))
                            }
                            className={cn(
                              "cursor-pointer rounded-xl px-3.5 py-2 text-xs font-extrabold transition",
                              fillPct >= 85
                                ? "bg-forest text-white hover:bg-forest-light"
                                : "border border-forest/20 bg-white text-forest hover:bg-sage-light"
                            )}
                          >
                            Dispatch Sealed Truck
                          </button>
                        )}

                        <Link
                          href="/traceability/SSK-2026-SYA-084"
                          className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:text-agri"
                        >
                          <span>QR</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </FadeUpReveal>
                );
              })}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}
