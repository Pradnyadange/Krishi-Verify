from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://krishi:krishi_secret@db:5432/krishi_verify"
    jwt_secret: str = "krishi-verify-dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 1440
    ed25519_seed_hex: str = "4b726973686956657269667932303237536565644b6579303030303030303031"
    data_gov_api_key: str = ""
    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    twilio_sms_from: str = "+15550000000"
    whatsapp_from_number: str = "whatsapp:+14155238886"
    officer_alert_phone: str = "+919822000001"
    alert_mock_mode: bool = True

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
