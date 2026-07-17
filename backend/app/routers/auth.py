from fastapi import APIRouter

from app.dependencies import CurrentUser, CurrentUserDependency
from app.models.user import utc_now
from app.schemas import UserOut, UserPreferencesUpdate

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.get("/me", response_model=UserOut)
async def get_me(current: CurrentUser = CurrentUserDependency) -> UserOut:
    return UserOut.model_validate(current.user)


@router.patch("/me", response_model=UserOut)
async def update_preferences(
    payload: UserPreferencesUpdate, current: CurrentUser = CurrentUserDependency
) -> UserOut:
    current.user.theme = payload.theme
    current.user.updated_at = utc_now()
    await current.user.save()
    return UserOut.model_validate(current.user)
