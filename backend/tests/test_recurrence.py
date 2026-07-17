from datetime import datetime, timezone

from app.models.task import RecurrenceType
from app.services.recurrence import next_occurrence_date


def test_monthly_31st_uses_last_day_of_short_month():
    value = datetime(2026, 1, 31, 9, 30, tzinfo=timezone.utc)
    assert next_occurrence_date(value, RecurrenceType.MONTHLY, 31) == datetime(2026, 2, 28, 9, 30, tzinfo=timezone.utc)


def test_daily_recurrence_preserves_time_and_timezone():
    value = datetime(2026, 6, 30, 9, 15, tzinfo=timezone.utc)
    assert next_occurrence_date(value, RecurrenceType.DAILY, None) == datetime(2026, 7, 1, 9, 15, tzinfo=timezone.utc)
