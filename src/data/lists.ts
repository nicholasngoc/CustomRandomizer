export type RandomizerList = {
  id: string;
  label: string;
  items: string[];
};

const friendlyNames: Record<string, string> = {
  deadlock: 'Deadlock',
  dow4: 'Warhammer 40K: Dawn of War IV',
  gsupps: 'G-Supps',
  tea: 'Tea',
};

const rawLists = import.meta.glob('../../lists/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const lists: RandomizerList[] = Object.entries(rawLists)
  .map(([path, contents]) => {
    const id = path.split('/').pop()?.replace(/\.txt$/, '') ?? '';
    return {
      id,
      label: friendlyNames[id] ?? id,
      items: contents
        .replace(/\r/g, '')
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
    };
  })
  .sort((a, b) => a.label.localeCompare(b.label));
