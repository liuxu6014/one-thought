import { create } from 'zustand';

import { createSave, fetchSave, fetchSaves, fetchStory, fetchStoryCards } from '../api/client';
import {
  applyEffects,
  buildInitialValues,
  buildTimelineNode,
  collectPublicChanges,
  getSceneById,
  hasHiddenChanges,
  resolveEnding,
  type MetricValues,
} from '../lib/engine';
import type {
  Choice,
  DeltaChange,
  Ending,
  RegretSnapshot,
  SavedGame,
  SaveState,
  Story,
  StoryCard,
  TimelineNode,
} from '../types/content';

function makeSlotName(story: Story) {
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  return `${story.role}-${stamp}`;
}

interface GameStore {
  storyCards: StoryCard[];
  story: Story | null;
  currentSceneId: string | null;
  publicValues: MetricValues;
  privateValues: MetricValues;
  history: TimelineNode[];
  regretStack: RegretSnapshot[];
  ending: Ending | null;
  saves: SavedGame[];
  recentPublicChanges: DeltaChange[];
  hiddenShift: boolean;
  loadingCards: boolean;
  loadingStory: boolean;
  loadingSaves: boolean;
  saving: boolean;
  error: string | null;
  loadStoryCards: () => Promise<void>;
  loadSaves: () => Promise<void>;
  startStory: (storyId: string) => Promise<void>;
  chooseOption: (choice: Choice) => void;
  undo: () => void;
  clearRun: () => void;
  saveCurrentGame: () => Promise<void>;
  loadSavedGame: (saveId: string) => Promise<void>;
}

export const useGameStore = create<GameStore>((set, get) => ({
  storyCards: [],
  story: null,
  currentSceneId: null,
  publicValues: {},
  privateValues: {},
  history: [],
  regretStack: [],
  ending: null,
  saves: [],
  recentPublicChanges: [],
  hiddenShift: false,
  loadingCards: false,
  loadingStory: false,
  loadingSaves: false,
  saving: false,
  error: null,

  async loadStoryCards() {
    set({ loadingCards: true, error: null });
    try {
      const collection = await fetchStoryCards();
      set({ storyCards: collection.stories, loadingCards: false });
    } catch (error) {
      set({
        loadingCards: false,
        error: error instanceof Error ? error.message : '故事卡加载失败',
      });
    }
  },

  async loadSaves() {
    set({ loadingSaves: true, error: null });
    try {
      const saves = await fetchSaves();
      set({ saves, loadingSaves: false });
    } catch (error) {
      set({
        loadingSaves: false,
        error: error instanceof Error ? error.message : '存档加载失败',
      });
    }
  },

  async startStory(storyId) {
    set({ loadingStory: true, error: null });
    try {
      const story = await fetchStory(storyId);
      set({
        story,
        currentSceneId: story.scenes[0]?.id ?? null,
        publicValues: buildInitialValues(story.publicAttributes),
        privateValues: buildInitialValues(story.privateAttributes),
        history: [],
        regretStack: [],
        ending: null,
        recentPublicChanges: [],
        hiddenShift: false,
        loadingStory: false,
      });
    } catch (error) {
      set({
        loadingStory: false,
        error: error instanceof Error ? error.message : '故事加载失败',
      });
    }
  },

  chooseOption(choice) {
    const state = get();
    if (!state.story || !state.currentSceneId || state.ending) {
      return;
    }

    const scene = getSceneById(state.story, state.currentSceneId);
    if (!scene) {
      return;
    }

    const regretSnapshot: RegretSnapshot = {
      sceneId: scene.id,
      publicValues: state.publicValues,
      privateValues: state.privateValues,
      historyLength: state.history.length,
    };

    const nextPublicValues = applyEffects(
      state.story.publicAttributes,
      state.publicValues,
      choice.effects.public,
    );
    const nextPrivateValues = applyEffects(
      state.story.privateAttributes,
      state.privateValues,
      choice.effects.private,
    );

    const timelineNode = buildTimelineNode(scene, choice, nextPublicValues, nextPrivateValues);
    const nextHistory = [...state.history, timelineNode];
    const recentPublicChanges = collectPublicChanges(state.story.publicAttributes, choice);
    const hiddenShift = hasHiddenChanges(choice);

    if (choice.nextSceneId.startsWith('ENDING:')) {
      const ending = resolveEnding(state.story, nextPublicValues, nextPrivateValues);
      set({
        publicValues: nextPublicValues,
        privateValues: nextPrivateValues,
        history: nextHistory,
        regretStack: [...state.regretStack, regretSnapshot],
        ending,
        recentPublicChanges,
        hiddenShift,
      });
      return;
    }

    set({
      currentSceneId: choice.nextSceneId,
      publicValues: nextPublicValues,
      privateValues: nextPrivateValues,
      history: nextHistory,
      regretStack: [...state.regretStack, regretSnapshot],
      recentPublicChanges,
      hiddenShift,
    });
  },

  undo() {
    const state = get();
    const snapshot = state.regretStack.at(-1);

    if (!snapshot) {
      return;
    }

    set({
      currentSceneId: snapshot.sceneId,
      publicValues: snapshot.publicValues,
      privateValues: snapshot.privateValues,
      history: state.history.slice(0, snapshot.historyLength),
      regretStack: state.regretStack.slice(0, -1),
      ending: null,
      recentPublicChanges: [],
      hiddenShift: false,
    });
  },

  clearRun() {
    set({
      story: null,
      currentSceneId: null,
      publicValues: {},
      privateValues: {},
      history: [],
      regretStack: [],
      ending: null,
      recentPublicChanges: [],
      hiddenShift: false,
      error: null,
    });
  },

  async saveCurrentGame() {
    const state = get();
    if (!state.story || !state.currentSceneId || state.ending) {
      return;
    }

    set({ saving: true, error: null });
    try {
      const payload: SaveState = {
        storyId: state.story.id,
        slotName: makeSlotName(state.story),
        currentSceneId: state.currentSceneId,
        publicValues: state.publicValues,
        privateValues: state.privateValues,
        history: state.history,
        regretStack: state.regretStack,
      };

      await createSave(payload);
      const saves = await fetchSaves();
      set({ saves, saving: false });
    } catch (error) {
      set({
        saving: false,
        error: error instanceof Error ? error.message : '保存失败',
      });
    }
  },

  async loadSavedGame(saveId) {
    set({ loadingStory: true, error: null });
    try {
      const save = await fetchSave(saveId);
      const story = await fetchStory(save.storyId);
      set({
        story,
        currentSceneId: save.currentSceneId,
        publicValues: save.publicValues,
        privateValues: save.privateValues,
        history: save.history,
        regretStack: save.regretStack,
        ending: null,
        recentPublicChanges: [],
        hiddenShift: false,
        loadingStory: false,
      });
    } catch (error) {
      set({
        loadingStory: false,
        error: error instanceof Error ? error.message : '读取存档失败',
      });
    }
  },
}));
