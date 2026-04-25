import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
STORIES_DIR = ROOT / "content" / "stories"
SEASON_FILE = ROOT / "content" / "story_cards" / "season-01.json"
BLUEPRINT_FILE = ROOT / "content" / "story_blueprints" / "identity-pool-40.json"


def test_story_pool_targets_are_present() -> None:
    story_files = sorted(STORIES_DIR.glob("*.json"))
    assert len(story_files) >= 10

    season = json.loads(SEASON_FILE.read_text(encoding="utf-8"))
    playable = [story for story in season["stories"] if story["status"] == "playable"]
    assert len(playable) >= 10

    blueprints = json.loads(BLUEPRINT_FILE.read_text(encoding="utf-8"))
    assert len(blueprints["stories"]) == 40
