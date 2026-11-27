"use client";

import { useEffect, useMemo, useState } from "react";
import { AgriResource, fetchNearbyResources } from "@/lib/api";

interface CountyPreset {
  id: string;
  name: string;
  county: string;
  lat: number;
  lng: number;
}

const COUNTY_CENTERS: CountyPreset[] = [
  { id: "bgm", name: "Bungoma (Webuye)", county: "Bungoma", lat: 0.6069, lng: 34.7712 },
  { id: "kkm", name: "Kakamega (Mumias)", county: "Kakamega", lat: 0.3347, lng: 34.4879 },
  { id: "bsa", name: "Busia (Nambale)", county: "Busia", lat: 0.4561, lng: 34.2536 },
  { id: "sya", name: "Siaya (Ugunja)", county: "Siaya", lat: 0.1782, lng: 34.2944 },
];

const CATEGORY_META: Record<
  string,
  { label: string; short: string; badgeClass: string; pinColor: string }
> = {
  hermetic_hub: {
    label: "Hermetic Drying Hub",
    short: "DRY",
    badgeClass: "bg-emerald-100 text-emerald-900",
    pinColor: "#123D2B",
  },
  agro_dealer: {
    label: "Certified Agro-Dealer",
    short: "INP",
    badgeClass: "bg-amber-100 text-amber-900",
    pinColor: "#B45309",
  },
  thresher: {
    label: "Mobile Thresher",
    short: "THR",
    badgeClass: "bg-sky-100 text-sky-900",
    pinColor: "#0369A1",
  },
  processor: {
    label: "Food-Grade Processor",
    short: "EXT",
    badgeClass: "bg-purple-100 text-purple-900",
    pinColor: "#6D28D9",
  },
};

// Western Kenya WGS84 bounding box for interactive SVG map projection
const BOUNDS = {
  minLng: 33.92,
  maxLng: 35.02,
  minLat: -0.08,
  maxLat: 0.84,
  width: 720,
  height: 460,
};

