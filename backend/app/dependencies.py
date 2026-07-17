import asyncio
import time
from collections import defaultdict, deque
from dataclasses import dataclass

from fastapi import Depends, HTTPException, Request, status

from app.config import get_settings
from app.models.user import User, utc_now
from app.services.firebase import verify_bearer_token


@dataclass(frozen=True)
class CurrentUser:
    uid: str
    user: User


class UserRateLimiter:
    """Simple per-process rolling-window limiter. Use an edge limiter for multi-instance deployments."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = asyncio.Lock()

    async def check(self, uid: str) -> None:
        now = time.monotonic()
        limit = get_settings().rate_limit_per_minute
        async with self._lock:
            hits = self._hits[uid]
            while hits and hits[0] <= now - 60:
                hits.popleft()
            if len(hits) >= limit:
                raise HTTPException(status_code=429, detail="Rate limit exceeded. Try again shortly.")
            hits.append(now)


rate_limiter = UserRateLimiter()


async def get_current_user(request: Request) -> CurrentUser:
    claims = verify_bearer_token(request.headers.get("Authorization"))
    uid = claims["uid"]
    await rate_limiter.check(uid)
    user = await User.find_one(User.firebase_uid == uid)
    if user is None:
        email = claims.get("email")
        if not email:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Firebase token has no email claim")
        user = User(
            firebase_uid=uid,
            name=claims.get("name") or email.split("@", 1)[0],
            email=email,
            avatar=claims.get("picture"),
        )
        try:
            await user.insert()
        except Exception:
            # A concurrent first request may have created the same indexed user.
            user = await User.find_one(User.firebase_uid == uid)
            if user is None:
                raise
    else:
        user.name = claims.get("name") or user.name
        user.avatar = claims.get("picture") or user.avatar
        user.updated_at = utc_now()
        await user.save()
    return CurrentUser(uid=uid, user=user)


CurrentUserDependency = Depends(get_current_user)
