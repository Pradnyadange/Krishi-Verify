from datetime import date, timedelta
import random
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import FPO, Retailer, SeedBatch, GerminationReport, AlertLog, ComplaintRecord, User
from app.crypto import sign_batch_payload, get_public_key_hex


async def seed_database(db: AsyncSession):
    existing = await db.scalar(select(func.count(SeedBatch.id)))
    if existing and existing > 0:
        return

    # 1. Demo Users for 4 roles
    users = [
        User(name="Rameshwar Patil", phone="+919822000101", role="farmer", district="Buldhana", language="mr"),
        User(name="Suresh Agro Kendra", phone="+919822000201", role="retailer", district="Buldhana", language="mr"),
        User(name="Vidarbha Soy FPO", phone="+919822000301", role="fpo", district="Amravati", language="mr"),
        User(name="Dr. A. Deshmukh (DAO)", phone="+919822000001", role="officer", district="Buldhana", language="en"),
    ]
    db.add_all(users)

    # 2. 3 Pilot FPOs
    fpos = [
        FPO(name="Buldhana Krishi Vikas FPO", district="Buldhana", farmer_count=68, retailer_count=5, compliance_score=91.5),
        FPO(name="Amravati Soybean Growers FPO", district="Amravati", farmer_count=54, retailer_count=4, compliance_score=94.0),
        FPO(name="Akola Shetkari Sangh FPO", district="Akola", farmer_count=46, retailer_count=3, compliance_score=89.5),
    ]
    db.add_all(fpos)
    await db.flush()

    # 3. 12 Pilot Retailers
    retailer_specs = [
        ("Khamgaon Agro Center", "MH-BUL-101", "Buldhana", fpos[0].id, 95.0, 42, 1),
        ("Chikhli Beej Bhandar", "MH-BUL-102", "Buldhana", fpos[0].id, 88.0, 31, 2),
        ("Mehkar Krishi Seva", "MH-BUL-103", "Buldhana", fpos[0].id, 92.0, 27, 0),
        ("Shegaon Seeds & Fert", "MH-BUL-104", "Buldhana", fpos[0].id, 90.5, 19, 1),
        ("Malkapur Agro Agency", "MH-BUL-105", "Buldhana", fpos[0].id, 96.0, 24, 0),
        ("Amravati Kisan Kendra", "MH-AMR-201", "Amravati", fpos[1].id, 93.0, 38, 1),
        ("Achalpur Beej Mart", "MH-AMR-202", "Amravati", fpos[1].id, 91.0, 22, 0),
        ("Morshi Agro Supplies", "MH-AMR-203", "Amravati", fpos[1].id, 97.0, 29, 0),
        ("Warud Krishi Kendra", "MH-AMR-204", "Amravati", fpos[1].id, 89.0, 18, 1),
        ("Akola Vidarbha Seeds", "MH-AKO-301", "Akola", fpos[2].id, 92.5, 34, 1),
        ("Akot Farm Inputs", "MH-AKO-302", "Akola", fpos[2].id, 87.5, 21, 1),
        ("Balapur Agro Mart", "MH-AKO-303", "Akola", fpos[2].id, 94.5, 16, 0),
    ]
    retailers = [
        Retailer(
            name=n, license_no=lic, district=dist, fpo_id=fid,
            compliance_score=comp, scan_count=scans, flagged_lots=flagged
        )
        for n, lic, dist, fid, comp, scans, flagged in retailer_specs
    ]
    db.add_all(retailers)
    await db.flush()

    # 4. Seed Batches with real Ed25519 signatures
    pub_hex = get_public_key_hex()
    batches = [
        SeedBatch(
            batch_id="SB2027-001",
            crop="Soybean",
            variety="JS-335",
            manufacturer="Mahabeej Vidarbha Unit",
            expiry_date=date(2027, 11, 30),
            retailer_id=retailers[0].id,
            signature_hex=sign_batch_payload("SB2027-001", "Soybean", "2027-11-30"),
            public_key_hex=pub_hex,
            is_flagged=True,
        ),
        SeedBatch(
            batch_id="SB2027-002",
            crop="Soybean",
            variety="MAUS-71",
            manufacturer="Vidarbha Agro Seeds",
            expiry_date=date(2027, 12, 15),
            retailer_id=retailers[5].id,
            signature_hex=sign_batch_payload("SB2027-002", "Soybean", "2027-12-15"),
            public_key_hex=pub_hex,
            is_flagged=False,
        ),
        SeedBatch(
            batch_id="SB2026-OLD",
            crop="Soybean",
            variety="JS-9305",
            manufacturer="Legacy Seed Corp",
            expiry_date=date(2026, 5, 1),
            retailer_id=retailers[1].id,
            signature_hex=sign_batch_payload("SB2026-OLD", "Soybean", "2026-05-01"),
            public_key_hex=pub_hex,
            is_flagged=True,
        ),
    ]
    db.add_all(batches)

    # 5. 120 Germination Reports for SB2027-001
    # Buldhana: 50 reports (16 poor = 32%), Amravati: 40 reports (10-11 poor ~26%), Akola: 30 reports (7 poor ~23-24%)
    rng = random.Random(42)
    district_configs = [
        ("Buldhana", 20.5313, 76.1844, 50, 16, ["Khamgaon", "Chikhli", "Mehkar", "Shegaon"]),
        ("Amravati", 20.9320, 77.7523, 40, 10, ["Achalpur", "Morshi", "Daryapur", "Warud"]),
        ("Akola", 20.7002, 77.0082, 30, 7, ["Akot", "Balapur", "Murtizapur", "Patur"]),
    ]

    reports = []
    for dist_name, base_lat, base_lon, total, poor_count, villages in district_configs:
        for i in range(total):
            is_poor = i < poor_count
            sprouted = rng.randint(38, 62) if is_poor else rng.randint(74, 94)
            status = "Failed" if sprouted < 50 else ("Weak / Uneven" if sprouted < 70 else "Healthy")
            lat = base_lat + rng.uniform(-0.08, 0.08)
            lon = base_lon + rng.uniform(-0.08, 0.08)
            reports.append(
                GerminationReport(
                    batch_id="SB2027-001",
                    district=dist_name,
                    village=rng.choice(villages),
                    seeds_tested=100,
                    seeds_sprouted=sprouted,
                    germination_pct=float(sprouted),
                    growth_status=status,
                    lat=lat,
                    lon=lon,
                    geom=f"SRID=4326;POINT({lon} {lat})",
                )
            )
    db.add_all(reports)

    # 6. Sample Alert Logs
    alerts = [
        AlertLog(
            batch_id="SB2027-001",
            channel="WhatsApp",
            recipient_role="officer",
            recipient_phone="+919822000001",
            message="HIGH RISK ALERT: Batch SB2027-001 crossed AI Risk Score 84/100 in Buldhana-Amravati DBSCAN cluster.",
            status="sent_mock",
        ),
        AlertLog(
            batch_id="SB2027-001",
            channel="SMS",
            recipient_role="farmer",
            recipient_phone="+919822000101",
            message="कृषी व्हेरिफाय: पेरणीनंतर ५ वा दिवस! बॅच SB2027-001 साठी १००-बियाणे उगवण चाचणी करा.",
            status="sent_mock",
        ),
    ]
    db.add_all(alerts)

    # 7. Sample Complaint
    db.add(
        ComplaintRecord(
            complaint_code="KV-BUL-2027-001",
            batch_id="SB2027-001",
            farmer_name="Rameshwar Patil",
            district="Buldhana",
            germination_pct=48.0,
            status="Routed to DAO Buldhana",
        )
    )

    await db.commit()
