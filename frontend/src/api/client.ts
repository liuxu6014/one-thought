import type { SaveState, SavedGame, Story, StoryCardCollection, StorySummary } from '../types/content';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}

export function fetchStoryCards(collectionId = 'season-01') {
  return request<StoryCardCollection>(`/api/story-cards/${collectionId}`);
}

export function fetchStories() {
  return request<StorySummary[]>('/api/stories');
}

export function fetchStory(storyId: string) {
  return request<Story>(`/api/stories/${storyId}`);
}

export function fetchSaves() {
  return request<SavedGame[]>('/api/saves');
}

export function fetchSave(saveId: string) {
  return request<SavedGame>(`/api/saves/${saveId}`);
}

export function createSave(payload: SaveState) {
  return request<SavedGame>('/api/saves', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

