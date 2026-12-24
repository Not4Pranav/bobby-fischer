export const STORAGE_KEYS = {
  introSeen: 'fischer-intro-seen-v1',
  boardTheme: 'fischer-board-theme-v1',
  pieceTheme: 'fischer-piece-theme-v1',
  sound: 'fischer-sound-v1',
  puzzleProgress: 'fischer-puzzle-progress-v1',
  fen: 'fischer-fen-v1',
} as const;

export function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private browsing; the experience remains usable.
  }
}

export function readSession(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSession(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage failures.
  }
}
