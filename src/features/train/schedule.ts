export interface ReviewEntry {
  id: string;
  box: number;
  /** Timestamp in milliseconds when the position is next due. */
  due: number;
  misses: number;
}

/** Days until the next review for each box; box 0 is "review now". */
export const REVIEW_INTERVALS_DAYS = [0, 1, 3, 7, 14, 30] as const;
export const DAY_MS = 24 * 60 * 60 * 1000;

export function intervalDays(box: number): number {
  const clamped = Math.max(0, Math.min(REVIEW_INTERVALS_DAYS.length - 1, box));
  return REVIEW_INTERVALS_DAYS[clamped];
}

/**
 * A correct answer moves a missed position to the next box; a wrong answer
 * returns it to box 0 and makes it due immediately. Once a position passes the
 * final box it graduates out of the queue.
 */
export function recordReviewResult(
  entries: ReviewEntry[],
  id: string,
  correct: boolean,
  now: number = Date.now(),
): ReviewEntry[] {
  const existing = entries.find((entry) => entry.id === id);
  if (correct) {
    if (!existing) return entries;
    const nextBox = existing.box + 1;
    if (nextBox >= REVIEW_INTERVALS_DAYS.length) return entries.filter((entry) => entry.id !== id);
    return entries.map((entry) =>
      entry.id === id
        ? { ...entry, box: nextBox, due: now + intervalDays(nextBox) * DAY_MS }
        : entry,
    );
  }
  if (existing) {
    return entries.map((entry) =>
      entry.id === id ? { ...entry, box: 0, due: now, misses: entry.misses + 1 } : entry,
    );
  }
  return [...entries, { id, box: 0, due: now, misses: 1 }];
}

export function dueEntries(entries: ReviewEntry[], now: number = Date.now()): ReviewEntry[] {
  return entries.filter((entry) => entry.due <= now).sort((a, b) => a.due - b.due || a.id.localeCompare(b.id));
}

/** The next review time among all queued entries, or null when the queue is empty. */
export function nextReviewAt(entries: ReviewEntry[]): number | null {
  if (entries.length === 0) return null;
  return Math.min(...entries.map((entry) => entry.due));
}
