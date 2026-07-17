from datetime import datetime, timezone

from beanie import Document, Indexed
from pydantic import EmailStr, Field


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class User(Document):
    firebase_uid: Indexed(str, unique=True)
    name: str = Field(min_length=1, max_length=200)
    email: EmailStr
    avatar: str | None = Field(default=None, max_length=2048)
    theme: str = Field(default="system", pattern="^(light|dark|system)$")
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)

    class Settings:
        name = "users"
