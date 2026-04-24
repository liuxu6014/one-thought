from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from fastapi import HTTPException

from app.config import CONTENT_DIR, settings
from app.models.content import Story, StoryCardCollection, StorySummary


STORIES_DIR = CONTENT_DIR / "stories"
STORY_CARDS_DIR = CONTENT_DIR / "story_cards"


def _load_json(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


@lru_cache(maxsize=1)
def load_story_card_collection(
    collection_id: str = settings.default_story_card_collection,
) -> StoryCardCollection:
    path = STORY_CARDS_DIR / f"{collection_id}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Story card collection {collection_id} not found")
    return StoryCardCollection.model_validate(_load_json(path))


@lru_cache(maxsize=32)
def load_story(story_id: str) -> Story:
    path = STORIES_DIR / f"{story_id}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Story {story_id} not found")
    return Story.model_validate(_load_json(path))


def list_story_summaries() -> list[StorySummary]:
    stories: list[StorySummary] = []
    for path in sorted(STORIES_DIR.glob("*.json")):
        story = Story.model_validate(_load_json(path))
        stories.append(
            StorySummary(
                id=story.id,
                title=story.title,
                domain=story.domain,
                role=story.role,
                level=story.level,
                moldPrimary=story.moldPrimary,
                summary=story.summary,
                estimatedMinutes=story.estimatedMinutes,
            )
        )
    return stories


def validate_content() -> dict[str, int]:
    story_count = 0
    card_count = 0

    for path in sorted(STORIES_DIR.glob("*.json")):
        Story.model_validate(_load_json(path))
        story_count += 1

    for path in sorted(STORY_CARDS_DIR.glob("*.json")):
        collection = StoryCardCollection.model_validate(_load_json(path))
        card_count += len(collection.stories)

    return {"stories": story_count, "story_cards": card_count}

