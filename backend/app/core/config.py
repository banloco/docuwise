from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # App
    APP_NAME: str = "DocuWise"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "change-me-in-production"

    # CORS
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000"]

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://docuwise:docuwise@localhost:5432/docuwise"

    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_KEY: str = ""
    SUPABASE_ANON_KEY: str = ""

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Claude / Anthropic
    ANTHROPIC_API_KEY: str = ""
    CLAUDE_MODEL: str = "claude-haiku-4-5-20251001"
    CLAUDE_MAX_TOKENS: int = 4096

    # Google Vision (OCR fallback)
    GOOGLE_VISION_API_KEY: str = ""

    # Stripe
    STRIPE_SECRET_KEY: str = ""
    STRIPE_WEBHOOK_SECRET: str = ""
    STRIPE_PUBLISHABLE_KEY: str = ""

    # CinetPay (Mobile Money)
    CINETPAY_API_KEY: str = ""
    CINETPAY_SITE_ID: str = ""

    # Storage (Supabase Storage / S3)
    STORAGE_BUCKET: str = "documents"
    MAX_FILE_SIZE_MB: int = 50
    LOCAL_STORAGE_PATH: str = "/tmp/docuwise_storage"

    # Credits
    FREE_CREDITS_ON_SIGNUP: int = 100
    REFERRAL_CREDITS: int = 50

    # JWT
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
