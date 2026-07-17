import calendar
from datetime import datetime, timedelta

from app.models.task import RecurrenceType, Task


def next_occurrence_date(value: datetime | None, recurrence: RecurrenceType, recurring_day: int | None) -> datetime | None:
    """Return the next due/reminder timestamp while preserving its time and timezone."""
    if value is None or recurrence == RecurrenceType.NONE:
        return value
    if recurrence == RecurrenceType.DAILY:
        return value + timedelta(days=1)
    if recurrence == RecurrenceType.WEEKLY:
        return value + timedelta(days=7)
    year, month = value.year, value.month + 1
    if month == 13:
        year, month = year + 1, 1
    day = min(recurring_day or value.day, calendar.monthrange(year, month)[1])
    return value.replace(year=year, month=month, day=day)


def next_task_from(task: Task) -> Task:
    return Task(
        user_id=task.user_id,
        title=task.title,
        description=task.description,
        category=task.category,
        priority=task.priority,
        due_date=next_occurrence_date(task.due_date, task.recurring, task.recurring_day),
        reminder_time=next_occurrence_date(task.reminder_time, task.recurring, task.recurring_day),
        recurring=task.recurring,
        recurring_day=task.recurring_day,
    )
