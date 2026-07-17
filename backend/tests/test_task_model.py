import pytest
from pydantic import ValidationError

from app.models.task import RecurrenceType, Task


def test_weekly_task_requires_weekday():
    with pytest.raises(ValidationError, match="weekly recurrence"):
        Task(user_id="uid", title="Exercise", recurring=RecurrenceType.WEEKLY)


def test_empty_title_is_rejected():
    with pytest.raises(ValidationError, match="title cannot be blank"):
        Task(user_id="uid", title="   ")
