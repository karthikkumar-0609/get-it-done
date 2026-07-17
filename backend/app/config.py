from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


def parse_origins(value: object) -> list[str]:
    if isinstance(value, str):
        return [origin.strip().rstrip("/") for origin in value.split(",") if origin.strip()]
    return list(value) if isinstance(value, list) else []


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_database: str = "todolist"
    allowed_origins_raw: str = Field(default="http://localhost:5173", validation_alias="ALLOWED_ORIGINS")
    firebase_credentials_json: str | None = None
    firebase_credentials_path: str | None = None
    rate_limit_per_minute: int = Field(default=100, ge=1, le=10_000)

    @property
    def allowed_origins(self) -> list[str]:
        return parse_origins(self.allowed_origins_raw)


@lru_cache
def get_settings() -> Settings:
    return Settings()
