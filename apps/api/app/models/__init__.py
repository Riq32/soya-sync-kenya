from datetime import datetime, timezone
from geoalchemy2 import Geography
from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class AgriResourcePoint(Base):
    __tablename__ = "agri_resource_points"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(40), nullable=False)
    county: Mapped[str] = mapped_column(String(60), nullable=False)
    ward: Mapped[str] = mapped_column(String(80), nullable=False)
    services: Mapped[str] = mapped_column(Text, nullable=False)
    verified_kebs: Mapped[bool] = mapped_column(Boolean, default=True)
    location: Mapped[str] = mapped_column(
        Geography(geometry_type="POINT", srid=4326, spatial_index=False),
        nullable=False,
    )

    __table_args__ = (
        Index("idx_agri_resource_points_location", "location", postgresql_using="gist"),
    )


class BatchLot(Base):
    __tablename__ = "batch_lots"

    batch_id: Mapped[str] = mapped_column(String(40), primary_key=True)
    pool_name: Mapped[str] = mapped_column(String(160), nullable=False)
    county_origin: Mapped[str] = mapped_column(String(80), nullable=False)
    cultivar: Mapped[str] = mapped_column(String(60), nullable=False)
    target_product: Mapped[str] = mapped_column(String(120), nullable=False)
    total_volume_kg: Mapped[float] = mapped_column(Float, nullable=False)
    protein_pct: Mapped[float] = mapped_column(Float, nullable=False)
    moisture_pct: Mapped[float] = mapped_column(Float, nullable=False)
    foreign_matter_pct: Mapped[float] = mapped_column(Float, default=0.4)
    food_grade_score: Mapped[int] = mapped_column(Integer, nullable=False)
    carbon_saved_tco2e: Mapped[float] = mapped_column(Float, nullable=False)
    participating_farms_count: Mapped[int] = mapped_column(Integer, nullable=False)
    contract_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="GRADE_1_VERIFIED")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    events: Mapped[list["CustodyEvent"]] = relationship(
        back_populates="batch", cascade="all, delete-orphan"
    )


class CustodyEvent(Base):
    __tablename__ = "custody_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    batch_id: Mapped[str] = mapped_column(
        ForeignKey("batch_lots.batch_id", ondelete="CASCADE"), nullable=False
    )
    stage: Mapped[str] = mapped_column(String(120), nullable=False)
    location: Mapped[str] = mapped_column(String(140), nullable=False)
    verified_by: Mapped[str] = mapped_column(String(140), nullable=False)
    event_date: Mapped[str] = mapped_column(String(32), nullable=False)
    prev_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    event_hash: Mapped[str] = mapped_column(String(64), nullable=False)

    batch: Mapped["BatchLot"] = relationship(back_populates="events")
