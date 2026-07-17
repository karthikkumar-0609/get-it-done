from collections import Counter
from datetime import date, datetime, time, timedelta, timezone

from fastapi import APIRouter, Query

from app.dependencies import CurrentUser, CurrentUserDependency
from app.models.task import Task, TaskStatus
from app.schemas import DashboardStats

router = APIRouter(prefix="/stats", tags=["statistics"])


@router.get("/dashboard", response_model=DashboardStats)
async def dashboard_stats(
    current: CurrentUser = CurrentUserDependency,
    completed_from: datetime | None = Query(default=None),
    completed_to: datetime | None = Query(default=None),
) -> DashboardStats:
    now = datetime.now(timezone.utc)
    day_start = datetime.combine(now.date(), time.min, tzinfo=timezone.utc)
    all_tasks = await Task.find(Task.user_id == current.uid).to_list()
    completed = [task for task in all_tasks if task.status == TaskStatus.COMPLETED and task.completed_at]
    ranged = [task for task in completed if (not completed_from or task.completed_at >= completed_from) and (not completed_to or task.completed_at <= completed_to)]
    overdue = sum(task.status == TaskStatus.PENDING and task.due_date is not None and task.due_date < now for task in all_tasks)
    due_today = sum(task.due_date is not None and day_start <= task.due_date < day_start + timedelta(days=1) for task in all_tasks)

    completion_days = {task.completed_at.date() for task in ranged if task.completed_at}
    streak = 0
    cursor = now.date()
    while cursor in completion_days:
        streak += 1
        cursor -= timedelta(days=1)
    durations = [(task.completed_at - task.created_at).total_seconds() for task in ranged if task.completed_at]
    on_time = sum(task.due_date is not None and task.completed_at <= task.due_date for task in ranged)
    late = sum(task.due_date is not None and task.completed_at > task.due_date for task in ranged)
    weekdays = Counter(task.completed_at.strftime("%A") for task in ranged if task.completed_at)
    categories = Counter(task.category for task in ranged if task.category)
    return DashboardStats(
        total_tasks=len(all_tasks),
        pending_tasks=sum(task.status == TaskStatus.PENDING for task in all_tasks),
        completed_tasks=len(completed),
        overdue_tasks=overdue,
        due_today=due_today,
        completion_streak_days=streak,
        average_completion_seconds=(sum(durations) / len(durations)) if durations else None,
        on_time_count=on_time,
        late_count=late,
        no_due_date_count=len(ranged) - on_time - late,
        most_productive_day=weekdays.most_common(1)[0][0] if weekdays else None,
        most_productive_category=categories.most_common(1)[0][0] if categories else None,
    )