function projectToSvg(lat: number, lng: number) {
  const x =
    ((lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * BOUNDS.width;
  const y =
    BOUNDS.height -
    ((lat - BOUNDS.minLat) / (BOUNDS.maxLat - BOUNDS.minLat)) * BOUNDS.height;
  return { x, y };
}

export default function ResourceMapPage() {
  const [center, setCenter] = useState<CountyPreset>(COUNTY_CENTERS[1]);
  const [radiusKm, setRadiusKm] = useState<number>(60);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [resources, setResources] = useState<AgriResource[]>([]);
  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchNearbyResources(center.lat, center.lng, radiusKm).then((rows) => {
      if (!active) return;
      setResources(rows);
      setSelectedHubId((prev) =>
        rows.some((r) => r.id === prev) ? prev : (rows[0]?.id ?? null)
      );
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [center, radiusKm]);

  const filteredResources = useMemo(() => {
    if (categoryFilter === "all") return resources;
    return resources.filter((r) => r.category === categoryFilter);
  }, [resources, categoryFilter]);

  const selectedHub = useMemo(
    () =>
      filteredResources.find((r) => r.id === selectedHubId) ??
      filteredResources[0] ??
      null,
    [filteredResources, selectedHubId]
  );

  // Equator approximation: 1 degree latitude/longitude ≈ 111.32 km
  const centerPoint = projectToSvg(center.lat, center.lng);
  const pixelsPerKm =
    BOUNDS.width / ((BOUNDS.maxLng - BOUNDS.minLng) * 111.32);
  const radiusPx = radiusKm * pixelsPerKm;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
            POSTGIS SPATIAL INDEX • SRID 4326
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Western Kenya Aggregation &amp; Input Corridor
          </h1>
          <p className="text-sm text-slate-600">
            Live geodesic radius search across Bungoma, Kakamega, Busia, and Siaya hubs.
          </p>
        </div>
        <div className="text-right text-xs text-slate-500">
          <p className="font-mono">
            Anchor: {center.lat.toFixed(4)}°N, {center.lng.toFixed(4)}°E
          </p>
          <p>
            {loading
              ? "Querying PostGIS..."
              : `${filteredResources.length} verified hub(s) within ${radiusKm} km`}
          </p>
        </div>
      </header>

      {/* County Origin & Radius Controls */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {COUNTY_CENTERS.map((county) => (
            <button
              key={county.id}
              type="button"
              onClick={() => setCenter(county)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                center.id === county.id
                  ? "bg-emerald-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-800 hover:bg-slate-200"
              }`}
            >
              {county.name}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
          <span>Search Radius: {radiusKm} km</span>
          <input
            type="range"
            min={15}
            max={120}
            step={5}
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="accent-emerald-900"
          />
        </label>
      </section>

      {/* Category Filter Chips */}
      <section className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategoryFilter("all")}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
            categoryFilter === "all"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          All Infrastructure ({resources.length})
        </button>
        {Object.entries(CATEGORY_META).map(([key, meta]) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategoryFilter(key)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              categoryFilter === key
                ? "bg-emerald-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {meta.label}
          </button>
        ))}
      </section>

      {/* Interactive Geospatial Viewport + Selected Hub Inspector */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F7F4] shadow-sm lg:col-span-2">
          <svg
            viewBox={`0 0 ${BOUNDS.width} ${BOUNDS.height}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label="Interactive Western Kenya Geospatial Map"
          >
            {/* Coordinate Grid Lines */}
            {[0.1, 0.3, 0.5, 0.7].map((latTick) => {
              const { y } = projectToSvg(latTick, BOUNDS.minLng);
              return (
                <g key={`lat-${latTick}`}>
                  <line
                    x1={0}
                    y1={y}
                    x2={BOUNDS.width}
                    y2={y}
                    stroke="#CBD5E1"
                    strokeDasharray="4 4"
                    strokeWidth={1}
                  />
                  <text x={10} y={y - 4} fontSize={10} fill="#64748B">
                    {latTick.toFixed(1)}°N
                  </text>
                </g>
              );
            })}
            {[34.1, 34.4, 34.7, 34.9].map((lngTick) => {
              const { x } = projectToSvg(BOUNDS.minLat, lngTick);
              return (
                <g key={`lng-${lngTick}`}>
                  <line
                    x1={x}
                    y1={0}
                    x2={x}
                    y2={BOUNDS.height}
                    stroke="#CBD5E1"
                    strokeDasharray="4 4"
                    strokeWidth={1}
                  />
                  <text x={x + 4} y={BOUNDS.height - 8} fontSize={10} fill="#64748B">
                    {lngTick.toFixed(1)}°E
                  </text>
                </g>
              );
            })}

            {/* Lake Victoria Shoreline Approximation (Southwest Corner) */}
            <path
              d="M 0 280 Q 130 295 190 365 T 275 460 L 0 460 Z"
              fill="#DBEAFE"
              stroke="#93C5FD"
              strokeWidth={1.5}
            />
            <text
              x={28}
              y={415}
              fontSize={12}
              fontWeight="600"
              fill="#1D4ED8"
              opacity={0.75}
            >
              Lake Victoria (Winam Gulf)
            </text>

            {/* County Geographic Labels */}
            <text x={520} y={95} fontSize={13} fontWeight="700" fill="#475569" opacity={0.45}>
              BUNGOMA
            </text>
            <text x={365} y={225} fontSize={13} fontWeight="700" fill="#475569" opacity={0.45}>
              KAKAMEGA
            </text>
            <text x={165} y={180} fontSize={13} fontWeight="700" fill="#475569" opacity={0.45}>
              BUSIA
            </text>
            <text x={210} y={325} fontSize={13} fontWeight="700" fill="#475569" opacity={0.45}>
              SIAYA
            </text>

            {/* Active PostGIS ST_DWithin Search Radius Ring */}
            <circle
              cx={centerPoint.x}
              cy={centerPoint.y}
              r={radiusPx}
              fill="#10B981"
              fillOpacity={0.1}
              stroke="#059669"
              strokeWidth={1.75}
              strokeDasharray="6 4"
            />
            <circle
              cx={centerPoint.x}
              cy={centerPoint.y}
              r={4}
              fill="#059669"
            />

            {/* Interactive Hub Pins */}
            {filteredResources.map((hub) => {
              const lat = Number(hub.lat);
              const lng = Number(hub.lng);
              const pos = projectToSvg(lat, lng);
              const isSelected = selectedHub?.id === hub.id;
              const meta = CATEGORY_META[hub.category] ?? {
                short: "HUB",
                pinColor: "#123D2B",
              };

              return (
                <g
                  key={hub.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => setSelectedHubId(hub.id)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle
                      r={22}
                      fill={meta.pinColor}
                      fillOpacity={0.2}
                    />
                  )}
                  <circle
                    r={isSelected ? 14 : 11}
                    fill={meta.pinColor}
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                  />
                  <text
                    textAnchor="middle"
                    dy="3.5"
                    fontSize={8.5}
                    fontWeight="700"
                    fill="#FFFFFF"
                  >
                    {meta.short}
                  </text>
                  <text
                    x={16}
                    y={4}
                    fontSize={11}
                    fontWeight={isSelected ? "700" : "600"}
                    fill="#0F172A"
                  >
                    {hub.county} ({Number(hub.distance_km).toFixed(1)} km)
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Active Pin Inspector Panel */}
        <aside className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          {selectedHub ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    CATEGORY_META[selectedHub.category]?.badgeClass ??
                    "bg-emerald-100 text-emerald-900"
                  }`}
                >
                  {CATEGORY_META[selectedHub.category]?.label ??
                    selectedHub.category}
                </span>
                {selectedHub.verified_kebs && (
                  <span className="rounded bg-emerald-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                    KEBS Verified
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {selectedHub.name}
                </h2>
                <p className="text-sm text-slate-600">
                  {selectedHub.ward} Ward, {selectedHub.county} County
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <p className="text-slate-500">Geodesic Distance</p>
                  <p className="mt-0.5 text-sm font-bold text-emerald-900">
                    {Number(selectedHub.distance_km).toFixed(2)} km
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">WGS84 Coordinates</p>
                  <p className="mt-0.5 font-mono text-slate-800">
                    {Number(selectedHub.lat).toFixed(4)}, {Number(selectedHub.lng).toFixed(4)}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Available Infrastructure &amp; Services
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {selectedHub.services}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No hubs found within {radiusKm} km. Increase the search radius or switch counties.
            </p>
          )}

          <div className="mt-6 border-t pt-3 text-xs text-slate-500">
            Click any pin on the map or card below to inspect capacity and coordinates.
          </div>
        </aside>
      </section>

      {/* Synchronized Hub Cards */}
      <section className="grid gap-4 md:grid-cols-2">
        {filteredResources.map((hub) => {
          const isSelected = selectedHub?.id === hub.id;
          return (
            <button
              key={hub.id}
              type="button"
              onClick={() => setSelectedHubId(hub.id)}
              className={`rounded-xl border p-4 text-left transition ${
                isSelected
                  ? "border-emerald-800 bg-emerald-50/40 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between text-xs text-emerald-800">
                <span className="font-semibold uppercase">
                  {hub.category.replace("_", " ")}
                </span>
                <span className="font-semibold">
                  {Number(hub.distance_km).toFixed(2)} km away
                </span>
              </div>
              <h3 className="mt-1 font-bold text-slate-900">{hub.name}</h3>
              <p className="text-xs text-slate-500">
                {hub.ward} Ward, {hub.county} County
              </p>
              <p className="mt-2 text-sm text-slate-700">{hub.services}</p>
            </button>
          );
        })}
      </section>
    </main>
  );
}
