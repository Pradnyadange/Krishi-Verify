from datetime import date, datetime, timedelta
import asyncio
import json
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel
from sqlalchemy import select, func, text
from sqlalchemy.ext.asyncio import AsyncSession
from scipy.stats import fisher_exact

from app.database import engine, Base, AsyncSessionLocal, get_db
from app.models import (
    SeedBatch, ScanLog, UsageRecord, GerminationReport,
    Retailer, FPO, AlertLog, ComplaintRecord, User
)
from app.crypto import verify_batch_signature
from app.auth import create_access_token, VALID_ROLES
from app.config import settings
from app.seed_data import seed_database
from app.services.weather_mandi import fetch_mandi_prices, fetch_vidarbha_weather
from app.services.alerts import dispatch_alert, SMS_TEMPLATES
from app.services.pdf_report import generate_complaint_pdf

app = FastAPI(title="Krishi Verify API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    async with engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis"))
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as db:
        await seed_database(db)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "krishi-verify"}


# --- Auth ---
class LoginRequest(BaseModel):
    role: str
    phone: str = "+919822000101"
    district: str = "Buldhana"


@app.post("/api/auth/login")
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    if req.role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail="Invalid role")
    user = await db.scalar(select(User).where(User.role == req.role))
    name = user.name if user else f"Demo {req.role.title()}"
    token = create_access_token({"sub": req.phone, "role": req.role, "district": req.district, "name": name})
    return {"access_token": token, "token_type": "bearer", "role": req.role, "name": name, "district": req.district}


# --- QR Verification ---
@app.get("/api/verify/{batch_id}")
async def verify_batch(
    batch_id: str,
    district: str = Query("Buldhana"),
    phone: str = Query("anonymous"),
    db: AsyncSession = Depends(get_db),
):
    batch = await db.scalar(select(SeedBatch).where(SeedBatch.batch_id == batch_id))
    if not batch:
        return {
            "batch_id": batch_id,
            "status": "invalid",
            "signature_valid": False,
            "expired": False,
            "duplicate_count": 0,
            "message": "Batch ID not found in Krishi Verify registry.",
        }

    sig_valid = verify_batch_signature(
        batch.batch_id, batch.crop, batch.expiry_date.isoformat(),
        batch.signature_hex, batch.public_key_hex
    )
    expired = batch.expiry_date < date.today()
    prev_scans = await db.scalar(select(func.count(ScanLog.id)).where(ScanLog.batch_id == batch_id)) or 0

    status = "authentic"
    if not sig_valid:
        status = "invalid"
    elif expired:
        status = "expired"
    elif prev_scans >= 3 or batch.is_flagged:
        status = "duplicate_alert"

    db.add(ScanLog(batch_id=batch_id, user_phone=phone, district=district, status=status, signature_valid=sig_valid))
    await db.commit()

    return {
        "batch_id": batch.batch_id,
        "crop": batch.crop,
        "variety": batch.variety,
        "manufacturer": batch.manufacturer,
        "expiry_date": batch.expiry_date.isoformat(),
        "signature_valid": sig_valid,
        "signature_hex": batch.signature_hex[:32] + "...",
        "public_key_hex": batch.public_key_hex[:24] + "...",
        "expired": expired,
        "duplicate_count": prev_scans + 1,
        "status": status,
        "reminder": "Keep purchase bill, bag tag & 100g seed sample safely.",
    }


# --- Usage Tracking ---
class UsageRequest(BaseModel):
    batch_id: str
    quantity_bags: int
    field_area_acres: float
    crop: str = "Soybean"
    sowing_date: date
    user_phone: str = "+919822000101"


@app.post("/api/usage")
async def record_usage(req: UsageRequest, db: AsyncSession = Depends(get_db)):
    day5 = req.sowing_date + timedelta(days=5)
    rec = UsageRecord(
        batch_id=req.batch_id,
        user_phone=req.user_phone,
        quantity_bags=req.quantity_bags,
        field_area_acres=req.field_area_acres,
        crop=req.crop,
        sowing_date=req.sowing_date,
        day5_reminder_date=day5,
    )
    db.add(rec)
    await db.commit()
    return {
        "id": rec.id,
        "batch_id": rec.batch_id,
        "day5_reminder_date": day5.isoformat(),
        "message": f"Usage logged. Day 5 germination test scheduled for {day5.isoformat()}.",
    }


