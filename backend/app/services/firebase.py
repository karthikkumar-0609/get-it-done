import json
import traceback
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
        print("Initializing Firebase Admin...")

        if settings.firebase_credentials_json:
            print("Using FIREBASE_CREDENTIALS_JSON")
            credential = credentials.Certificate(
                json.loads(settings.firebase_credentials_json)
            )

        elif settings.firebase_credentials_path:
            print("Using FIREBASE_CREDENTIALS_PATH:", settings.firebase_credentials_path)
            credential = credentials.Certificate(
                settings.firebase_credentials_path
            )

        else:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Firebase credentials are not configured",
            )

        app = firebase_admin.initialize_app(credential)

        print("Firebase initialized successfully")
        print("Project:", app.project_id)

        return app


def verify_bearer_token(authorization: str |None) -> dict:

    print("Authorization Header:", authorization)

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Bearer token required"
        )

    token = authorization.removeprefix("Bearer ").strip()

    print("Token Length:", len(token))

    firebase_app()

    try:
        decoded = auth.verify_id_token(
            token,
            check_revoked=True
        )

        print("Decoded UID:", decoded["uid"])

        return decoded

    except Exception as e:

        print("========== FIREBASE VERIFY ERROR ==========")
        traceback.print_exc()
        print(type(e))
        print(e)
        print("==========================================")

        raise HTTPException(
            status_code=401,
            detail=str(e)
        )
