from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[1]
CONTENT_DIR = BACKEND_DIR / "content"
SAVE_DIR = BACKEND_DIR / "data" / "saves"


@dataclass(frozen=True)
class Settings:
    app_name: str = "one-thought API"
    api_prefix: str = "/api"
    default_story_card_collection: str = "season-01"


settings = Settings()
