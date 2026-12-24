# Krishi Verify

Offline-first agricultural seed verification, role-based pilot tracking, and regional quality monitoring platform for **Vidarbha, Maharashtra** (Buldhana, Amravati, Akola).

## Quick Start (Docker Compose)

1. Copy `.env.example` to `.env` (optional: add `DATA_GOV_API_KEY` and Twilio keys; `ALERT_MOCK_MODE=true` works out of the box):
   ```bash
   cp .env.example .env
   ```
2. Start PostGIS, FastAPI, and Next.js in one command:
   ```bash
   docker compose up --build
   ```
3. Open:
   - **Frontend**: http://localhost:3000
   - **Backend API Docs**: http://localhost:8000/docs

## Pre-Seeded Demo Data
- **Batch ID**: `SB2027-001` (Soybean JS-335, 120 farmer reports across Buldhana 32% poor, Amravati 26% poor, Akola 24% poor)
- **Pilot Network**: 3 FPOs, 12 Retailers, sample WhatsApp/SMS alert logs, and cached Mandi prices.
- **Role Dashboards**: `/login` → `/farmer`, `/retailer`, `/fpo`, `/officer`
