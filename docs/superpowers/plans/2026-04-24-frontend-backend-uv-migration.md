# Frontend Backend UV Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the project to `frontend/` and `backend/`, relocate all content and save data under `backend/`, and switch backend execution to `uv` without changing product behavior.

**Architecture:** Keep the frontend as an independent Vite app under `frontend/`. Make the backend self-contained under `backend/`, with content and save data resolved relative to the backend root. Preserve root-level convenience scripts as thin wrappers.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, FastAPI, Pydantic, Python, uv

---

### Task 1: Add backend path-resolution regression tests

**Files:**
- Create: `backend/tests/test_config_paths.py`
- Modify: `backend/pyproject.toml`

- [ ] **Step 1: Write the failing test**

```python
from app.config import BACKEND_DIR, CONTENT_DIR, SAVE_DIR


def test_backend_paths_point_inside_backend_directory() -> None:
    assert BACKEND_DIR.name == "backend"
    assert CONTENT_DIR == BACKEND_DIR / "content"
    assert SAVE_DIR == BACKEND_DIR / "data" / "saves"
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
uv run --directory backend pytest backend/tests/test_config_paths.py -q
```

Expected: fail because the test file and/or `pytest` support do not exist yet.

- [ ] **Step 3: Add minimal test support**

```toml
[dependency-groups]
dev = [
  "pytest>=8.3.0,<9.0.0",
]
```

- [ ] **Step 4: Run test to verify it still fails for the correct reason**

Run:

```bash
uv sync --directory backend
uv run --directory backend pytest backend/tests/test_config_paths.py -q
```

Expected: fail because `app.config` still resolves paths from the old layout.

- [ ] **Step 5: Commit**

```bash
git add backend/pyproject.toml backend/tests/test_config_paths.py
git commit -m "test: add backend path regression coverage"
```

### Task 2: Restructure directories and fix backend path resolution

**Files:**
- Create: `frontend/`
- Create: `backend/`
- Create: `backend/content/`
- Create: `backend/data/saves/`
- Modify: `backend/app/config.py`
- Modify: `backend/app/services/content_store.py`
- Modify: `backend/app/services/save_store.py`
- Modify: `backend/app/scripts/validate_content.py`
- Delete: `apps/web/`
- Delete: `apps/api/`
- Delete: `content/`
- Delete: `data/`

- [ ] **Step 1: Move the existing project directories into the new layout**

```text
apps/web  -> frontend
apps/api  -> backend
content   -> backend/content
data      -> backend/data
```

- [ ] **Step 2: Update backend config to resolve paths from `backend/`**

```python
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[2]
CONTENT_DIR = BACKEND_DIR / "content"
SAVE_DIR = BACKEND_DIR / "data" / "saves"
```

- [ ] **Step 3: Keep content and save services aligned with the new path model**

```python
STORIES_DIR = CONTENT_DIR / "stories"
STORY_CARDS_DIR = CONTENT_DIR / "story_cards"
```

- [ ] **Step 4: Run the regression test and content validation**

Run:

```bash
uv run --directory backend pytest backend/tests/test_config_paths.py -q
uv run --directory backend python app/scripts/validate_content.py
```

Expected: both commands pass.

- [ ] **Step 5: Commit**

```bash
git add frontend backend
git commit -m "refactor: move project to frontend backend layout"
```

### Task 3: Switch backend command execution to uv and update root scripts

**Files:**
- Modify: `package.json`
- Modify: `.gitignore`
- Create: `backend/uv.lock`

- [ ] **Step 1: Update root scripts to call `frontend/` and `backend/`**

```json
{
  "scripts": {
    "dev:web": "npm --prefix frontend run dev",
    "build:web": "npm --prefix frontend run build",
    "lint:web": "npm --prefix frontend run lint",
    "dev:api": "uv run --directory backend python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000",
    "check:api": "uv run --directory backend python -m compileall app",
    "test:content": "uv run --directory backend python app/scripts/validate_content.py"
  }
}
```

- [ ] **Step 2: Extend ignore rules for the new layout**

```gitignore
frontend/node_modules/
frontend/dist/
frontend/.vite/
backend/.venv/
backend/.pytest_cache/
backend/.mypy_cache/
backend/.ruff_cache/
backend/data/saves/
```

- [ ] **Step 3: Generate the uv lockfile**

Run:

```bash
uv sync --directory backend
```

Expected: `backend/uv.lock` is created.

- [ ] **Step 4: Verify root-level backend commands**

Run:

```bash
npm run check:api
npm run test:content
```

Expected: both commands pass through `uv`.

- [ ] **Step 5: Commit**

```bash
git add package.json .gitignore backend/uv.lock
git commit -m "build: switch backend commands to uv"
```

### Task 4: Update documentation to match the new structure

**Files:**
- Modify: `README.md`
- Modify: `docs/one-thought-execution-plan.md`
- Modify: `docs/superpowers/specs/2026-04-24-frontend-backend-uv-migration-design.md`

- [ ] **Step 1: Replace old paths and commands in the README**

```text
apps/web  -> frontend
apps/api  -> backend
python -m pip install -e apps/api -> uv sync --directory backend
python -m uvicorn ... --app-dir apps/api -> uv run --directory backend python -m uvicorn ...
```

- [ ] **Step 2: Update the execution plan document to use the new directory layout**

```text
apps/web -> frontend
apps/api -> backend
content/ -> backend/content/
data/    -> backend/data/
```

- [ ] **Step 3: Make the migration spec reflect completed intent without stale examples**

```text
Keep examples consistent with frontend/backend and uv-based commands.
```

- [ ] **Step 4: Verify stale references are gone**

Run:

```bash
rg -n "apps/web|apps/api|pip install -e apps/api|--app-dir apps/api" README.md docs package.json
```

Expected: no results.

- [ ] **Step 5: Commit**

```bash
git add README.md docs
git commit -m "docs: update layout and uv workflow docs"
```

### Task 5: Final verification and API smoke test

**Files:**
- Verify only

- [ ] **Step 1: Verify frontend build and lint**

Run:

```bash
npm run build:web
npm run lint:web
```

Expected: both pass.

- [ ] **Step 2: Verify backend compile and content checks**

Run:

```bash
npm run check:api
npm run test:content
uv run --directory backend pytest backend/tests/test_config_paths.py -q
```

Expected: all pass.

- [ ] **Step 3: Run API smoke test**

Run:

```bash
uv run --directory backend python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Then verify:

```bash
curl http://127.0.0.1:8000/api/health
curl http://127.0.0.1:8000/api/stories
curl http://127.0.0.1:8000/api/story-cards/season-01
```

Expected: health returns `{"status":"ok"}` and content endpoints return JSON payloads.

- [ ] **Step 4: Confirm the migrated save data is readable**

Run:

```bash
curl http://127.0.0.1:8000/api/saves
```

Expected: the list includes migrated save JSON files from `backend/data/saves/`.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: verify frontend backend uv migration"
```
