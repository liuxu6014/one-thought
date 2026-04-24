from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


class TimelineNode(BaseModel):
    sceneId: str
    sceneTitle: str
    choiceId: str
    choiceLabel: str
    spokenJustification: str
    worldTrace: str
    pressureEntry: str
    defenseRelaxed: str
    publicSnapshot: dict[str, int] = Field(default_factory=dict)
    privateSnapshot: dict[str, int] = Field(default_factory=dict)


class RegretSnapshot(BaseModel):
    sceneId: str
    publicValues: dict[str, int] = Field(default_factory=dict)
    privateValues: dict[str, int] = Field(default_factory=dict)
    historyLength: int


class SaveState(BaseModel):
    storyId: str
    slotName: str
    currentSceneId: str
    publicValues: dict[str, int] = Field(default_factory=dict)
    privateValues: dict[str, int] = Field(default_factory=dict)
    history: list[TimelineNode] = Field(default_factory=list)
    regretStack: list[RegretSnapshot] = Field(default_factory=list)


class SavedGame(SaveState):
    id: str
    updatedAt: datetime

