import os

raw_db_url = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://soyasync:soyasync@localhost:5432/soyasync_ke",
)

if raw_db_url.startswith("postgres://"):
    DATABASE_URL = raw_db_url.replace("postgres://", "postgresql+asyncpg://", 1)
elif raw_db_url.startswith("postgresql://"):
    DATABASE_URL = raw_db_url.replace("postgresql://", "postgresql+asyncpg://", 1)
else:
    DATABASE_URL = raw_db_url