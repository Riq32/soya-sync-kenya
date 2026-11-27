"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  FileCheck2,
  Leaf,
  MapPin,
  QrCode,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import { BatchQrCard } from "@/components/traceability/BatchQrCard";
import { FadeUpReveal, SpotlightCard } from "@/components/motion/primitives";
import { SAMPLE_BATCH_PASSPORT, SAMPLE_FARMS } from "@/lib/mock-data";
import { formatNumber } from "@/lib/utils";

function BatchTraceabilityContent() {
  const params = useParams<{ batchId: string }>();
  const batchId = decodeURIComponent(
    params?.batchId || SAMPLE_BATCH_PASSPORT.batchId
  );

  const passport = {
    ...SAMPLE_BATCH_PASSPORT,
    batchId,
  };

  return (
    <div className="page-shell">
      {/* BACK NAVIGATION & HEADER */}
      <div className="border-b border-forest/10 pb-6">
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-forest"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Human-Food Marketplace</span>
        </Link>

        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sage px-3 py-1 text-xs font-extrabold text-forest">
              <QrCode className="h-3.5 w-3.5 text-agri" />
              <span>DIGITAL PRODUCT PASSPORT • FARM TO EXTRUDER</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
              {passport.poolName}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-charcoal/75">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4 text-agri" />
                {passport.countyOrigin}
              </span>
              <span>•</span>
              <span>
                Cultivar:{" "}
                <strong className="text-forest">{passport.cultivar}</strong>
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-agri/30 bg-sage-light px-4 py-2.5 text-xs font-bold text-forest">
            Target Application:{" "}
            <span className="text-agri-dark">{passport.targetProduct}</span>
          </div>
        </div>
      </div>

      {/* MAIN PASSPORT LAYOUT */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* LEFT 4 COLS: SCANNABLE QR CARD */}
        <div className="lg:col-span-4">
          <BatchQrCard
            batchId={passport.batchId}
            poolName={passport.poolName}
            foodGradeScore={passport.foodGradeScore}
            contractHash={passport.contractHash}
          />
        </div>

        {/* RIGHT 8 COLS: LAB SPECS, SUSTAINABILITY & CUSTODY TIMELINE */}
        <div className="space-y-8 lg:col-span-8">
          {/* 4 Laboratory & ESG Verification Tiles */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SpotlightCard className="p-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Lot Weight</span>
                <Scale className="h-4 w-4 text-agri" />
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold text-forest">
                {formatNumber(passport.totalVolumeKg)} kg
              </p>
              <p className="mt-1 text-[11px] text-muted">
                205 sealed 90kg bags
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Crude Protein</span>
                <Award className="h-4 w-4 text-agri" />
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold text-forest">
                {passport.proteinPct}%
              </p>
              <p className="mt-1 text-[11px] font-semibold text-agri-dark">
                Exceeds 38.0% TSP min
              </p>
            </SpotlightCard>

            <SpotlightCard className="p-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Grain Moisture</span>
                <ShieldCheck className="h-4 w-4 text-agri" />
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold text-agri-dark">
                {passport.moisturePct}%
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Aflatoxin-safe (&le;12.0%)
              </p>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(229, 173, 69, 0.18)"
              className="p-4"
            >
              <div className="flex items-center justify-between text-xs text-muted">
                <span>HESTIA Carbon</span>
                <Leaf className="h-4 w-4 text-harvest-dark" />
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold text-forest">
                -{passport.carbonSavedTco2e}t
              </p>
              <p className="mt-1 text-[11px] text-muted">
                CO₂e vs synthetic NPK
              </p>
            </SpotlightCard>
          </div>

          {/* 4-Stage Chain of Custody Timeline */}
          <SpotlightCard className="p-6">
            <div className="flex items-center justify-between border-b border-forest/10 pb-4">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-agri" />
                <h2 className="text-lg font-extrabold text-forest">
                  Verified Chain-of-Custody & MRL Audit Trail
                </h2>
              </div>
              <span className="rounded-full bg-sage px-3 py-1 text-xs font-extrabold text-forest">
                21-Day PHI Cleared
              </span>
            </div>

            <div className="mt-6 space-y-5">
              {passport.timeline.map((step, index) => (
                <FadeUpReveal key={step.stage} delay={index * 0.06}>
                  <div className="relative flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-extrabold text-harvest">
                        {index + 1}
                      </div>
                      {index < passport.timeline.length - 1 && (
                        <div className="mt-1 h-full w-0.5 bg-sage" />
                      )}
                    </div>

                    <div className="flex-1 rounded-2xl border border-forest/10 bg-cream p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-forest">
                          {step.stage}
                        </h3>
                        <span className="font-mono text-xs font-bold text-muted">
                          {step.date}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-charcoal/80">
                        {step.location}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-agri-dark">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {step.verifiedBy}
                      </p>
                    </div>
                  </div>
                </FadeUpReveal>
              ))}
            </div>
          </SpotlightCard>

          {/* Contributing Smallholder Farms */}
          <SpotlightCard className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-agri" />
                <h2 className="text-base font-extrabold text-forest">
                  Sample Contributing Smallholder Plots (
                  {passport.participatingFarmsCount} Total Farms)
                </h2>
              </div>
              <span className="text-xs font-semibold text-muted">
                100% Geofenced & Inoculated
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {SAMPLE_FARMS.map((farm) => (
                <div
                  key={farm.id}
                  className="rounded-xl border border-forest/10 bg-cream p-3.5 text-xs"
                >
                  <p className="font-extrabold text-forest">
                    {farm.farmerName}
                  </p>
                  <p className="text-muted">
                    {farm.ward}, {farm.county}
                  </p>
                  <div className="mt-2 flex items-center justify-between border-t border-forest/10 pt-2 font-mono text-[11px]">
                    <span>{farm.cultivar}</span>
                    <span className="font-bold text-agri-dark">
                      Score {farm.foodGradeScore}/100
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}

export default function BatchTraceabilityPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm font-bold text-forest sm:px-6 lg:px-8">
          Loading KS EAS 762 Batch Passport...
        </div>
      }
    >
      <BatchTraceabilityContent />
    </Suspense>
  );
}
