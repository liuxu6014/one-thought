from __future__ import annotations

import sys
from pathlib import Path


APP_ROOT = Path(__file__).resolve().parents[2]
if str(APP_ROOT) not in sys.path:
    sys.path.insert(0, str(APP_ROOT))

from app.services.content_store import validate_content


def main() -> None:
    summary = validate_content()
    print(f"Validated {summary['stories']} stories and {summary['story_cards']} story cards.")


if __name__ == "__main__":
    main()
