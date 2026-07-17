from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, status
from pymongo.errors import DuplicateKeyError

from app.dependencies import CurrentUser, CurrentUserDependency
from app.models.category import Category
from app.models.task import Task
from app.schemas import CategoryCreate, CategoryOut

router = APIRouter(prefix="/categories", tags=["categories"])


@router.get("", response_model=list[CategoryOut])
async def list_categories(current: CurrentUser = CurrentUserDependency) -> list[CategoryOut]:
    categories = await Category.find(Category.user_id == current.uid).sort("name").to_list()
    return [CategoryOut.model_validate(category) for category in categories]


@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
async def create_category(payload: CategoryCreate, current: CurrentUser = CurrentUserDependency) -> CategoryOut:
    category = Category(user_id=current.uid, name=payload.name.strip())
    try:
        await category.insert()
    except DuplicateKeyError:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Category already exists")
    return CategoryOut.model_validate(category)


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(category_id: str, current: CurrentUser = CurrentUserDependency) -> None:
    category = await Category.get(category_id)
    if category is None or category.user_id != current.uid:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    await Task.find(Task.user_id == current.uid, Task.category == category.name).update({"$set": {"category": None, "updated_at": datetime.now(timezone.utc)}})
    await category.delete()
