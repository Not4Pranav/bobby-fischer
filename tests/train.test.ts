import { describe, expect, it } from 'vitest';
import {
  eligibleGames,
  hashString,
  mulberry32,
  pickDaily,
  pickFischerMoveIndex,
  pickRandom,
  todayKey,
} from '@/features/train/selection';
import {
  DAY_MS,
  REVIEW_INTERVALS_DAYS,
  dueEntries,
  intervalDays,
  nextReviewAt,
  recordReviewResult,
  type ReviewEntry,
} from '@/features/train/schedule';

const games = [
  { id: 'g1', plies: 40, fischerColor: 'white' as const },
  { id: 'g2', plies: 9, fischerColor: 'black' as const },
  { id: 'g3', plies: 30, fischerColor: 'black' as const, unofficial: true },
  { id: 'g4', plies: 60, fischerColor: 'black' as const },
  { id: 'g5', plies: 22, fischerColor: 'white' as const },
];

describe('guess-the-move selection', () => {
  it('keeps only official games with enough moves', () => {
    expect(eligibleGames(games).map((game) => game.id)).toEqual(['g1', 'g4', 'g5']);
  });

  it('picks a move by Fischer of the right parity, away from the opening and the final position', () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const random = mulberry32(seed + 1);
      const whiteIndex = pickFischerMoveIndex(40, 'white', random);
      expect(whiteIndex % 2).toBe(0);
      expect(whiteIndex).toBeGreaterThanOrEqual(4);
      expect(whiteIndex).toBeLessThanOrEqual(38);
      const blackIndex = pickFischerMoveIndex(40, 'black', random);
      expect(blackIndex % 2).toBe(1);
      expect(blackIndex).toBeGreaterThanOrEqual(5);
    }
  });

  it('gives a deterministic daily position for a date key', () => {
    const first = pickDaily(games, '2026-12-24');
    const second = pickDaily(games, '2026-12-24');
    expect(first).toEqual(second);
    expect(first).not.toBeNull();
    const pool = eligibleGames(games);
    const game = pool.find((entry) => entry.id === first?.gameId);
    expect(game).toBeDefined();
    expect(first!.plyIndex % 2).toBe(game!.fischerColor === 'white' ? 0 : 1);
    expect(pickDaily(games, '2026-12-25')).not.toBeNull();
    expect(hashString('2026-12-24')).not.toBe(hashString('2026-12-25'));
  });

  it('can avoid repeating the current game when another one is available', () => {
    for (let seed = 0; seed < 30; seed += 1) {
      const random = mulberry32(seed + 5);
      const pick = pickRandom(games, random, 'g4');
      expect(pick).not.toBeNull();
      expect(pick!.gameId).not.toBe('g4');
      expect(['g1', 'g5']).toContain(pick!.gameId);
    }
  });

  it('formats a local date key', () => {
    expect(todayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('spaced review scheduling', () => {
  const now = 1_700_000_000_000;

  it('adds a missed position as due now and increments misses', () => {
    const entries = recordReviewResult([], 'g1:10', false, now);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ id: 'g1:10', box: 0, due: now, misses: 1 });
    const again = recordReviewResult(entries, 'g1:10', false, now + 5);
    expect(again[0].misses).toBe(2);
    expect(again[0].due).toBe(now + 5);
  });

  it('moves a correct answer through the intervals and graduates it', () => {
    let entries: ReviewEntry[] = recordReviewResult([], 'a', false, now);
    const intervals = REVIEW_INTERVALS_DAYS.length;
    for (let step = 1; step < intervals; step += 1) {
      const stamped = now + step * DAY_MS;
      entries = recordReviewResult(entries, 'a', true, stamped);
      expect(entries).toHaveLength(1);
      expect(entries[0].box).toBe(step);
      expect(entries[0].due).toBe(stamped + intervalDays(step) * DAY_MS);
    }
    entries = recordReviewResult(entries, 'a', true, now + 200 * DAY_MS);
    expect(entries).toHaveLength(0);
  });

  it('leaves unknown positions untouched when answered correctly', () => {
    expect(recordReviewResult([], 'x', true, now)).toEqual([]);
  });

  it('lists due entries oldest first and reports the next review time', () => {
    const entries: ReviewEntry[] = [
      { id: 'b', box: 1, due: now + DAY_MS, misses: 1 },
      { id: 'a', box: 0, due: now - 10, misses: 1 },
      { id: 'c', box: 0, due: now - 50, misses: 2 },
    ];
    expect(dueEntries(entries, now).map((entry) => entry.id)).toEqual(['c', 'a']);
    expect(nextReviewAt(entries)).toBe(now - 50);
    expect(nextReviewAt([])).toBeNull();
  });
});
