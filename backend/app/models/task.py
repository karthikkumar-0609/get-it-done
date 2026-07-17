from datetime import datetime, timezone
from enum import StrEnum

from beanie import Document
from pydantic import Field, field_validator, model_validator
from pymongo import IndexModel


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class TaskStatus(StrEnum):
    PENDING = "pending"
    COMPLETED = "completed"


class Priority(StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class RecurrenceType(StrEnum):
    NONE = "none"
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"


class Task(Document):
    user_id: str = Field(min_length=1)
    title: str = Field(min_length=1, max_length=300)
    description: str | None = Field(default=None, max_length=10_000)
    category: str | None = Field(default=None, max_length=80)
    priority: Priority = Priority.MEDIUM
    due_date: datetime | None = None
    reminder_time: datetime | None = None
    status: TaskStatus = TaskStatus.PENDING
    recurring: RecurrenceType = RecurrenceType.NONE
    recurring_day: int | None = None
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)
    completed_at: datetime | None = None

    @field_validator("title")
    @classmethod
    def strip_title(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("title cannot be blank")
        return value

    @model_validator(mode="after")
    def validate_recurrence(self):
        if self.recurring == RecurrenceType.WEEKLY and not (self.recurring_day is not None and 0 <= self.recurring_day <= 6):
            raise ValueError("weekly recurrence requires recurring_day from 0 to 6")
        if self.recurring == RecurrenceType.MONTHLY and not (self.recurring_day is not None and 1 <= self.recurring_day <= 31):
            raise ValueError("monthly recurrence requires recurring_day from 1 to 31")
        if self.recurring in (RecurrenceType.NONE, RecurrenceType.DAILY) and self.recurring_day is not None:
            raise ValueError("recurring_day is only valid for weekly or monthly recurrence")
        return self

    class Settings:
        name = "tasks"
        indexes = [
            IndexModel([("user_id", 1), ("due_date", 1)]),
            IndexModel([("user_id", 1), ("status", 1)]),
            IndexModel([("user_id", 1), ("category", 1)]),
            IndexModel([("user_id", 1), ("completed_at", -1)]),
        ]
