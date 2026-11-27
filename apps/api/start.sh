#!/usr/bin/env bash
set -euo pipefail

export DATABASE_URL=$(python -c '
import os
raw = os.environ["DATABASE_URL"]
print(raw.replace("postgres://", "postgresql+asyncpg://", 1).replace("postgresql://", "postgresql+asyncpg://", 1))
')

echo "1. Enabling PostGIS extension..."
python -c '
import asyncio, os
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

async def init():
    engine = create_async_engine(os.environ["DATABASE_URL"])
    async with engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis;"))
    await engine.dispose()

asyncio.run(init())
'

echo "2. Running Alembic migrations..."
alembic upgrade head

echo "3. Seeding Western Kenya hubs and Grade-1 batch..."
python -m app.seed || echo "Seed already applied or skipped."

echo "4. Starting FastAPI on port ${PORT:-8000}..."
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
