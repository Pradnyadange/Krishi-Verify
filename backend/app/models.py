from datetime import datetime, date
from sqlalchemy import (
    String, Integer, Float, Boolean, DateTime, Date, Text, ForeignKey, func
)
from sqlalchemy.orm import Mapped, mapped_column
from geoalchemy2 import Geometry
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    phone: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    role: Mapped[str] = mapped_column(String(20), index=True)  # farmer, retailer, fpo, officer
    district: Mapped[str] = mapped_column(String(60), default="Buldhana")
    language: Mapped[str] = mapped_column(String(10), default="mr")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now())


class FPO(Base):
    __tablename__ = "fpos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(150))
    district: Mapped[str] = mapped_column(String(60), index=True)
    farmer_count: Mapped[int] = mapped_column(Integer, default=0)
    retailer_count: Mapped[int] = mapped_column(Integer, default=0)
    compliance_score: Mapped[float] = mapped_column(Float, default=92.0)


class Retailer(Base):
    __tablename__ = "retailers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(150))
    license_no: Mapped[str] = mapped_column(String(60), unique=True)
    district: Mapped[str] = mapped_column(String(60), index=True)
    fpo_id: Mapped[int | None] = mapped_column(ForeignKey("fpos.id"), nullable=True)
    compliance_score: Mapped[float] = mapped_column(Float, default=94.0)
    scan_count: Mapped[int] = mapped_column(Integer, default=0)
    flagged_lots: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class SeedBatch(Base):
    __tablename__ = "seed_batches"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    batch_id: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    crop: Mapped[str] = mapped_column(String(60), default="Soybean")
    variety: Mapped[str] = mapped_column(String(80), default="JS-335")
    manufacturer: Mapped[str] = mapped_column(String(150))
    expiry_date: Mapped[date] = mapped_column(Date)
    retailer_id: Mapped[int | None] = mapped_column(ForeignKey("retailers.id"), nullable=True)
    signature_hex: Mapped[str] = mapped_column(Text)
    public_key_hex: Mapped[str] = mapped_column(Text)
    is_flagged: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now())


class ScanLog(Base):
    __tablename__ = "scan_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    batch_id: Mapped[str] = mapped_column(String(40), index=True)
    user_phone: Mapped[str] = mapped_column(String(20), default="anonymous")
    district: Mapped[str] = mapped_column(String(60), default="Buldhana")
    status: Mapped[str] = mapped_column(String(30))  # authentic, duplicate, expired, invalid
    signature_valid: Mapped[bool] = mapped_column(Boolean, default=True)
    scanned_at: Mapped[datetime] = mapped_column(DateTime, default=func.now())


class UsageRecord(Base):
    __tablename__ = "usage_records"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    batch_id: Mapped[str] = mapped_column(String(40), index=True)
    user_phone: Mapped[str] = mapped_column(String(20), default="anonymous")
    quantity_bags: Mapped[int] = mapped_column(Integer, default=1)
    field_area_acres: Mapped[float] = mapped_column(Float, default=2.0)
    crop: Mapped[str] = mapped_column(String(60), default="Soybean")
    sowing_date: Mapped[date] = mapped_column(Date)
    day5_reminder_date: Mapped[date] = mapped_column(Date)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now())


class GerminationReport(Base):
    __tablename__ = "germination_reports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    batch_id: Mapped[str] = mapped_column(String(40), index=True)
    district: Mapped[str] = mapped_column(String(60), index=True)
    village: Mapped[str] = mapped_column(String(100), default="Khamgaon")
    seeds_tested: Mapped[int] = mapped_column(Integer, default=100)
    seeds_sprouted: Mapped[int] = mapped_column(Integer, default=75)
    germination_pct: Mapped[float] = mapped_column(Float, default=75.0)
    growth_status: Mapped[str] = mapped_column(String(30))  # Healthy, Weak / Uneven, Failed
    photo_hash: Mapped[str | None] = mapped_column(String(64), nullable=True)
    lat: Mapped[float] = mapped_column(Float)
    lon: Mapped[float] = mapped_column(Float)
    geom: Mapped[str] = mapped_column(Geometry("POINT", srid=4326))
    reported_at: Mapped[datetime] = mapped_column(DateTime, default=func.now())


class AlertLog(Base):
    __tablename__ = "alert_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    batch_id: Mapped[str] = mapped_column(String(40), index=True)
    channel: Mapped[str] = mapped_column(String(20))  # WhatsApp, SMS
    recipient_role: Mapped[str] = mapped_column(String(30))
    recipient_phone: Mapped[str] = mapped_column(String(30))
    message: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(30), default="sent_mock")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now())


class ComplaintRecord(Base):
    __tablename__ = "complaints"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    complaint_code: Mapped[str] = mapped_column(String(40), unique=True)
    batch_id: Mapped[str] = mapped_column(String(40), index=True)
    farmer_name: Mapped[str] = mapped_column(String(120))
    district: Mapped[str] = mapped_column(String(60))
    germination_pct: Mapped[float] = mapped_column(Float)
    status: Mapped[str] = mapped_column(String(40), default="Submitted to DAO Buldhana")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=func.now())
