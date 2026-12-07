// The journal on this device: a plain array in localStorage, nothing on a
// server. Every entry is what the reading produced, so the journal page can
// show the sentence, the reply, the feeling and the similar notes again.

export type JournalMatch = {
  text: string;
  author?: string;
  work?: string;
  source?: string;
  recorded?: string;
};

export type JournalEntry = {
  id: string;
  at: string;
  text: string;
  lang: string;
  feeling: string;
  echo: string;
  today: string;
  matches: JournalMatch[];
};

export const JOURNAL_KEY = "samerain.journal.v1";

function store(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readJournal(): JournalEntry[] {
  const box = store();
  if (!box) return [];
  const raw = box.getItem(JOURNAL_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is JournalEntry => Boolean(entry) && typeof (entry as JournalEntry).text === "string");
  } catch {
    return [];
  }
}

export function writeJournal(entries: JournalEntry[]): void {
  const box = store();
  if (!box) return;
  try {
    box.setItem(JOURNAL_KEY, JSON.stringify(entries.slice(0, 200)));
  } catch {
    /* A full or blocked store keeps the reading on screen, just not kept. */
  }
}

export function addEntry(entry: Omit<JournalEntry, "id" | "at">): JournalEntry | null {
  const full: JournalEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    at: new Date().toISOString(),
  };
  const entries = readJournal();
  const same = entries.findIndex((candidate) => candidate.text === full.text);
  if (same >= 0) entries.splice(same, 1);
  writeJournal([full, ...entries]);
  return full;
}

export function removeEntry(id: string): JournalEntry[] {
  const next = readJournal().filter((entry) => entry.id !== id);
  writeJournal(next);
  return next;
}

export function clearJournal(): void {
  writeJournal([]);
}

export function journalCount(): number {
  return readJournal().length;
}
