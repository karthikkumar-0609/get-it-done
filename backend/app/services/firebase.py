import json
from functools import lru_cache

import firebase_admin
from fastapi import HTTPException, status
from firebase_admin import auth, credentials

from app.config import get_settings


@lru_cache
def firebase_app():
    settings = get_settings()
    try:
        return firebase_admin.get_app()
    except ValueError:
        if settings.firebase_credentials_json:
            credential = credentials.Certificate(json.loads(settings.firebase_credentials_json))
        elif settings.firebase_credentials_path:
            credential = credentials.Certificate(settings.firebase_credentials_path)
        else:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Firebase Admin credentials are not configured",
            )
        return firebase_admin.initialize_app(credential)


def verify_bearer_token(authorization: str | None) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bearer token required")
    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bearer token required")
    try:
        firebase_app()
        return auth.verify_id_token(token, check_revoked=True)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired Firebase token")