# --- 100-Seed Field Monitoring ---
class MonitorRequest(BaseModel):
    batch_id: str
    district: str = "Buldhana"
    village: str = "Khamgaon"
    seeds_tested: int = 100
    seeds_sprouted: int
    growth_status: str = "Healthy"
    photo_hash: str | None = None
    lat: float = 20.5313
    lon: float = 76.1844


@app.post("/api/monitor")
async def submit_germination(req: MonitorRequest, db: AsyncSession = Depends(get_db)):
    pct = round((req.seeds_sprouted / max(req.seeds_tested, 1)) * 100.0, 1)
    report = GerminationReport(
        batch_id=req.batch_id,
        district=req.district,
        village=req.village,
        seeds_tested=req.seeds_tested,
        seeds_sprouted=req.seeds_sprouted,
        germination_pct=pct,
        growth_status=req.growth_status,
        photo_hash=req.photo_hash,
        lat=req.lat,
        lon=req.lon,
        geom=f"SRID=4326;POINT({req.lon} {req.lat})",
    )
    db.add(report)
    await db.commit()

    # Auto-trigger officer alert if below ICAR 70% standard
    if pct < 70.0:
        await dispatch_alert(
            db,
            batch_id=req.batch_id,
            channel="WhatsApp",
            recipient_role="officer",
            recipient_phone=settings.officer_alert_phone,
            message=f"ALERT: Low germination ({pct}%) reported for {req.batch_id} in {req.village}, {req.district}.",
        )

    return {
        "id": report.id,
        "germination_pct": pct,
        "icar_compliant": pct >= 70.0,
        "icar_standard": 70.0,
    }


# --- Collective Insights ---
@app.get("/api/insights/{batch_id}")
async def get_insights(batch_id: str, db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(
        select(GerminationReport).where(GerminationReport.batch_id == batch_id)
    )).scalars().all()

    by_district: dict[str, dict] = {}
    for r in rows:
        d = by_district.setdefault(r.district, {"district": r.district, "healthy": 0, "poor": 0, "total": 0})
        d["total"] += 1
        if r.germination_pct >= 70.0:
            d["healthy"] += 1
        else:
            d["poor"] += 1

    weather = await fetch_vidarbha_weather()
    return {
        "batch_id": batch_id,
        "total_reports": len(rows),
        "districts": list(by_district.values()),
        "weather": weather,
    }


# --- AI Risk Detection ---
@app.get("/api/risk/{batch_id}")
async def get_risk_score(batch_id: str, db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(
        select(GerminationReport).where(GerminationReport.batch_id == batch_id)
    )).scalars().all()

    poor_count = sum(1 for r in rows if r.germination_pct < 70.0)
    healthy_count = len(rows) - poor_count
    # Compare against expected ICAR baseline (90% healthy, 10% poor)
    _, p_value = fisher_exact([[poor_count, healthy_count], [10, 90]], alternative="greater")

    cluster_sql = text("""
        SELECT COUNT(DISTINCT cid) FROM (
            SELECT ST_ClusterDBSCAN(geom, eps := 0.25, minpoints := 3) OVER () AS cid
            FROM germination_reports
            WHERE batch_id = :bid AND germination_pct < 70.0
        ) sub WHERE cid IS NOT NULL
    """)
    cluster_count = await db.scalar(cluster_sql, {"bid": batch_id}) or 0

    weather = await fetch_vidarbha_weather()
    drought = weather.get("drought_detected", False)

    # Explainable 0-100 risk score
    poor_ratio = poor_count / max(len(rows), 1)
    score = min(100, int(poor_ratio * 150 + cluster_count * 12 + (0 if drought else 15)))

    return {
        "batch_id": batch_id,
        "risk_score": score,
        "risk_level": "HIGH" if score >= 75 else ("WATCH" if score >= 45 else "LOW"),
        "poor_reports": poor_count,
        "total_reports": len(rows),
        "fisher_p_value": round(float(p_value), 6),
        "dbscan_clusters": int(cluster_count),
        "drought_ruled_out": not drought,
        "explanation": (
            f"{poor_count}/{len(rows)} reports below ICAR 70% threshold, "
            f"{cluster_count} PostGIS DBSCAN spatial clusters, and normal monsoon rainfall."
        ),
    }


