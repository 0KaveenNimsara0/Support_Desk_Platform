from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Application settings loaded strictly from environment (.env)
    DATABASE_URL: str
    JWT_SECRET: str
    COOKIE_SECURE: bool = False
    COOKIE_SAMESITE: str = "lax"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ALLOWED_ORIGIN: str = "http://localhost:5173"

    AI_API_KEY: str = ""
    AI_MODEL: str = ""
    AI_BASE_URL: str = ""
    AI_TIMEOUT_SECONDS: int = 30

    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = ""
    SMTP_USE_TLS: bool = True
    SMTP_TIMEOUT_SECONDS: int = 15
    FRONTEND_BASE_URL: str = "http://localhost:5173"
    NOTIFICATION_WORKER_POLL_SECONDS: float = 2
    LOG_LEVEL: str = "INFO"

    # Environment file configuration
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def sync_database_url(self) -> str:
        """
        SQLAlchemy 2.0 + psycopg3 compatibility:
        Converts 'postgresql://' prefix to 'postgresql+psycopg://' if present.
        """
        url = self.DATABASE_URL
        if url.startswith("postgresql://"):
            return url.replace("postgresql://", "postgresql+psycopg://", 1)
        return url


# Singleton instance of settings
settings = Settings()
