import type { RandomizerList } from '../data/lists';

const USER_LISTS_STORAGE_KEY = 'custom-randomizer-user-lists-v1';

export type UserListStore = {
  lists: RandomizerList[];
  hiddenListIds: string[];
  error: string | null;
};

export type UserListDraft = {
  id?: string;
  label: string;
  items: string[];
};

function isStoredList(value: unknown): value is RandomizerList {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<RandomizerList>;
  return typeof candidate.id === 'string'
    && candidate.id.length > 0
    && typeof candidate.label === 'string'
    && candidate.label.trim().length > 0
    && Array.isArray(candidate.items)
    && candidate.items.length > 0
    && candidate.items.every((item) => typeof item === 'string' && item.trim().length > 0);
}

export function loadUserLists(): UserListStore {
  try {
    const stored = window.localStorage.getItem(USER_LISTS_STORAGE_KEY);
    if (stored === null) return { lists: [], hiddenListIds: [], error: null };

    const parsed: unknown = JSON.parse(stored);
    const savedLists = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object'
        ? (parsed as { lists?: unknown }).lists
        : undefined;
    const hiddenListIds = Array.isArray(parsed)
      ? []
      : parsed && typeof parsed === 'object'
        ? (parsed as { hiddenListIds?: unknown }).hiddenListIds
        : undefined;

    if (!Array.isArray(savedLists) || !savedLists.every(isStoredList)) {
      throw new Error('Stored list data has an invalid shape.');
    }
    if (!Array.isArray(hiddenListIds) || !hiddenListIds.every((id) => typeof id === 'string')) {
      throw new Error('Stored hidden-list data has an invalid shape.');
    }

    const ids = savedLists.map((list) => list.id);
    if (new Set(ids).size !== ids.length || new Set(hiddenListIds).size !== hiddenListIds.length) {
      throw new Error('Stored list data contains duplicate IDs.');
    }

    return { lists: savedLists, hiddenListIds, error: null };
  } catch (error) {
    console.error('Unable to load saved randomizer lists.', error);
    return {
      lists: [],
      hiddenListIds: [],
      error: 'Saved lists could not be loaded from this browser. Existing bundled lists are still available.',
    };
  }
}

export function saveUserLists(lists: RandomizerList[], hiddenListIds: string[]): void {
  window.localStorage.setItem(
    USER_LISTS_STORAGE_KEY,
    JSON.stringify({ lists, hiddenListIds }),
  );
}

export function mergeUserLists(
  bundledLists: RandomizerList[],
  userLists: RandomizerList[],
  hiddenListIds: string[],
): RandomizerList[] {
  const bundledIds = new Set(bundledLists.map((list) => list.id));
  const savedById = new Map(userLists.map((list) => [list.id, list]));
  const hiddenIds = new Set(hiddenListIds);

  return [
    ...bundledLists
      .filter((list) => !hiddenIds.has(list.id))
      .map((list) => savedById.get(list.id) ?? list),
    ...userLists.filter((list) => !bundledIds.has(list.id) && !hiddenIds.has(list.id)),
  ].sort((a, b) => a.label.localeCompare(b.label));
}

export function createUserListId(): string {
  return `custom-${window.crypto.randomUUID()}`;
}