# --- PostGIS DBSCAN Map Clusters ---
@app.get("/api/map/clusters")
async def get_map_clusters(batch_id: str = "SB2027-001", db: AsyncSession = Depends(get_db)):
    sql = text("""
        SELECT id, district, village, germination_pct, growth_status, lat, lon,
               ST_ClusterDBSCAN(geom, eps := 0.25, minpoints := 3) OVER () AS cluster_id
        FROM germination_reports
        WHERE batch_id = :bid
    """)
    res = await db.execute(sql, {"bid": batch_id})
    points = [
        {
            "id": r.id,
            "district": r.district,
            "village": r.village,
            "germination_pct": r.germination_pct,
            "growth_status": r.growth_status,
            "lat": r.lat,
            "lon": r.lon,
            "cluster_id": r.cluster_id,
        }
        for r in res.fetchall()
    ]
    return {"batch_id": batch_id, "points": points, "postgis_enabled": True}


# --- Mandi & Weather ---
@app.get("/api/mandi/soybean")
async def mandi_soybean():
    return await fetch_mandi_prices()


@app.get("/api/weather/vidarbha")
async def weather_vidarbha():
    return await fetch_vidarbha_weather()


# --- Alerts ---
class AlertDispatchRequest(BaseModel):
    batch_id: str
    channel: str = "WhatsApp"
    recipient_role: str = "officer"
    recipient_phone: str = "+919822000001"
    template_key: str | None = None
    language: str = "en"
    custom_message: str | None = None


@app.post("/api/alerts/dispatch")
async def api_dispatch_alert(req: AlertDispatchRequest, db: AsyncSession = Depends(get_db)):
    if req.custom_message:
        msg = req.custom_message
    elif req.template_key and req.template_key in SMS_TEMPLATES:
        tpl = SMS_TEMPLATES[req.template_key].get(req.language, SMS_TEMPLATES[req.template_key]["en"])
        msg = tpl.format(batch_id=req.batch_id)
    else:
        msg = f"Krishi Verify Alert for batch {req.batch_id}"

    log = await dispatch_alert(db, req.batch_id, req.channel, req.recipient_role, req.recipient_phone, msg)
    return {"id": log.id, "status": log.status, "channel": log.channel, "message": log.message}


@app.get("/api/alerts")
async def list_alerts(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(AlertLog).order_by(AlertLog.created_at.desc()).limit(30))).scalars().all()
    return {"alerts": rows}


@app.get("/api/alerts/stream")
async def stream_alerts():
    async def event_generator():
        yield f"data: {json.dumps({'type': 'connected', 'message': 'DAO Vidarbha Alert Stream Active'})}\n\n"
        await asyncio.sleep(2)
        yield f"data: {json.dumps({'type': 'high_risk', 'batch_id': 'SB2027-001', 'risk_score': 84, 'district': 'Buldhana'})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


# --- Bilingual PDF Complaint ---
class ComplaintRequest(BaseModel):
    batch_id: str = "SB2027-001"
    farmer_name: str = "Rameshwar Patil"
    district: str = "Buldhana"
    germination_pct: float = 48.0


@app.post("/api/complaint/pdf")
async def create_complaint_pdf(req: ComplaintRequest, db: AsyncSession = Depends(get_db)):
    code = f"KV-{req.district[:3].upper()}-{datetime.utcnow().strftime('%H%M%S')}"
    db.add(ComplaintRecord(
        complaint_code=code,
        batch_id=req.batch_id,
        farmer_name=req.farmer_name,
        district=req.district,
        germination_pct=req.germination_pct,
    ))
    await db.commit()

    pdf_bytes = generate_complaint_pdf(
        complaint_code=code,
        batch_id=req.batch_id,
        farmer_name=req.farmer_name,
        district=req.district,
        germination_pct=req.germination_pct,
        risk_score=84,
        rainfall_mm=64.2,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{code}.pdf"'},
    )


@app.get("/api/complaints")
async def list_complaints(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(ComplaintRecord).order_by(ComplaintRecord.created_at.desc()))).scalars().all()
    return {"complaints": rows}


# --- Pilot Tracker ---
@app.get("/api/pilot/overview")
async def pilot_overview(db: AsyncSession = Depends(get_db)):
    fpos = (await db.execute(select(FPO))).scalars().all()
    retailers = (await db.execute(select(Retailer))).scalars().all()
    total_farmers = sum(f.farmer_count for f in fpos)
    total_scans = sum(r.scan_count for r in retailers)
    return {
        "summary": {
            "pilot_farmers": total_farmers,
            "active_retailers": len(retailers),
            "pilot_fpos": len(fpos),
            "total_scans": total_scans,
        },
        "fpos": fpos,
        "retailers": retailers,
    }
