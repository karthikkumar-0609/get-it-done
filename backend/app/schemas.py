from datetime import date, datetime

from beanie import PydanticObjectId
from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models.task import Priority, RecurrenceType, TaskStatus


class APIModel(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


class CategoryCreate(APIModel):
    name: str = Field(min_length=1, max_length=80)


class CategoryOut(APIModel):
    id: PydanticObjectId
    name: str
    created_at: datetime
    updated_at: datetime


class TaskFields(APIModel):
    title: str = Field(min_length=1, max_length=300)
    description: str | None = Field(default=None, max_length=10_000)
    category: str | None = Field(default=None, max_length=80)
    priority: Priority = Priority.MEDIUM
    due_date: datetime | None = None
    reminder_time: datetime | None = None
    recurring: RecurrenceType = RecurrenceType.NONE
    recurring_day: int | None = None

    @model_validator(mode="after")
    def validate_reminder(self):
        if self.reminder_time and not self.due_date:
            # Absolute reminders are allowed without a due date, so this is deliberately valid.
            return self
        return self


class TaskCreate(TaskFields):
    pass


class TaskUpdate(APIModel):
    title: str | None = Field(default=None, min_length=1, max_length=300)
    description: str | None = Field(default=None, max_length=10_000)
    category: str | None = Field(default=None, max_length=80)
    priority: Priority | None = None
    due_date: datetime | None = None
    reminder_time: datetime | None = None
    status: TaskStatus | None = None
    recurring: RecurrenceType | None = None
    recurring_day: int | None = None


class TaskOut(APIModel):
    id: PydanticObjectId
    title: str
    description: str | None
    category: str | None
    priority: Priority
    due_date: datetime | None
    reminder_time: datetime | None
    status: TaskStatus
    recurring: RecurrenceType
    recurring_day: int | None
    created_at: datetime
    updated_at: datetime
    completed_at: datetime | None
    is_overdue: bool


class CompletionOut(APIModel):
    task: TaskOut
    next_task: TaskOut | None = None


class UserOut(APIModel):
    id: PydanticObjectId
    firebase_uid: str
    name: str
    email: str
    avatar: str | None
    theme: str


class UserPreferencesUpdate(APIModel):
    theme: str = Field(pattern="^(light|dark|system)$")


class DashboardStats(APIModel):
    total_tasks: int
    pending_tasks: int
    completed_tasks: int
    overdue_tasks: int
    due_today: int
    completion_streak_days: int
    average_completion_seconds: float | None
    on_time_count: int
    late_count: int
    no_due_date_count: int
    most_productive_day: str | None
    most_productive_category: str | None
