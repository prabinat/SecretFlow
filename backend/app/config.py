import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Secure Secret Portal"
    OTS_EMAIL: str = os.getenv("OTS_EMAIL", "")
    OTS_API_KEY: str = os.getenv("OTS_API_KEY", "")
    OTS_API_URL: str = os.getenv("OTS_API_URL", "https://eu.onetimesecret.com/api/v1")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./secret_portal.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-jwt-key-change-in-production-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480
    DEFAULT_TTL: int = 3600
    DEFAULT_SECRET_TYPE: str = "Administrator Password"

    class Config:
        env_file = ".env"

settings = Settings()
