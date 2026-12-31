// Shared access to everything the reader saves in this browser (localStorage).
export const KEYS = {
  pen: 'ops-handbook:pen',
  penset: 'ops-handbook:penset',
  studydraw: 'ops-handbook:studydraw',
  notes: 'ops-handbook:notes',
  noteshidden: 'ops-handbook:noteshidden',
  bookmarks: 'ops-handbook:bookmarks',
  iq: 'ops-handbook:iq',
  study: 'ops-handbook:study',
  notefont: 'ops-handbook:notefont',
} as const;

export const LABELS: Record<string, string> = {
  pen: 'Pen drawings',
  penset: 'Pen settings',
  studydraw: 'My Study board drawings',
  notes: 'Page sticky notes',
  noteshidden: 'Notes visibility',
  bookmarks: 'Bookmarks and stop points',
  iq: 'Interview marks',
  study: 'My Study notebooks',
};

export function read<T = any>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(k);
    return v == null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}
export function write(k: string, v: unknown): void {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ }
}
export const uid = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export interface StudyNote { id: string; x: number; y: number; w: number; h: number; c: number; r: number; t: string; ttl?: string; mx?: number; my?: number; mw?: number; mh?: number; f?: string; hm?: boolean; al?: string; }
export interface StudyDoc { id: string; t: string; b: string; }
export interface StudyPage { docs?: StudyDoc[]; id: string; title: string; t: number; notes: StudyNote[]; par?: string; px?: number; py?: number; o?: number; }
export interface StudyData { pages: StudyPage[]; }
export const getStudy = (): StudyData => {
  const d = read<StudyData>(KEYS.study, { pages: [] });
  return d && Array.isArray(d.pages) ? d : { pages: [] };
};
export const setStudy = (d: StudyData): void => write(KEYS.study, d);

export const NOTE_COLORS: [string, string][] = [['#4B4325', '#8F7A2E'], ['#5a2e2a', '#a8534b'], ['#27415a', '#4f7fa8'], ['#2b4a38', '#4f8a65'], ['#46304f', '#8a5fa0'], ['#5a3d22', '#a8743c'], ['#1f4a4a', '#3f9a9a'], ['#4a2038', '#b0507c'], ['#2b2f5a', '#6a73c8'], ['#3b4a22', '#86a046'], ['#2f3338', '#8995a2'], ['#3e2a1f', '#9a6642']];
export const NOTE_INK = '#F2EDE1';

/** Everything this site stores, as one plain object (raw JSON per key). */
export function snapshot(): { app: string; version: number; exportedAt: string; data: Record<string, unknown> } {
  const data: Record<string, unknown> = {};
  for (const k of Object.values(KEYS)) {
    const raw = localStorage.getItem(k);
    if (raw != null) { try { data[k] = JSON.parse(raw); } catch { data[k] = raw; } }
  }
  return { app: 'ops-handbook', version: 1, exportedAt: new Date().toISOString(), data };
}
