import type {
  Choice,
  DeltaChange,
  EndingCondition,
  MetricDefinition,
  Scene,
  Story,
  TimelineNode,
} from '../types/content';

export type MetricValues = Record<string, number>;

function clamp(value: number, metric: MetricDefinition) {
  return Math.min(metric.max, Math.max(metric.min, value));
}

export function buildInitialValues(metrics: MetricDefinition[]) {
  return metrics.reduce<MetricValues>((accumulator, metric) => {
    accumulator[metric.key] = metric.initial;
    return accumulator;
  }, {});
}

export function getSceneById(story: Story | null, sceneId: string | null) {
  if (!story || !sceneId) {
    return null;
  }

  return story.scenes.find((scene) => scene.id === sceneId) ?? null;
}

export function applyEffects(
  metrics: MetricDefinition[],
  currentValues: MetricValues,
  effects: Record<string, number>,
) {
  const nextValues = { ...currentValues };

  for (const metric of metrics) {
    const amount = effects[metric.key] ?? 0;
    if (amount === 0) {
      continue;
    }

    nextValues[metric.key] = clamp((currentValues[metric.key] ?? metric.initial) + amount, metric);
  }

  return nextValues;
}

export function collectPublicChanges(metrics: MetricDefinition[], choice: Choice): DeltaChange[] {
  return metrics
    .map((metric) => ({
      key: metric.key,
      label: metric.label,
      amount: choice.effects.public[metric.key] ?? 0,
    }))
    .filter((change) => change.amount !== 0);
}

export function hasHiddenChanges(choice: Choice) {
  return Object.values(choice.effects.private).some((value) => value !== 0);
}

function matchesCondition(condition: EndingCondition, values: MetricValues) {
  const actual = values[condition.key] ?? 0;

  switch (condition.op) {
    case 'gte':
      return actual >= condition.value;
    case 'lte':
      return actual <= condition.value;
    case 'gt':
      return actual > condition.value;
    case 'lt':
      return actual < condition.value;
    case 'eq':
      return actual === condition.value;
    default:
      return false;
  }
}

export function resolveEnding(story: Story, publicValues: MetricValues, privateValues: MetricValues) {
  const sorted = [...story.endings].sort((left, right) => left.priority - right.priority);

  return (
    sorted.find((ending) =>
      ending.conditions.every((condition) =>
        matchesCondition(condition, condition.scope === 'public' ? publicValues : privateValues),
      ),
    ) ?? sorted.at(-1) ?? null
  );
}

export function buildTimelineNode(
  scene: Scene,
  choice: Choice,
  publicSnapshot: MetricValues,
  privateSnapshot: MetricValues,
): TimelineNode {
  return {
    sceneId: scene.id,
    sceneTitle: scene.title,
    choiceId: choice.id,
    choiceLabel: choice.label,
    spokenJustification: choice.spokenJustification,
    worldTrace: choice.worldTrace,
    pressureEntry: choice.pressureEntry,
    defenseRelaxed: choice.defenseRelaxed,
    publicSnapshot,
    privateSnapshot,
  };
}

export function getMetricLabel(metrics: MetricDefinition[], key: string) {
  return metrics.find((metric) => metric.key === key)?.label ?? key;
}

export function formatSignedValue(value: number) {
  return value > 0 ? `+${value}` : `${value}`;
}

export function makeCausalUnit(entry: TimelineNode) {
  return `${entry.spokenJustification} -> ${entry.worldTrace} -> ${entry.pressureEntry}`;
}

export function endingWeight(index: number, total: number): 'high' | 'medium' | 'low' {
  if (index === 0 || index === total - 1 || index === total - 2) {
    return 'high';
  }

  if (index % 2 === 1) {
    return 'medium';
  }

  return 'low';
}

