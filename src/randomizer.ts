import type { RandomizerList } from './data/lists';
import type { ListState } from './state/cookies';

export function createDefaultState(list: RandomizerList): ListState {
  return {
    counts: Object.fromEntries(list.items.map((item) => [item, 1])),
    history: [],
  };
}

export function reconcileListState(list: RandomizerList, state: ListState): ListState {
  const items = new Set(list.items);
  return {
    counts: Object.fromEntries(
      list.items.map((item) => [item, state.counts[item] ?? 1]),
    ),
    history: state.history.filter((item) => items.has(item)).slice(0, 25),
  };
}

export type ProbableChoice = {
  item: string;
  count: number;
  chance: number;
  guaranteed: boolean;
};

function getCount(state: ListState, item: string): number {
  return state.counts[item] || 1;
}

export function getNextChoices(list: RandomizerList, state: ListState): ProbableChoice[] {
  const guaranteed = list.items.find(
    (item) => getCount(state, item) >= Math.max(list.items.length * 1.5, list.items.length + 5),
  );
  const sortedItems = [...list.items].sort(
    (a, b) => getCount(state, b) - getCount(state, a),
  );

  if (guaranteed) {
    return [
      guaranteed,
      ...sortedItems.filter((item) => item !== guaranteed),
    ]
      .slice(0, 3)
      .map((item) => ({
        item,
        count: getCount(state, item),
        chance: item === guaranteed ? 100 : 0,
        guaranteed: item === guaranteed,
      }));
  }

  const totalCount = list.items.reduce((total, item) => total + getCount(state, item), 0);
  return sortedItems.slice(0, 3).map((item) => {
    const count = getCount(state, item);
    return {
      item,
      count,
      chance: (count / totalCount) * 100,
      guaranteed: false,
    };
  });
}

export function chooseItem(list: RandomizerList, state: ListState): {
  chosen: string;
  nextState: ListState;
} {
  const counts = { ...state.counts };
  list.items.forEach((item) => {
    if (!counts[item]) counts[item] = 1;
  });

  const guaranteed = list.items.find(
    (item) => (counts[item] ?? 1) >= Math.max(list.items.length * 1.5, list.items.length + 5),
  );

  let chosen: string;
  if (guaranteed) {
    chosen = guaranteed;
  } else {
    const cards: string[] = [];
    list.items.forEach((item) => {
      for (let index = 0; index < counts[item]; index += 1) cards.push(item);
    });
    const randomIndex = Math.floor(Math.random() * cards.length);
    chosen = cards[randomIndex];
  }

  const updatedCounts: Record<string, number> = {};
  list.items.forEach((item) => {
    updatedCounts[item] = item === chosen ? 1 : (counts[item] ?? 1) + 1;
  });

  return {
    chosen,
    nextState: {
      counts: updatedCounts,
      history: [chosen, ...state.history].slice(0, 25),
    },
  };
}
