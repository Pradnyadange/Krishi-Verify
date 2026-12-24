from datetime import datetime, timedelta
import httpx
from app.config import settings

DISTRICTS = [
    {"name": "Buldhana", "lat": 20.5313, "lon": 76.1844},
    {"name": "Amravati", "lat": 20.9320, "lon": 77.7523},
    {"name": "Akola", "lat": 20.7002, "lon": 77.0082},
]

_mandi_cache: dict = {"data": None, "expires_at": datetime.min}

FALLBACK_MANDI = [
    {"district": "Buldhana", "market": "Khamgaon", "commodity": "Soyabean", "modal_price": 7280, "min_price": 7100, "max_price": 7410, "unit": "INR/Quintal", "source": "offline_cache"},
    {"district": "Amravati", "market": "Amravati APMC", "commodity": "Soyabean", "modal_price": 7340, "min_price": 7150, "max_price": 7420, "unit": "INR/Quintal", "source": "offline_cache"},
    {"district": "Akola", "market": "Akola APMC", "commodity": "Soyabean", "modal_price": 7210, "min_price": 7100, "max_price": 7360, "unit": "INR/Quintal", "source": "offline_cache"},
    {"district": "Wardha", "market": "Wardha APMC", "commodity": "Soyabean", "modal_price": 7390, "min_price": 7200, "max_price": 7420, "unit": "INR/Quintal", "source": "offline_cache"},
]


async def fetch_mandi_prices() -> dict:
    now = datetime.utcnow()
    if _mandi_cache["data"] and now < _mandi_cache["expires_at"]:
        return _mandi_cache["data"]

    if settings.data_gov_api_key:
        url = (
            "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070"
            f"?api-key={settings.data_gov_api_key}&format=json"
            "&filters[state]=Maharashtra&filters[commodity]=Soyabean&limit=50"
        )
        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                resp = await client.get(url)
                if resp.status_code == 200:
                    records = resp.json().get("records", [])
                    target_districts = {"Buldhana", "Amravati", "Akola", "Wardha"}
                    filtered = [
                        {
                            "district": r.get("district", ""),
                            "market": r.get("market", ""),
                            "commodity": r.get("commodity", "Soyabean"),
                            "modal_price": int(float(r.get("modal_price", 7250))),
                            "min_price": int(float(r.get("min_price", 7100))),
                            "max_price": int(float(r.get("max_price", 7420))),
                            "unit": "INR/Quintal",
                            "source": "data.gov.in",
                        }
                        for r in records
                        if r.get("district") in target_districts
                    ]
                    if filtered:
                        result = {"prices": filtered[:4], "cached": False, "updated_at": now.isoformat()}
                        _mandi_cache["data"] = result
                        _mandi_cache["expires_at"] = now + timedelta(minutes=30)
                        return result
        except Exception:
            pass

    result = {"prices": FALLBACK_MANDI, "cached": True, "updated_at": now.isoformat()}
    _mandi_cache["data"] = result
    _mandi_cache["expires_at"] = now + timedelta(minutes=10)
    return result


async def fetch_vidarbha_weather() -> dict:
    url = (
        "https://api.open-meteo.com/v1/forecast"
        "?latitude=20.5313,20.9320,20.7002"
        "&longitude=76.1844,77.7523,77.0082"
        "&daily=precipitation_sum,temperature_2m_max"
        "&past_days=14&forecast_days=7&timezone=Asia/Kolkata"
    )
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                payload = resp.json()
                items = payload if isinstance(payload, list) else [payload]
                summaries = []
                for idx, d in enumerate(DISTRICTS):
                    daily = items[idx].get("daily", {}) if idx < len(items) else {}
                    precip = daily.get("precipitation_sum", [])
                    temps = daily.get("temperature_2m_max", [])
                    hist_rain = round(sum(p or 0 for p in precip[:14]), 1)
                    forecast_rain = round(sum(p or 0 for p in precip[14:]), 1)
                    avg_temp = round(sum(t or 30 for t in temps[:14]) / max(len(temps[:14]), 1), 1)
                    summaries.append({
                        "district": d["name"],
                        "lat": d["lat"],
                        "lon": d["lon"],
                        "rainfall_14d_mm": hist_rain,
                        "forecast_7d_mm": forecast_rain,
                        "avg_max_temp_c": avg_temp,
                        "drought_stress": hist_rain < 20.0,
                        "assessment": "Normal Monsoon" if hist_rain >= 20.0 else "Low Rainfall",
                        "source": "open-meteo",
                    })
                return {"districts": summaries, "drought_detected": any(s["drought_stress"] for s in summaries)}
    except Exception:
        pass

    return {
        "districts": [
            {"district": "Buldhana", "lat": 20.5313, "lon": 76.1844, "rainfall_14d_mm": 64.2, "forecast_7d_mm": 28.5, "avg_max_temp_c": 31.2, "drought_stress": False, "assessment": "Normal Monsoon", "source": "fallback"},
            {"district": "Amravati", "lat": 20.9320, "lon": 77.7523, "rainfall_14d_mm": 71.8, "forecast_7d_mm": 32.0, "avg_max_temp_c": 30.8, "drought_stress": False, "assessment": "Normal Monsoon", "source": "fallback"},
            {"district": "Akola", "lat": 20.7002, "lon": 77.0082, "rainfall_14d_mm": 58.4, "forecast_7d_mm": 22.1, "avg_max_temp_c": 31.9, "drought_stress": False, "assessment": "Normal Monsoon", "source": "fallback"},
        ],
        "drought_detected": False,
    }
