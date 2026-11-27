export type UserRole = "FARMER" | "AGGREGATOR" | "PROCESSOR";

export interface FarmPlot {
  id: string;
  farmName: string;
  farmerName: string;
  county: "Siaya" | "Bungoma" | "Kakamega" | "Homa Bay" | "Trans Nzoia";
  ward: string;
  lat: number;
  lng: number;
  acreage: number;
  cultivar: "SB19" | "Gazelle" | "Nyala";
  plantingDate: string;
  expectedHarvestDate: string;
  predictedYieldKg: number;
  soilPh: number;
  rhizobiumUsed: boolean;
  foodGradeScore: number; // 0-100 KEBS EAS 762 index
  bestProduct: "Soy Milk" | "Textured Soy Protein" | "Fortified Flour";
  moisturePct: number;
  proteinPct: number;
  mrlCompliant: boolean;
  carbonCreditsTco2e: number;
  status: "GROWING" | "FLOWERING" | "HARVEST_READY";
}

export interface AgriResourcePoint {
  id: string;
  type: "AGRO_DEALER" | "STORAGE_HUB" | "SHARED_EQUIPMENT" | "FARMER_CLUSTER";
  name: string;
  county: string;
  lat: number;
  lng: number;
  summary: string;
  priceOrCapacity: string;
  available: boolean;
}

export interface MarketplaceListing {
  id: string;
  poolName: string;
  countyHub: string;
  cultivar: "SB19" | "Gazelle" | "Nyala";
  kebsGrade: "Grade 1 (Soy Milk & Infant Flour)" | "Grade 2 (TSP Extrusion)";
  targetProduct: string;
  buyerName: string;
  targetVolumeKg: number;
  committedVolumeKg: number;
  offeredPriceKesKg: number;
  feedBenchmarkKesKg: number;
  pickupDate: string;
  saccoCreditUnlockedKes: number;
  proteinMinPct: number;
  maxMoisturePct: number;
}

export interface BatchPassport {
  batchId: string;
  poolName: string;
  countyOrigin: string;
  cultivar: string;
  totalVolumeKg: number;
  targetProduct: string;
  foodGradeScore: number;
  proteinPct: number;
  moisturePct: number;
  mrlCleared: boolean;
  carbonSavedTco2e: number;
  contractHash: string;
  participatingFarmsCount: number;
  timeline: {
    date: string;
    stage: string;
    location: string;
    verifiedBy: string;
  }[];
}
