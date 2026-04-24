from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field, model_validator


PressureType = Literal["时间压力", "追溯成本", "关系期待", "私下补缝惯性"]
SceneType = Literal["decision", "transition", "final_gate"]
ConditionOp = Literal["gte", "lte", "gt", "lt", "eq"]
Scope = Literal["public", "private"]


class MetricDefinition(BaseModel):
    key: str
    label: str
    initial: int
    min: int = 0
    max: int = 100
    color: str | None = None


class StoryCardMeta(BaseModel):
    publicDuty: str
    hiddenAxis: str
    openingIssue: str
    firstCompromise: str
    keyRelationships: list[str] = Field(default_factory=list)


class ChoiceEffect(BaseModel):
    public: dict[str, int] = Field(default_factory=dict)
    private: dict[str, int] = Field(default_factory=dict)


class Choice(BaseModel):
    id: str
    label: str
    spokenJustification: str
    summary: str
    effects: ChoiceEffect
    nextSceneId: str
    nextPressureType: PressureType
    defenseRelaxed: str
    worldTrace: str
    pressureEntry: str


class Scene(BaseModel):
    id: str
    index: int
    title: str
    sceneType: SceneType
    narrative: str
    contextQuote: str | None = None
    lightTouch: str | None = None
    pressureContext: list[str] = Field(default_factory=list)
    choices: list[Choice] = Field(default_factory=list)


class EndingCondition(BaseModel):
    scope: Scope
    key: str
    op: ConditionOp
    value: int


class Ending(BaseModel):
    id: str
    title: str
    epithet: str
    description: str
    reviewLabel: str
    priority: int = 100
    conditions: list[EndingCondition] = Field(default_factory=list)


class Story(BaseModel):
    id: str
    title: str
    domain: str
    role: str
    level: str
    estimatedMinutes: int
    summary: str
    moldPrimary: str
    moldSecondary: str | None = None
    pressureTypes: list[PressureType] = Field(default_factory=list)
    card: StoryCardMeta
    publicAttributes: list[MetricDefinition]
    privateAttributes: list[MetricDefinition]
    scenes: list[Scene]
    endings: list[Ending]

    @model_validator(mode="after")
    def validate_story(self) -> "Story":
        scene_ids = [scene.id for scene in self.scenes]
        if len(scene_ids) != len(set(scene_ids)):
            raise ValueError(f"Duplicate scene ids in story {self.id}")

        if not self.scenes:
            raise ValueError(f"Story {self.id} must define scenes")

        if not self.endings:
            raise ValueError(f"Story {self.id} must define endings")

        public_keys = {metric.key for metric in self.publicAttributes}
        private_keys = {metric.key for metric in self.privateAttributes}

        for scene in self.scenes:
            if scene.sceneType != "final_gate" and not scene.choices:
                raise ValueError(f"Scene {scene.id} in story {self.id} must define choices")

            for choice in scene.choices:
                missing_public = set(choice.effects.public) - public_keys
                missing_private = set(choice.effects.private) - private_keys
                if missing_public or missing_private:
                    raise ValueError(
                        f"Choice {choice.id} in story {self.id} references unknown metrics"
                    )

        for ending in self.endings:
            for condition in ending.conditions:
                metric_keys = public_keys if condition.scope == "public" else private_keys
                if condition.key not in metric_keys:
                    raise ValueError(
                        f"Ending {ending.id} in story {self.id} references missing metric {condition.key}"
                    )

        return self


class StoryCard(BaseModel):
    id: str
    title: str
    domain: str
    role: str
    level: str
    moldPrimary: str
    tagline: str
    firstCompromise: str
    endingLabel: str
    estimatedMinutes: int
    status: Literal["playable", "planned"]
    availableInMvp: bool = False


class StoryCardCollection(BaseModel):
    id: str
    title: str
    stories: list[StoryCard]


class StorySummary(BaseModel):
    id: str
    title: str
    domain: str
    role: str
    level: str
    moldPrimary: str
    summary: str
    estimatedMinutes: int

