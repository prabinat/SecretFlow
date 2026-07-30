import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Secret Flow"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./secret_portal.db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-jwt-key-change-in-production-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480
    DEFAULT_TTL: int = 3600
    DEFAULT_SECRET_TYPE: str = "Administrator Password"
    PUBLIC_BRANDING_ENABLED: bool = True
    PUBLIC_BRANDING_TEXT: str = "Need to share passwords securely with clients or team members?"
    PUBLIC_BRANDING_URL: str = "/"

    class Config:
        env_file = ".env"

settings = Settings()
