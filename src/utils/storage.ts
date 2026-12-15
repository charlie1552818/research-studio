import type { PageNote, WorkbenchUserState } from '../types/research';

const STATE_KEY = 'research-studio-state-v1';
const THEME_KEY = 'research-studio-theme-v1';

export type ThemeMode = 'light' | 'dark';

export function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage read failure
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore quota errors
  }
}

export function emptyWorkbenchState(): WorkbenchUserState {
  return {
    milestoneOverrides: {},
    pageNotes: [],
    trackMemos: {},
    recentDocs: [],
    lastPageByDoc: {},
  };
}

export function loadWorkbenchState(): WorkbenchUserState {
  const empty = emptyWorkbenchState();
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<WorkbenchUserState>;
    return {
      milestoneOverrides: parsed.milestoneOverrides ?? {},
      pageNotes: Array.isArray(parsed.pageNotes) ? (parsed.pageNotes as PageNote[]) : [],
      trackMemos: parsed.trackMemos ?? {},
      recentDocs: Array.isArray(parsed.recentDocs) ? parsed.recentDocs : [],
      lastPageByDoc: parsed.lastPageByDoc ?? {},
    };
  } catch {
    return empty;
  }
}

export function saveWorkbenchState(state: WorkbenchUserState): void {
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function buildArchiveBlobUrl(repoUrl: string, relPath: string): string {
  const clean = relPath.replace(/^\/+/, '');
  const encoded = clean
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  return `${repoUrl}/blob/main/${encoded}`;
}

export function buildArchiveTreeUrl(repoUrl: string, relPath: string): string {
  const clean = relPath.replace(/^\/+|\/+$/g, '');
  if (!clean) return repoUrl;
  const encoded = clean
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  return `${repoUrl}/tree/main/${encoded}`;
}
