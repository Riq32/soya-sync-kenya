import asyncio
import os

from geoalchemy2.elements import WKTElement
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.models import AgriResourcePoint, BatchLot, CustodyEvent
from app.services.kebs import compute_custody_hash

DEFAULT_DATABASE_URL = "postgresql+asyncpg://soyasync:soyasync@localhost:5433/soyasync_ke"


def normalize_async_database_url(raw_url: str) -> str:
    if raw_url.startswith("postgresql+asyncpg://"):
        return raw_url
    if raw_url.startswith("postgresql://"):
        return raw_url.replace("postgresql://", "postgresql+asyncpg://", 1)
    if raw_url.startswith("postgres://"):
        return raw_url.replace("postgres://", "postgresql+asyncpg://", 1)
    return raw_url


async def seed_database() -> None:
    raw_database_url = os.getenv("DATABASE_URL", DEFAULT_DATABASE_URL)
    async_database_url = normalize_async_database_url(raw_database_url)

    engine = create_async_engine(async_database_url)
    SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    try:
        async with SessionLocal() as session:
            existing = await session.scalar(select(AgriResourcePoint.id).limit(1))
            if existing:
                print("Database already seeded.")
                return

            resources = [
                AgriResourcePoint(
                    id="res-bgm-001",
                    name="Webuye Hermetic Aggregation & Drying Hub",
                    category="hermetic_hub",
                    county="Bungoma",
                    ward="Mihuu",
                    services="Solar batch drying, PICS hermetic bagging, digital moisture assay",
                    verified_kebs=True,
                    location=WKTElement("POINT(34.7712 0.6069)", srid=4326),
                ),
                AgriResourcePoint(
                    id="res-kkm-002",
                    name="Mumias Certified Agro-Input & Inoculant Depot",
                    category="agro_dealer",
                    county="Kakamega",
                    ward="Mumias Central",
                    services="KALRO SB19 & Gazelle certified seed, Biofix Bradyrhizobium inoculant",
                    verified_kebs=True,
                    location=WKTElement("POINT(34.4879 0.3347)", srid=4326),
                ),
                AgriResourcePoint(
                    id="res-bsa-003",
                    name="Nambale Cooperative Mobile Threshing Unit",
                    category="thresher",
                    county="Busia",
                    ward="Nambale Township",
                    services="Low-split mechanical soy threshing (less than 1.5% breakage)",
                    verified_kebs=True,
                    location=WKTElement("POINT(34.2536 0.4561)", srid=4326),
                ),
                AgriResourcePoint(
                    id="res-sya-004",
                    name="Ugunja Food-Grade Extrusion Intake Point",
                    category="processor",
                    county="Siaya",
                    ward="Ugunja",
                    services="Direct off-take weighbridge for TSP & fortified porridge flour",
                    verified_kebs=True,
                    location=WKTElement("POINT(34.2944 0.1782)", srid=4326),
                ),
            ]
            session.add_all(resources)

            genesis = "0" * 64
            batch_payload = {
                "batch_id": "SSK-2026-SYA-084",
                "pool_name": "Siaya-Ugunja Women Growers Pool #4",
                "county_origin": "Siaya & Busia Counties",
                "cultivar": "KALRO SB19 (High-Protein)",
                "total_volume_kg": 18450.0,
                "protein_pct": 40.4,
                "moisture_pct": 10.8,
            }
            contract_hash = compute_custody_hash(genesis, batch_payload)

            batch = BatchLot(
                batch_id="SSK-2026-SYA-084",
                pool_name="Siaya-Ugunja Women Growers Pool #4",
                county_origin="Siaya & Busia Counties",
                cultivar="KALRO SB19 (High-Protein)",
                target_product="Textured Soy Protein (TSP) & Fortified Uji Mix",
                total_volume_kg=18450.0,
                protein_pct=40.4,
                moisture_pct=10.8,
                foreign_matter_pct=0.35,
                food_grade_score=96,
                carbon_saved_tco2e=14.2,
                participating_farms_count=68,
                contract_hash=contract_hash,
                status="GRADE_1_VERIFIED",
            )
            session.add(batch)

            stages = [
                (
                    "Geofenced Planting & Inoculation",
                    "Ugunja & Nambale Wards",
                    "KALRO Extension Officer • Biofix Verified",
                    "2026-03-14",
                ),
                (
                    "21-Day PHI & MRL Field Clearance",
                    "68 Participating Smallholder Plots",
                    "KEPHIS Field Audit Protocol",
                    "2026-06-28",
                ),
                (
                    "Hermetic Aggregation & Weighbridge Intake",
                    "Ugunja Aggregation Hub",
                    "SoyaSync Digital Weighbridge #04",
                    "2026-07-09",
                ),
                (
                    "KS EAS 762 Laboratory & Aflatoxin Release",
                    "KEBS Kisumu Regional Lab",
                    "Cert #KEBS-KSM-2026-8841 (Aflatoxin 2.1 ppb)",
                    "2026-07-12",
                ),
            ]

            prev = genesis
            for stage, location, verified_by, event_date in stages:
                ev_hash = compute_custody_hash(
                    prev,
                    {
                        "stage": stage,
                        "location": location,
                        "verified_by": verified_by,
                        "event_date": event_date,
                    },
                )
                session.add(
                    CustodyEvent(
                        batch_id=batch.batch_id,
                        stage=stage,
                        location=location,
                        verified_by=verified_by,
                        event_date=event_date,
                        prev_hash=prev,
                        event_hash=ev_hash,
                    )
                )
                prev = ev_hash

            await session.commit()
            print("Seeded Western Kenya spatial resources and batch SSK-2026-SYA-084.")
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed_database())