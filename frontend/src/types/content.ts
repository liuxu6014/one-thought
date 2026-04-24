export type PressureType = '时间压力' | '追溯成本' | '关系期待' | '私下补缝惯性';

export interface MetricDefinition {
  key: string;
  label: string;
  initial: number;
  min: number;
  max: number;
  color?: string | null;
}

export interface StoryCardMeta {
  publicDuty: string;
  hiddenAxis: string;
  openingIssue: string;
  firstCompromise: string;
  keyRelationships: string[];
}

export interface ChoiceEffect {
  public: Record<string, number>;
  private: Record<string, number>;
}

export interface Choice {
  id: string;
  label: string;
  spokenJustification: string;
  summary: string;
  effects: ChoiceEffect;
  nextSceneId: string;
  nextPressureType: PressureType;
  defenseRelaxed: string;
  worldTrace: string;
  pressureEntry: string;
}

export interface Scene {
  id: string;
  index: number;
  title: string;
  sceneType: 'decision' | 'transition' | 'final_gate';
  narrative: string;
  contextQuote?: string | null;
  lightTouch?: string | null;
  pressureContext: string[];
  choices: Choice[];
}

export interface EndingCondition {
  scope: 'public' | 'private';
  key: string;
  op: 'gte' | 'lte' | 'gt' | 'lt' | 'eq';
  value: number;
}

export interface Ending {
  id: string;
  title: string;
  epithet: string;
  description: string;
  reviewLabel: string;
  priority: number;
  conditions: EndingCondition[];
}

export interface Story {
  id: string;
  title: string;
  domain: string;
  role: string;
  level: string;
  estimatedMinutes: number;
  summary: string;
  moldPrimary: string;
  moldSecondary?: string | null;
  pressureTypes: PressureType[];
  card: StoryCardMeta;
  publicAttributes: MetricDefinition[];
  privateAttributes: MetricDefinition[];
  scenes: Scene[];
  endings: Ending[];
}

export interface StoryCard {
  id: string;
  title: string;
  domain: string;
  role: string;
  level: string;
  moldPrimary: string;
  tagline: string;
  firstCompromise: string;
  endingLabel: string;
  estimatedMinutes: number;
  status: 'playable' | 'planned';
  availableInMvp: boolean;
}

export interface StoryCardCollection {
  id: string;
  title: string;
  stories: StoryCard[];
}

export interface StorySummary {
  id: string;
  title: string;
  domain: string;
  role: string;
  level: string;
  moldPrimary: string;
  summary: string;
  estimatedMinutes: number;
}

export interface TimelineNode {
  sceneId: string;
  sceneTitle: string;
  choiceId: string;
  choiceLabel: string;
  spokenJustification: string;
  worldTrace: string;
  pressureEntry: string;
  defenseRelaxed: string;
  publicSnapshot: Record<string, number>;
  privateSnapshot: Record<string, number>;
}

export interface RegretSnapshot {
  sceneId: string;
  publicValues: Record<string, number>;
  privateValues: Record<string, number>;
  historyLength: number;
}

export interface SaveState {
  storyId: string;
  slotName: string;
  currentSceneId: string;
  publicValues: Record<string, number>;
  privateValues: Record<string, number>;
  history: TimelineNode[];
  regretStack: RegretSnapshot[];
}

export interface SavedGame extends SaveState {
  id: string;
  updatedAt: string;
}

export interface DeltaChange {
  key: string;
  label: string;
  amount: number;
}
