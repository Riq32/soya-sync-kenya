import os
from datetime import date

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import selectinload

from app.models import BatchLot, CustodyEvent
from app.services.agronomist import query_agronomist_rag
from app.services.kebs import compute_custody_hash, compute_kebs_eas762_score

DEFAULT_DATABASE_URL = "postgresql+asyncpg://soyasync:soyasync@localhost:5433/soyasync_ke"


def normalize_async_database_url(raw_url: str) -> str:
    if raw_url.startswith("postgresql+asyncpg://"):
        return raw_url
    if raw_url.startswith("postgresql://"):
        return raw_url.replace("postgresql://", "postgresql+asyncpg://", 1)
    if raw_url.startswith("postgres://"):
        return raw_url.replace("postgres://", "postgresql+asyncpg://", 1)
    return raw_url


DATABASE_URL = normalize_async_database_url(
    os.getenv("DATABASE_URL", DEFAULT_DATABASE_URL)
)
engine = create_async_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

app = FastAPI(
    title="SoyaSync Kenya API",
    version="1.0.0",
    description="Geospatial aggregation, KEBS EAS 762 grading, and traceability backend.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def on_shutdown() -> None:
    await engine.dispose()


class LotIntakeRequest(BaseModel):
    batch_id: str
    pool_name: str
    county_origin: str
    cultivar: str
    target_product: str
    total_volume_kg: float
    moisture_pct: float
    protein_pct: float
    foreign_matter_pct: float = 0.4
    participating_farms_count: int = 45
    verified_by: str = "SoyaSync Digital Weighbridge"
    phi_cleared: bool = True


class AgronomistChatRequest(BaseModel):
    question: str
    county: str | None = "Kakamega"


@app.get("/", tags=["health"])
async def root():
    return {
        "service": "soyasync-api",
        "version": "1.0.0",
        "status": "ok",
    }


@app.get("/health", tags=["health"])
async def health():
    return {"status": "ok", "service": "soyasync-api"}


@app.get("/v1/resources/nearby")
async def get_nearby_resources(
    lat: float = Query(..., description="Latitude in WGS84"),
    lng: float = Query(..., description="Longitude in WGS84"),
    radius_km: float = Query(50.0, ge=1.0, le=200.0),
):
    query = text(
        """
        SELECT
            id,
            name,
            category,
            county,
            ward,
            services,
            verified_kebs,
            ST_Y(location::geometry) AS lat,
            ST_X(location::geometry) AS lng,
            ROUND((ST_Distance(
                location,
                ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography
            ) / 1000.0)::numeric, 2) AS distance_km
        FROM agri_resource_points
        WHERE ST_DWithin(
            location,
            ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography,
            :radius_m
        )
        ORDER BY distance_km ASC
        """
    )
    async with SessionLocal() as session:
        result = await session.execute(
            query, {"lat": lat, "lng": lng, "radius_m": radius_km * 1000.0}
        )
        rows = [dict(row._mapping) for row in result]
    return {"count": len(rows), "resources": rows}


@app.get("/v1/lots")
async def list_verified_lots():
    async with SessionLocal() as session:
        result = await session.scalars(
            select(BatchLot).order_by(BatchLot.created_at.desc())
        )
        lots = [
            {
                "batchId": lot.batch_id,
                "poolName": lot.pool_name,
                "countyOrigin": lot.county_origin,
                "cultivar": lot.cultivar,
                "targetProduct": lot.target_product,
                "totalVolumeKg": lot.total_volume_kg,
                "proteinPct": lot.protein_pct,
                "moisturePct": lot.moisture_pct,
                "foodGradeScore": lot.food_grade_score,
                "status": lot.status,
            }
            for lot in result.all()
        ]
    return {"lots": lots}


@app.post("/v1/lots/grade")
async def grade_and_persist_lot(intake: LotIntakeRequest):
    score, passed = compute_kebs_eas762_score(
        moisture_pct=intake.moisture_pct,
        protein_pct=intake.protein_pct,
        foreign_matter_pct=intake.foreign_matter_pct,
        phi_cleared=intake.phi_cleared,
    )
    if not passed:
        raise HTTPException(
            status_code=422,
            detail=f"Lot failed KS EAS 762 Grade-1 threshold (Score: {score}/100).",
        )

    genesis_hash = "0" * 64
    contract_hash = compute_custody_hash(genesis_hash, intake.model_dump())
    today_str = date.today().isoformat()
    carbon_saved = round((intake.total_volume_kg / 1000.0) * 0.77, 2)

    async with SessionLocal() as session:
        existing = await session.get(BatchLot, intake.batch_id)
        if existing:
            raise HTTPException(
                status_code=409,
                detail=f"Batch {intake.batch_id} already exists in ledger.",
            )

        lot = BatchLot(
            batch_id=intake.batch_id,
            pool_name=intake.pool_name,
            county_origin=intake.county_origin,
            cultivar=intake.cultivar,
            target_product=intake.target_product,
            total_volume_kg=intake.total_volume_kg,
            protein_pct=intake.protein_pct,
            moisture_pct=intake.moisture_pct,
            foreign_matter_pct=intake.foreign_matter_pct,
            food_grade_score=score,
            carbon_saved_tco2e=carbon_saved,
            participating_farms_count=intake.participating_farms_count,
            contract_hash=contract_hash,
            status="GRADE_1_VERIFIED",
        )
        session.add(lot)

        event_payload = {
            "stage": "KS EAS 762 Weighbridge Intake & Grade-1 Certification",
            "location": intake.county_origin,
            "verified_by": intake.verified_by,
            "event_date": today_str,
        }
        event_hash = compute_custody_hash(genesis_hash, event_payload)
        session.add(
            CustodyEvent(
                batch_id=intake.batch_id,
                stage=event_payload["stage"],
                location=event_payload["location"],
                verified_by=event_payload["verified_by"],
                event_date=today_str,
                prev_hash=genesis_hash,
                event_hash=event_hash,
            )
        )
        await session.commit()

    return {
        "batch_id": intake.batch_id,
        "food_grade_score": score,
        "grade": "KS EAS 762 Grade 1",
        "contract_hash": contract_hash,
        "persisted": True,
    }


@app.get("/v1/batches/{batch_id}")
async def get_batch_passport(batch_id: str):
    async with SessionLocal() as session:
        stmt = (
            select(BatchLot)
            .where(BatchLot.batch_id == batch_id)
            .options(selectinload(BatchLot.events))
        )
        batch = await session.scalar(stmt)

    if not batch:
        raise HTTPException(status_code=404, detail=f"Batch {batch_id} not found")

    return {
        "batchId": batch.batch_id,
        "poolName": batch.pool_name,
        "countyOrigin": batch.county_origin,
        "cultivar": batch.cultivar,
        "targetProduct": batch.target_product,
        "totalVolumeKg": batch.total_volume_kg,
        "proteinPct": batch.protein_pct,
        "moisturePct": batch.moisture_pct,
        "foodGradeScore": batch.food_grade_score,
        "carbonSavedTco2e": batch.carbon_saved_tco2e,
        "participatingFarmsCount": batch.participating_farms_count,
        "contractHash": batch.contract_hash,
        "timeline": [
            {
                "stage": ev.stage,
                "location": ev.location,
                "verifiedBy": ev.verified_by,
                "date": ev.event_date,
                "eventHash": ev.event_hash,
            }
            for ev in batch.events
        ],
    }


@app.post("/v1/agronomist/chat")
async def agronomist_chat(req: AgronomistChatRequest):
    try:
        return query_agronomist_rag(question=req.question, county=req.county)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc