function normalizeApiUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/^(https?:)\/(?!\/)/i, "$1//")
    .replace(/\/+$/, "");
  return cleaned || undefined;
}

const API_BASE =
  (typeof window === "undefined"
    ? normalizeApiUrl(process.env.API_INTERNAL_URL)
    : undefined) ??
  normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL) ??
  "http://localhost:8000";

export interface AgriResource {
  id: string;
  name: string;
  category: "hermetic_hub" | "agro_dealer" | "thresher" | "processor";
  county: string;
  ward: string;
  services: string;
  verified_kebs: boolean;
  lat: number;
  lng: number;
  distance_km: number;
}

export interface VerifiedLotSummary {
  batchId: string;
  poolName: string;
  countyOrigin: string;
  cultivar: string;
  targetProduct: string;
  totalVolumeKg: number;
  proteinPct: number;
  moisturePct: number;
  foodGradeScore: number;
  status: string;
}

export interface BatchPassport {
  batchId: string;
  poolName: string;
  countyOrigin: string;
  cultivar: string;
  targetProduct: string;
  totalVolumeKg: number;
  proteinPct: number;
  moisturePct: number;
  foodGradeScore: number;
  carbonSavedTco2e: number;
  participatingFarmsCount: number;
  contractHash: string;
  timeline: {
    stage: string;
    location: string;
    verifiedBy: string;
    date: string;
    eventHash: string;
  }[];
}

export interface AgronomistResponse {
  answer: string;
  modelId: string;
  citations: { code: string; title: string }[];
}

export async function fetchBatchPassport(batchId: string): Promise<BatchPassport> {
  const res = await fetch(
    `${API_BASE}/v1/batches/${encodeURIComponent(batchId)}`,
    { cache: "no-store" }
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch batch ${batchId}: HTTP ${res.status}`);
  }
  return res.json();
}

export async function fetchVerifiedLots(): Promise<VerifiedLotSummary[]> {
  const res = await fetch(`${API_BASE}/v1/lots`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch verified lots: HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.lots;
}

export async function fetchNearbyResources(
  lat: number,
  lng: number,
  radiusKm = 60
): Promise<AgriResource[]> {
  const res = await fetch(
    `${API_BASE}/v1/resources/nearby?lat=${lat}&lng=${lng}&radius_km=${radiusKm}`,
    { cache: "no-store" }
  );
  if (!res.ok) {
    throw new Error(`Spatial query failed: HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.resources;
}

export async function askAgronomist(
  question: string,
  county: string
): Promise<AgronomistResponse> {
  const res = await fetch(`${API_BASE}/v1/agronomist/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, county }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}
