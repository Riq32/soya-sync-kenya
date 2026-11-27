"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  CloudRain,
  Droplets,
  Leaf,
  MapPin,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sprout,
  TrendingUp,
  Upload,
} from "lucide-react";
import {
  AnimatedCounter,
  FadeUpReveal,
  MagneticButton,
  SpotlightCard,
} from "@/components/motion/primitives";
import { MARKETPLACE_LISTINGS, SAMPLE_FARMS } from "@/lib/mock-data";
import { cn, formatKes, formatNumber } from "@/lib/utils";
import { FarmPlot } from "@/types/soyasync";

interface VisionScanResult {
  title: string;
  status: "OPTIMAL" | "ACTION_NEEDED" | "FOOD_GRADE_PASS";
  confidence: number;
  finding: string;
  recommendation: string;
  kebsImpact: string;
}

const VISION_PRESETS: Record<string, VisionScanResult> = {
  healthy: {
    title: "Healthy R5 Pod-Fill Canopy (SB19)",
    status: "OPTIMAL",
    confidence: 97.4,
    finding:
      "Deep chlorophyll density and active pink root nodules confirmed. Zero Asian Soybean Rust lesions detected.",
    recommendation:
      "Maintain weed-free rows and halt any foliar sprays now to protect your 21-day MRL pre-harvest window.",
    kebsImpact: "On track for KS EAS 762 Grade 1 (40.2% projected protein)",
  },
  rust: {
    title: "Early Phakopsora Leaf Rust Alert",
    status: "ACTION_NEEDED",
    confidence: 94.1,
    finding:
      "Tan-brown uredinia pustules spotted on lower trifoliate leaves under high Siaya morning humidity.",
    recommendation:
      "Apply KEPHIS-approved azoxystrobin bio-fungicide immediately (32 days to harvest — clears MRL window safely).",
    kebsImpact: "Prevents 18% pod shrinkage and preserves Grade 2 TSP spec",
  },
  grain: {
    title: "Harvested Lot Optical & Moisture Audit",
    status: "FOOD_GRADE_PASS",
    confidence: 98.2,
    finding:
      "Split/broken kernels at 1.4% (limit <3.0%), foreign matter 0.3%, calibrated moisture reading at 11.4%.",
    recommendation:
      "Seal immediately in hermetic PICS bags and deliver to Siaya Aggregation Hub for batch passport minting.",
    kebsImpact: "Clears KS EAS 762 Grade 1 • Qualifies for KES 148/kg premium",
  },
};

