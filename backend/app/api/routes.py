from __future__ import annotations

from fastapi import APIRouter

from app.config import settings
from app.models.save import SaveState
from app.services.content_store import (
    list_story_summaries,
    load_story,
    load_story_card_collection,
)
from app.services.save_store import create_save, get_save, list_saves


router = APIRouter(prefix=settings.api_prefix)


@router.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/story-cards/{collection_id}")
def get_story_cards(collection_id: str):
    return load_story_card_collection(collection_id)


@router.get("/stories")
def get_stories():
    return list_story_summaries()


@router.get("/stories/{story_id}")
def get_story(story_id: str):
    return load_story(story_id)


@router.get("/saves")
def get_saves():
    return list_saves()


@router.post("/saves")
def post_save(payload: SaveState):
    return create_save(payload)


@router.get("/saves/{save_id}")
def read_save(save_id: str):
    return get_save(save_id)

