CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cognito_sub VARCHAR(128) UNIQUE NOT NULL,
    role VARCHAR(25) CHECK (role IN ('FARMER', 'PROCESSOR', 'AGRO_DEALER', 'ADMIN')) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    county VARCHAR(60),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    farm_name VARCHAR(120) NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    county VARCHAR(60) NOT NULL,
    ward VARCHAR(60),
    acreage NUMERIC(6,2) NOT NULL,
    cultivar VARCHAR(30) NOT NULL,
    planting_date DATE NOT NULL,
    expected_harvest_date DATE NOT NULL,
    predicted_yield_kg NUMERIC(10,2),
    soil_ph NUMERIC(4,2),
    rhizobium_used BOOLEAN DEFAULT TRUE,
    food_grade_score NUMERIC(5,2),
    best_product VARCHAR(30),
    mrl_compliant BOOLEAN DEFAULT TRUE,
    carbon_credits_tco2e NUMERIC(8,3) DEFAULT 0.0,
    status VARCHAR(25) DEFAULT 'GROWING'
);
CREATE INDEX IF NOT EXISTS idx_farms_location ON farms USING GIST (location);

CREATE TABLE IF NOT EXISTS agri_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource_type VARCHAR(25) CHECK (resource_type IN ('AGRO_DEALER', 'STORAGE_HUB', 'SHARED_EQUIPMENT')) NOT NULL,
    name VARCHAR(120) NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    county VARCHAR(60) NOT NULL,
    summary TEXT NOT NULL,
    price_info VARCHAR(120),
    available BOOLEAN DEFAULT TRUE
);
CREATE INDEX IF NOT EXISTS idx_resources_location ON agri_resources USING GIST (location);

CREATE TABLE IF NOT EXISTS quota_pools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_name VARCHAR(140) NOT NULL,
    county_hub VARCHAR(60) NOT NULL,
    cultivar VARCHAR(30) NOT NULL,
    target_product VARCHAR(30) NOT NULL,
    buyer_name VARCHAR(120) NOT NULL,
    target_volume_kg NUMERIC(10,2) NOT NULL,
    committed_volume_kg NUMERIC(10,2) DEFAULT 0,
    offered_price_kes_kg NUMERIC(8,2) NOT NULL,
    pickup_date DATE NOT NULL,
    sacco_credit_kes NUMERIC(12,2) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS batch_passports (
    batch_id VARCHAR(40) PRIMARY KEY,
    pool_id UUID REFERENCES quota_pools(id),
    county_origin VARCHAR(120) NOT NULL,
    cultivar VARCHAR(60) NOT NULL,
    total_volume_kg NUMERIC(10,2) NOT NULL,
    target_product VARCHAR(30) NOT NULL,
    food_grade_score NUMERIC(5,2) NOT NULL,
    protein_pct NUMERIC(4,1) NOT NULL,
    moisture_pct NUMERIC(4,1) NOT NULL,
    mrl_cleared BOOLEAN DEFAULT TRUE,
    carbon_saved_tco2e NUMERIC(8,3) NOT NULL,
    contract_hash VARCHAR(80) NOT NULL,
    participating_farms JSONB NOT NULL,
    timeline JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed initial Agro-Dealers, Hermetic Storage & Shared Equipment (idempotent)
INSERT INTO agri_resources (resource_type, name, location, county, summary, price_info)
SELECT * FROM (VALUES
  ('AGRO_DEALER', 'Ugunja Certified Seed & Inoculant Hub', ST_SetSRID(ST_MakePoint(34.295, 0.181), 4326)::geography, 'Siaya', 'Stocks KALRO SB19, Gazelle & Biofix Rhizobium Inoculant', 'SB19: KES 260/kg | Inoculant: KES 550'),
  ('STORAGE_HUB', 'Siaya Hermetic Aggregation Warehouse', ST_SetSRID(ST_MakePoint(34.289, 0.068), 4326)::geography, 'Siaya', '12% Moisture-Controlled PICS & Silo Storage (50 MT)', 'KES 45 / 90kg bag / month'),
  ('SHARED_EQUIPMENT', 'Alego Youth Multi-Crop Thresher & Moisture Meter', ST_SetSRID(ST_MakePoint(34.265, 0.095), 4326)::geography, 'Siaya', 'Mobile soybean thresher (800 kg/hr) + digital moisture meter', 'KES 1,200/day (KES 300/farm split)'),
  ('SHARED_EQUIPMENT', 'Webuye Jab-Planter & Weeder Group', ST_SetSRID(ST_MakePoint(34.752, 0.605), 4326)::geography, 'Bungoma', 'Precision 45cm x 10cm row planter — cuts labor 55%', 'KES 900 / acre')
) AS v(resource_type, name, location, county, summary, price_info)
WHERE NOT EXISTS (SELECT 1 FROM agri_resources LIMIT 1);
