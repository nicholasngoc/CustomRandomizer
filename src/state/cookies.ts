export type ListState = {
  counts: Record<string, number>;
  history: string[];
};

export type RandomizerState = Record<string, ListState>;
export type SiteState = {
  navRailCollapsed: boolean;
};

const COOKIE_PREFIX = 'custom-randomizer-state-';
const SITE_STATE_COOKIE = 'custom-randomizer-site-state';

function isListState(value: unknown): value is ListState {
  if (!value || typeof value !== 'object') return false;

  const candidate = value as Partial<ListState>;
  if (!candidate.counts || typeof candidate.counts !== 'object' || Array.isArray(candidate.counts)) return false;
  if (!Array.isArray(candidate.history) || !candidate.history.every((item) => typeof item === 'string')) {
    return false;
  }

  return Object.values(candidate.counts).every(
    (count) => typeof count === 'number'
      && Number.isInteger(count)
      && count >= 1
      && Number.isSafeInteger(count),
  );
}

export function readSiteState(): SiteState {
  const prefix = `${encodeURIComponent(SITE_STATE_COOKIE)}=`;
  const cookie = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(prefix));

  if (!cookie) return { navRailCollapsed: false };

  try {
    const state = JSON.parse(
      decodeURIComponent(cookie.slice(prefix.length)),
    ) as Partial<SiteState>;
    return {
      navRailCollapsed: typeof state.navRailCollapsed === 'boolean'
        ? state.navRailCollapsed
        : false,
    };
  } catch {
    return { navRailCollapsed: false };
  }
}

export function readRandomizerState(): RandomizerState {
  const state: RandomizerState = {};
  document.cookie.split('; ').forEach((entry) => {
    const separatorIndex = entry.indexOf('=');
    if (separatorIndex === -1) return;

    try {
      const encodedName = entry.slice(0, separatorIndex);
      const name = decodeURIComponent(encodedName);
      if (!name.startsWith(COOKIE_PREFIX)) return;

      const listId = name.slice(COOKIE_PREFIX.length);
      const parsed = JSON.parse(
        decodeURIComponent(entry.slice(separatorIndex + 1)),
      ) as unknown;
      if (isListState(parsed)) {
        state[listId] = parsed;
      }
    } catch {
      // Ignore malformed or stale per-list cookies.
    }
  });
  return state;
}

function setCookie(name: string, value: string): void {
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; max-age=${
    60 * 60 * 24 * 365
  }; path=/; samesite=lax`;
}

export function writeSiteState(state: SiteState): void {
  setCookie(SITE_STATE_COOKIE, JSON.stringify(state));
}

export function writeRandomizerState(state: RandomizerState): void {
  Object.entries(state).forEach(([listId, listState]) => {
    setCookie(`${COOKIE_PREFIX}${listId}`, JSON.stringify(listState));
  });
}
