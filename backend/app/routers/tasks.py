import re
from datetime import date, datetime, time, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, HTTPException, Query, status

from app.dependencies import CurrentUser, CurrentUserDependency
from app.models.task import Priority, RecurrenceType, Task, TaskStatus
from app.schemas import CompletionOut, TaskCreate, TaskOut, TaskUpdate
from app.services.recurrence import next_task_from

router = APIRouter(prefix="/tasks", tags=["tasks"])


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def task_out(task: Task) -> TaskOut:
    now = utc_now()
    due_date = task.due_date
    is_overdue = task.status == TaskStatus.PENDING and due_date is not None and due_date < now
    return TaskOut(
        id=task.id,
        title=task.title,
        description=task.description,
        category=task.category,
        priority=task.priority,
        due_date=due_date,
        reminder_time=task.reminder_time,
        status=task.status,
        recurring=task.recurring,
        recurring_day=task.recurring_day,
        created_at=task.created_at,
        updated_at=task.updated_at,
        completed_at=task.completed_at,
        is_overdue=is_overdue,
    )


async def owned_task(task_id: str, user_id: str) -> Task:
    task = await Task.get(task_id)
    if task is None or task.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


@router.get("", response_model=list[TaskOut])
async def list_tasks(
    current: CurrentUser = CurrentUserDependency,
    status_filter: TaskStatus | None = Query(default=None, alias="status"),
    search: str | None = Query(default=None, max_length=300),
    category: str | None = Query(default=None, max_length=80),
    priority: Priority | None = None,
    due: Literal["today", "upcoming", "overdue"] | None = None,
    due_from: datetime | None = None,
    due_to: datetime | None = None,
    limit: int = Query(default=100, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[TaskOut]:
    now = utc_now()
    query: dict = {"user_id": current.uid}
    if status_filter:
        query["status"] = status_filter.value
    if category:
        query["category"] = category
    if priority:
        query["priority"] = priority.value
    if search:
        escaped = re.escape(search.strip())
        query["$or"] = [{"title": {"$regex": escaped, "$options": "i"}}, {"description": {"$regex": escaped, "$options": "i"}}]
    due_query: dict = {}
    if due == "overdue":
        query["status"] = TaskStatus.PENDING.value
        due_query["$lt"] = now
    elif due == "today":
        start = datetime.combine(now.date(), time.min, tzinfo=timezone.utc)
        due_query.update({"$gte": start, "$lt": start + timedelta(days=1)})
    elif due == "upcoming":
        due_query["$gte"] = now
    if due_from:
        due_query["$gte"] = due_from
    if due_to:
        due_query["$lte"] = due_to
    if due_query:
        query["due_date"] = due_query
    tasks = await Task.find(query).sort("due_date", "-created_at").skip(offset).limit(limit).to_list()
    return [task_out(task) for task in tasks]


@router.post("", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
async def create_task(payload: TaskCreate, current: CurrentUser = CurrentUserDependency) -> TaskOut:
    task = Task(user_id=current.uid, **payload.model_dump())
    await task.insert()
    return task_out(task)


@router.get("/{task_id}", response_model=TaskOut)
async def get_task(task_id: str, current: CurrentUser = CurrentUserDependency) -> TaskOut:
    return task_out(await owned_task(task_id, current.uid))


@router.patch("/{task_id}", response_model=TaskOut)
async def update_task(task_id: str, payload: TaskUpdate, current: CurrentUser = CurrentUserDependency) -> TaskOut:
    task = await owned_task(task_id, current.uid)
    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        return task_out(task)
    if updates.get("title") is not None:
        updates["title"] = updates["title"].strip()
        if not updates["title"]:
            raise HTTPException(status_code=422, detail="title cannot be blank")
    if updates.get("status") == TaskStatus.PENDING:
        updates["completed_at"] = None
    elif updates.get("status") == TaskStatus.COMPLETED and task.status != TaskStatus.COMPLETED:
        updates["completed_at"] = utc_now()
    updates["updated_at"] = utc_now()
    # Validate recurrence and all other cross-field constraints using the full proposed document.
    candidate = Task.model_validate({**task.model_dump(), **updates})
    for field, value in candidate.model_dump(exclude={"id"}).items():
        setattr(task, field, value)
    await task.save()
    return task_out(task)


@router.patch("/{task_id}/complete", response_model=CompletionOut)
async def complete_task(task_id: str, current: CurrentUser = CurrentUserDependency) -> CompletionOut:
    task = await owned_task(task_id, current.uid)
    if task.status == TaskStatus.COMPLETED:
        return CompletionOut(task=task_out(task))
    task.status = TaskStatus.COMPLETED
    task.completed_at = task.updated_at = utc_now()
    await task.save()
    next_task = None
    if task.recurring != RecurrenceType.NONE:
        next_task = next_task_from(task)
        await next_task.insert()
    return CompletionOut(task=task_out(task), next_task=task_out(next_task) if next_task else None)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(task_id: str, current: CurrentUser = CurrentUserDependency) -> None:
    task = await owned_task(task_id, current.uid)
    await task.delete()
