const KEY = 'imageresizer:history:v1';
const MAX_ENTRIES = 50;

export interface HistoryEntry {
  at: number;
  tool: string;
  summary: string;
}

export function recordHistory(tool: string, summary: string): void {
  try {
    if (typeof window === 'undefined') return;
    const entries = listHistory();
    entries.unshift({ at: Date.now(), tool, summary });
    window.localStorage.setItem(KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {}
}

export function listHistory(): HistoryEntry[] {
  try {
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeHistory(entries: HistoryEntry[]): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {}
}

export function clearHistory(): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(KEY);
  } catch {}
}