export default function FarmerDashboardPage() {
  const [selectedFarmId, setSelectedFarmId] = useState<string>(SAMPLE_FARMS[0].id);
  const activeFarm: FarmPlot = useMemo(
    () => SAMPLE_FARMS.find((f) => f.id === selectedFarmId) ?? SAMPLE_FARMS[0],
    [selectedFarmId]
  );

  // Interactive Yield & Profit Simulator state synced with selected farm
  const [acreage, setAcreage] = useState<number>(activeFarm.acreage);
  const [cultivar, setCultivar] = useState<"SB19" | "Gazelle" | "Nyala">(
    activeFarm.cultivar
  );
  const [rhizobium, setRhizobium] = useState<boolean>(activeFarm.rhizobiumUsed);
  const [soilPh, setSoilPh] = useState<number>(activeFarm.soilPh);

  // Vision scanner state
  const [selectedPreset, setSelectedPreset] = useState<string>("healthy");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Off-take commitment state
  const [poolCommitted, setPoolCommitted] = useState<boolean>(false);

  function handleSelectFarm(farm: FarmPlot) {
    setSelectedFarmId(farm.id);
    setAcreage(farm.acreage);
    setCultivar(farm.cultivar);
    setRhizobium(farm.rhizobiumUsed);
    setSoilPh(farm.soilPh);
    setPoolCommitted(false);
  }

  function triggerPresetScan(key: string, customName?: string) {
    setIsScanning(true);
    setUploadedFileName(customName ?? null);
    setTimeout(() => {
      setSelectedPreset(key);
      setIsScanning(false);
    }, 450);
  }

  // Simulated XGBoost agronomic yield model
  const simulation = useMemo(() => {
    const baseYieldPerAcre =
      cultivar === "SB19" ? 820 : cultivar === "Gazelle" ? 760 : 710;
    const inoculantMultiplier = rhizobium ? 1.24 : 1.0;
    const phPenalty = soilPh < 5.5 ? 0.86 : soilPh > 6.8 ? 0.92 : 1.02;

    const totalYieldKg = Math.round(
      acreage * baseYieldPerAcre * inoculantMultiplier * phPenalty
    );
    const bags90Kg = (totalYieldKg / 90).toFixed(1);
    const foodGradeRevenue = totalYieldKg * 148;
    const brokerRevenue = totalYieldKg * 76;
    const fertilizerSavings = rhizobium ? Math.round(acreage * 14500) : 0;
    const netGainVsBroker =
      foodGradeRevenue - brokerRevenue + fertilizerSavings;
    const carbonTco2e = Number((acreage * (rhizobium ? 0.58 : 0.31)).toFixed(2));

    return {
      totalYieldKg,
      bags90Kg,
      foodGradeRevenue,
      netGainVsBroker,
      fertilizerSavings,
      carbonTco2e,
    };
  }, [acreage, cultivar, rhizobium, soilPh]);

  const activeScan = VISION_PRESETS[selectedPreset];
  const matchedPool = MARKETPLACE_LISTINGS[0];

  return (
    <div className="page-shell">
      <section className="photo-panel relative mb-8 min-h-48 p-6 text-white sm:min-h-52 sm:p-8">
        <Image
          src="https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&w=1600&q=80"
          alt="Soybean plants growing in a field"
          fill sizes="(max-width: 1280px) 100vw, 1280px" className="-z-20 object-cover object-center"
        />
        <div aria-hidden="true" className="photo-overlay absolute inset-0 -z-10" />
        <div className="relative max-w-xl">
          <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-harvest">Field season overview</span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Every field decision, closer to your harvest.</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/80">Use crop signals, quality checks and a verified off-take price to plan the next move with confidence.</p>
        </div>
      </section>
      {/* TOP HEADER & FARM PLOT SWITCHER */}
      <div className="flex flex-col justify-between gap-4 border-b border-forest/10 pb-6 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-forest px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-harvest">
              Farmer Copilot
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
              <MapPin className="h-3.5 w-3.5 text-agri" />
              {activeFarm.ward}, {activeFarm.county} County
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
            {activeFarm.farmName}
          </h1>
          <p className="mt-1 text-sm text-charcoal/75">
            Grower: <strong className="text-forest">{activeFarm.farmerName}</strong>{" "}
            • Planted {activeFarm.plantingDate} • Expected Harvest{" "}
            <strong className="text-forest">
              {activeFarm.expectedHarvestDate}
            </strong>
          </p>
        </div>

        {/* Plot Selector Pills */}
        <div className="flex flex-wrap gap-2">
          {SAMPLE_FARMS.map((farm) => {
            const selected = farm.id === activeFarm.id;
            return (
              <button
                key={farm.id}
                type="button"
                onClick={() => handleSelectFarm(farm)}
                className={cn(
                  "cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-bold transition",
                  selected
                    ? "border-forest bg-forest text-white shadow-xs"
                    : "border-forest/15 bg-white text-forest hover:bg-sage-light"
                )}
              >
                <div>{farm.county} Plot</div>
                <div
                  className={cn(
                    "font-mono text-[11px] font-medium",
                    selected ? "text-harvest" : "text-muted"
                  )}
                >
                  {farm.cultivar} • {farm.acreage} ac
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 KPI SPOTLIGHT CARDS */}
      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <SpotlightCard>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              XGBoost Predicted Yield
            </span>
            <Sprout className="h-4 w-4 text-agri" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest">
            <AnimatedCounter value={simulation.totalYieldKg} suffix=" kg" />
          </p>
          <p className="mt-1.5 text-xs font-medium text-charcoal/75">
            Approx. <strong>{simulation.bags90Kg}</strong> standard 90kg bags
          </p>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(229, 173, 69, 0.18)">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Human-Food Gross Value
            </span>
            <TrendingUp className="h-4 w-4 text-harvest-dark" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest">
            {formatKes(simulation.foodGradeRevenue)}
          </p>
          <p className="mt-1.5 text-xs font-bold text-agri-dark">
            +{formatKes(simulation.netGainVsBroker)} vs. raw feed broker
          </p>
        </SpotlightCard>

        <SpotlightCard>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              KS EAS 762 Quality Index
            </span>
            <Award className="h-4 w-4 text-agri" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest">
            <AnimatedCounter value={activeFarm.foodGradeScore} suffix="/100" />
          </p>
          <p className="mt-1.5 text-xs font-medium text-charcoal/75">
            Best Fit: <strong className="text-forest">{activeFarm.bestProduct}</strong>
          </p>
        </SpotlightCard>

        <SpotlightCard>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Carbon & Input Savings
            </span>
            <Leaf className="h-4 w-4 text-agri" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest">
            <AnimatedCounter
              value={simulation.carbonTco2e}
              decimals={2}
              suffix=" tCO₂e"
            />
          </p>
          <p className="mt-1.5 text-xs font-medium text-charcoal/75">
            CAN Fertilizer Saved:{" "}
            <strong className="text-agri-dark">
              {formatKes(simulation.fertilizerSavings)}
            </strong>
          </p>
        </SpotlightCard>
      </div>

      {/* MAIN TWO-COLUMN WORKSPACE */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* LEFT 7 COLS: YIELD SIMULATOR + AI CROP VISION SCANNER */}
        <div className="space-y-8 lg:col-span-7">
          {/* Interactive Agronomic Yield & Inoculant Simulator */}
          <SpotlightCard className="p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-forest/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage text-forest">
                  <Sliders className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-forest">
                    AI Harvest & Input ROI Simulator
                  </h2>
                  <p className="text-xs text-muted">
                    Adjust plot parameters to model yield and Biofix nitrogen
                    savings
                  </p>
                </div>
              </div>
              <span className="hidden rounded-full bg-sage-light px-3 py-1 font-mono text-xs font-bold text-forest sm:inline-block">
                XGBoost v2.4
              </span>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {/* Acreage Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-charcoal/80">Planted Acreage</span>
                  <span className="font-mono text-forest">
                    {acreage.toFixed(1)} Acres
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={acreage}
                  onChange={(e) => setAcreage(parseFloat(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-sage accent-forest"
                />
                <div className="mt-1 flex justify-between text-[11px] text-muted">
                  <span>0.5 ac</span>
                  <span>5.0 ac</span>
                  <span>10.0 ac</span>
                </div>
              </div>

              {/* Soil pH Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-charcoal/80">Topsoil pH (Western Kenya)</span>
                  <span className="font-mono text-forest">pH {soilPh.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={5.0}
                  max={7.2}
                  step={0.1}
                  value={soilPh}
                  onChange={(e) => setSoilPh(parseFloat(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-sage accent-agri"
                />
                <div className="mt-1 flex justify-between text-[11px] text-muted">
                  <span>5.0 (Acidic)</span>
                  <span>6.2 (Ideal)</span>
                  <span>7.2</span>
                </div>
              </div>

              {/* KALRO Cultivar Selector */}
              <div>
                <label className="block text-xs font-bold text-charcoal/80">
                  Certified Seed Cultivar
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(["SB19", "Gazelle", "Nyala"] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCultivar(item)}
                      className={cn(
                        "cursor-pointer rounded-xl border py-2 text-xs font-extrabold transition",
                        cultivar === item
                          ? "border-forest bg-forest text-white"
                          : "border-forest/15 bg-cream text-forest hover:bg-sage-light"
                      )}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Biofix Inoculant Toggle */}
              <div>
                <label className="block text-xs font-bold text-charcoal/80">
                  Biofix Rhizobium Inoculant
                </label>
                <button
                  type="button"
                  onClick={() => setRhizobium(!rhizobium)}
                  className={cn(
                    "mt-2 flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-bold transition",
                    rhizobium
                      ? "border-agri bg-sage text-forest"
                      : "border-forest/15 bg-cream text-muted"
                  )}
                >
                  <span>
                    {rhizobium ? "Applied (+24% Yield)" : "Not Applied"}
                  </span>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase",
                      rhizobium
                        ? "bg-forest text-harvest"
                        : "bg-muted/20 text-charcoal"
                    )}
                  >
                    {rhizobium ? "ON" : "OFF"}
                  </span>
                </button>
              </div>
            </div>
          </SpotlightCard>

          {/* AI Crop & Grain Quality Vision Diagnostic */}
          <SpotlightCard className="p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-harvest">
                  <Camera className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-forest">
                    AI Crop & Bean Quality Scanner
                  </h2>
                  <p className="text-xs text-muted">
                    Diagnose leaf rust or grade harvested soybean moisture &
                    splits
                  </p>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-forest/20 bg-cream px-3 py-2 text-xs font-bold text-forest transition hover:bg-sage-light">
                <Upload className="h-3.5 w-3.5 text-agri" />
                <span>Upload Leaf/Grain Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) triggerPresetScan("grain", file.name);
                  }}
                />
              </label>
            </div>

            {/* Quick Field Sample Presets */}
            <div className="mt-4">
              <p className="text-xs font-bold text-muted">
                Or test a Western Kenya field capture:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {[
                  { id: "healthy", label: "Healthy SB19 Canopy" },
                  { id: "rust", label: "Early Leaf Rust Spot" },
                  { id: "grain", label: "Harvested Lot Moisture Check" },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => triggerPresetScan(preset.id)}
                    className={cn(
                      "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition",
                      selectedPreset === preset.id && !uploadedFileName
                        ? "border-agri bg-sage text-forest"
                        : "border-forest/10 bg-cream text-charcoal/80 hover:bg-sage-light"
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Diagnostic Output Card */}
            <div className="mt-5 rounded-2xl border border-forest/10 bg-cream p-5">
              {isScanning ? (
                <div className="flex items-center gap-3 py-6 text-sm font-bold text-forest">
                  <Sparkles className="h-5 w-5 animate-spin text-agri" />
                  <span>
                    Analyzing canopy chlorophyll, rust pustules & KEBS split
                    ratios...
                  </span>
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {activeScan.status === "ACTION_NEEDED" ? (
                        <AlertTriangle className="h-5 w-5 text-harvest-dark" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-agri" />
                      )}
                      <h3 className="text-base font-extrabold text-forest">
                        {uploadedFileName
                          ? `Scan: ${uploadedFileName}`
                          : activeScan.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-forest shadow-2xs">
                      {activeScan.confidence}% Match
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-charcoal/85">
                    {activeScan.finding}
                  </p>

                  <div className="mt-3 rounded-xl bg-white p-3.5 text-xs">
                    <p className="font-bold text-forest">
                      Recommended Action:
                    </p>
                    <p className="mt-1 text-charcoal/80">
                      {activeScan.recommendation}
                    </p>
                    <p className="mt-2 font-mono font-bold text-agri-dark">
                      {activeScan.kebsImpact}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </SpotlightCard>
        </div>

        {/* RIGHT 5 COLS: MICRO-CLIMATE ALERTS + OFF-TAKE CONTRACT LOCK */}
        <div className="space-y-8 lg:col-span-5">
          {/* Weather & Agronomic Window Card */}
          <SpotlightCard className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CloudRain className="h-5 w-5 text-agri" />
                <h2 className="text-base font-extrabold text-forest">
                  {activeFarm.county} Micro-Climate & MRL Window
                </h2>
              </div>
              <span className="rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-bold text-forest">
                Pod-Fill Stage
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-cream p-3">
                <p className="text-[11px] font-semibold text-muted">Rainfall</p>
                <p className="mt-1 font-mono text-sm font-extrabold text-forest">
                  18 mm
                </p>
                <p className="text-[10px] text-agri-dark">Optimal</p>
              </div>
              <div className="rounded-xl bg-cream p-3">
                <p className="text-[11px] font-semibold text-muted">
                  Grain Moisture
                </p>
                <p className="mt-1 font-mono text-sm font-extrabold text-forest">
                  {activeFarm.moisturePct}%
                </p>
                <p className="text-[10px] text-agri-dark">&lt;12% KEBS Pass</p>
              </div>
              <div className="rounded-xl bg-cream p-3">
                <p className="text-[11px] font-semibold text-muted">
                  Spray Lockout
                </p>
                <p className="mt-1 font-mono text-sm font-extrabold text-forest">
                  Cleared
                </p>
                <p className="text-[10px] text-agri-dark">21d PHI Safe</p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-agri/25 bg-sage-light/70 p-3.5 text-xs text-forest">
              <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-agri" />
              <p>
                <strong>Dry-Down Window Forecast:</strong> Low afternoon
                humidity predicted next week across {activeFarm.ward}—ideal for
                harvesting and threshing below 12.0% moisture.
              </p>
            </div>
          </SpotlightCard>

          {/* Off-Take Contract Pool Card */}
          <SpotlightCard
            spotlightColor="rgba(229, 173, 69, 0.18)"
            className="border-forest/15 bg-forest text-white p-6"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-harvest">
                Guaranteed Buyer Pool
              </span>
              <ShieldCheck className="h-5 w-5 text-harvest" />
            </div>

            <h2 className="mt-4 text-xl font-extrabold">
              {matchedPool.poolName}
            </h2>
            <p className="mt-1 text-xs text-sage">
              Buyer: {matchedPool.buyerName}
            </p>

            <div className="mt-5 rounded-2xl bg-white/10 p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-sage">Locked Off-Take Price</span>
                <span className="font-mono text-2xl font-extrabold text-harvest">
                  KES {matchedPool.offeredPriceKesKg}/kg
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-sage">
                <span>Your Simulated Delivery</span>
                <span className="font-mono font-bold text-white">
                  {formatNumber(simulation.totalYieldKg)} kg (
                  {formatKes(simulation.foodGradeRevenue)})
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-sage">
                <span>Hub Pickup Date</span>
                <span className="font-mono font-bold text-white">
                  {matchedPool.pickupDate}
                </span>
              </div>
            </div>

            <div className="mt-5">
              {poolCommitted ? (
                <div className="rounded-xl bg-agri px-4 py-3 text-center text-xs font-extrabold text-white">
                  <div className="flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {formatNumber(simulation.totalYieldKg)} kg Locked into
                      Contract Pool!
                    </span>
                  </div>
                  <Link
                    href="/traceability/SSK-2026-SYA-084"
                    className="mt-1.5 inline-flex items-center gap-1 underline"
                  >
                    <span>View Generated Batch QR Passport</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ) : (
                <MagneticButton
                  onClick={() => setPoolCommitted(true)}
                  className="w-full bg-harvest py-3.5 text-sm font-extrabold text-forest hover:bg-harvest/90"
                >
                  <span>Commit Harvest to Off-Take Pool</span>
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              )}
            </div>
          </SpotlightCard>

          {/* Quick Link to AI Agronomist */}
          <FadeUpReveal>
            <Link
              href="/assistant"
              className="flex items-center justify-between rounded-2xl border border-forest/15 bg-white p-4 shadow-card transition hover:border-agri"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage text-forest">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-forest">
                    Ask SoyaSync AI Agronomist
                  </p>
                  <p className="text-xs text-muted">
                    Grounded in KALRO & KEBS EAS 762 guidelines
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-forest" />
            </Link>
          </FadeUpReveal>
        </div>
      </div>
    </div>
  );
}
