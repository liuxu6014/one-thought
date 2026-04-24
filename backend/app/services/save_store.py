from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone

from fastapi import HTTPException

from app.config import SAVE_DIR
from app.models.save import SaveState, SavedGame


def _ensure_save_dir() -> None:
    SAVE_DIR.mkdir(parents=True, exist_ok=True)


def list_saves() -> list[SavedGame]:
    _ensure_save_dir()
    saves: list[SavedGame] = []
    for path in sorted(SAVE_DIR.glob("*.json"), reverse=True):
        with path.open("r", encoding="utf-8") as file:
            saves.append(SavedGame.model_validate(json.load(file)))
    return saves


def create_save(payload: SaveState) -> SavedGame:
    _ensure_save_dir()
    save = SavedGame(
        id=str(uuid.uuid4()),
        updatedAt=datetime.now(timezone.utc),
        **payload.model_dump(),
    )
    path = SAVE_DIR / f"{save.id}.json"
    with path.open("w", encoding="utf-8") as file:
        json.dump(save.model_dump(mode="json"), file, ensure_ascii=False, indent=2)
    return save


def get_save(save_id: str) -> SavedGame:
    path = SAVE_DIR / f"{save_id}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Save {save_id} not found")
    with path.open("r", encoding="utf-8") as file:
        return SavedGame.model_validate(json.load(file))

