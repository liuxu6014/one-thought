# Story Pool Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand one-thought content into 10 fully playable stories plus 40 structured blueprints for the remaining identity pool.

**Architecture:** Keep the current `Story` schema unchanged for playable content. Add the new complete stories under `backend/content/stories/`, refresh `backend/content/story_cards/season-01.json` to expose 10 playable entries, and add a separate `story_blueprints` JSON file for the remaining 40 identities.

**Tech Stack:** JSON content files, FastAPI content validation, pytest, Python

---

### Task 1: Add regression tests for the expanded content target

**Files:**
- Create: `backend/tests/test_story_pool_expansion.py`

- [ ] **Step 1: Write the failing test**

```python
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
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```bash
uv run --directory backend python -m pytest tests/test_story_pool_expansion.py -q
```

Expected: fail because there are only 3 complete stories and no blueprint file yet.

- [ ] **Step 3: Re-run after implementation**

Run:

```bash
uv run --directory backend python -m pytest tests/test_story_pool_expansion.py -q
```

Expected: pass.

### Task 2: Create the 7 additional complete stories needed to reach 10 playable stories total

**Files:**
- Create: `backend/content/stories/*.json`
- Modify: existing `backend/content/stories/*.json` only if needed for consistency

- [ ] **Step 1: Add full stories for the new identities**

Required story ids:

```text
safety-vice-mayor
county-ndrc-review
petition-reception
research-secretary
student-affairs-cadre
hospital-affairs
hospital-procurement
grassroots-judge
police-substation-deputy
soe-hr-compliance
```

- [ ] **Step 2: Keep each story aligned to the current schema**

Each file must include:

```text
id, title, domain, role, level, estimatedMinutes, summary,
moldPrimary, moldSecondary, pressureTypes, card,
publicAttributes, privateAttributes, scenes, endings
```

- [ ] **Step 3: Validate all stories**

Run:

```bash
uv run --directory backend python app/scripts/validate_content.py
```

Expected: all story JSON passes validation.

### Task 3: Refresh season-01 cards to expose 10 playable stories

**Files:**
- Modify: `backend/content/story_cards/season-01.json`

- [ ] **Step 1: Update the collection so at least 10 cards are `playable`**

Each playable card must define:

```text
id, title, domain, role, level, moldPrimary,
tagline, firstCompromise, endingLabel,
estimatedMinutes, status, availableInMvp
```

- [ ] **Step 2: Keep non-playable cards as planned entries when they are not yet expanded**

- [ ] **Step 3: Re-run the regression test**

Run:

```bash
uv run --directory backend python -m pytest tests/test_story_pool_expansion.py -q
```

Expected: the playable-count assertion passes.

### Task 4: Add the 40-story blueprint file

**Files:**
- Create: `backend/content/story_blueprints/identity-pool-40.json`

- [ ] **Step 1: Create the blueprint collection**

The file should contain:

```json
{
  "id": "identity-pool-40",
  "title": "one-thought 40-story blueprint pool",
  "stories": []
}
```

- [ ] **Step 2: Fill all 40 remaining identities with structured fields**

Each blueprint entry must contain:

```text
id, domain, role, level, moldPrimary, moldSecondary,
publicDuty, hiddenAxis, openingIssue, firstCompromise,
touch1, touch2, touch3, minorConsequence,
choice7A, choice7B, endingNames, keyRelationships, pressureMix
```

- [ ] **Step 3: Re-run the regression test**

Run:

```bash
uv run --directory backend python -m pytest tests/test_story_pool_expansion.py -q
```

Expected: the blueprint-count assertion passes.

### Task 5: Final verification

**Files:**
- Verify only

- [ ] **Step 1: Run content validation**

Run:

```bash
npm run test:content
```

Expected: validated story and card counts are reported without errors.

- [ ] **Step 2: Run the expansion regression test**

Run:

```bash
uv run --directory backend python -m pytest tests/test_story_pool_expansion.py -q
```

Expected: pass.

- [ ] **Step 3: Run the existing API smoke checks if needed**

Run:

```bash
npm run test:api
```

Expected: existing backend regression checks remain green.
