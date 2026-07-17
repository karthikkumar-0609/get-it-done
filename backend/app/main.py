import logging
from contextlib import asynccontextmanager

from beanie import init_beanie
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient

from app.config import get_settings
from app.models import Category, Task, User
from app.routers import auth, categories, stats, tasks

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    client = AsyncIOMotorClient(settings.mongodb_uri, tz_aware=True)
    await init_beanie(database=client[settings.mongodb_database], document_models=[User, Category, Task])
    app.state.mongodb_client = client
    logger.info("MongoDB models initialized")
    try:
        yield
    finally:
        client.close()


settings = get_settings()
app = FastAPI(
    title="To-do List API",
    version="1.0.0",
    description="Firebase-protected task, category, and dashboard APIs.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(auth.router)
app.include_router(tasks.router)
app.include_router(categories.router)
app.include_router(stats.router)


@app.get("/health", tags=["health"])
async def health() -> dict[str, str]:
    return {"status": "ok"}
