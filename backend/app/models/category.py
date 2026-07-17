from datetime import datetime, timezone

from beanie import Document
from pydantic import Field
from pymongo import IndexModel


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Category(Document):
    user_id: str = Field(min_length=1)
    name: str = Field(min_length=1, max_length=80)
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)

    class Settings:
        name = "categories"
        indexes = [IndexModel([("user_id", 1), ("name", 1)], unique=True)]
