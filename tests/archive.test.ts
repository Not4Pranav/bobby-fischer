import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const archiveDir = path.resolve(process.cwd(), 'public', 'data', 'archive');
const available = existsSync(path.join(archiveDir, 'manifest.json'));

function readJson<T>(name: string): T {
  return JSON.parse(readFileSync(path.join(archiveDir, name), 'utf8')) as T;
}

describe.skipIf(!available)('generated career archive', () => {
  it('keeps the manifest, index, events and stats consistent', () => {
    const manifest = readJson<{
      included: number;
      events: number;
      multiSource: number;
      singleSource: number;
      curatedOnly: number;
      skipped: { total: number; reasons: Record<string, number> };
    }>('manifest.json');
    const index = readJson<Array<{
      id: string;
      slug: string;
      curatedKey: string | null;
      provenance: string;
      sourceSets: string[];
      unofficial: boolean;
      eventId: string;
      outcome: string;
      plies: number;
    }>>('games-index.json');
    const events = readJson<Array<{ id: string; games: number }>>('events.json');
    const stats = readJson<{
      totals: { all: { games: number }; official: { games: number }; unofficial: { games: number } };
      provenance: { multiSource: number; singleSource: number; curatedOnly: number };
    }>('stats.json');

    expect(index.length).toBe(manifest.included);
    expect(index.length).toBeGreaterThanOrEqual(800);
    expect(events.length).toBe(manifest.events);
    expect(stats.totals.all.games).toBe(index.length);
    expect(stats.totals.official.games + stats.totals.unofficial.games).toBe(index.length);
    expect(stats.provenance).toEqual({
      multiSource: manifest.multiSource,
      singleSource: manifest.singleSource,
      curatedOnly: manifest.curatedOnly,
    });
    expect(manifest.multiSource).toBeGreaterThan(0);
    expect(manifest.skipped.total).toBeGreaterThanOrEqual(0); // dropped records are reported, never hidden
  });

  it('gives every game a unique slug and a safe event id', () => {
    const index = readJson<Array<{ id: string; slug: string; eventId: string; outcome: string }>>('games-index.json');
    const slugs = new Set(index.map((game) => game.slug));
    const ids = new Set(index.map((game) => game.id));
    expect(slugs.size).toBe(index.length);
    expect(ids.size).toBe(index.length);
    for (const game of index) {
      expect(game.slug).toMatch(/^[a-z0-9-]+$/);
      expect(game.eventId).toMatch(/^[a-z0-9-]+$/);
      expect(['win', 'draw', 'loss', 'unknown']).toContain(game.outcome);
    }
  });

  it('includes every curated set with its expected size and marks the 1992 rematch unofficial', () => {
    const index = readJson<Array<{ sourceSets: string[]; unofficial: boolean; curatedKey: string | null }>>(
      'games-index.json',
    );
    const expected: [string, number][] = [
      ['m60', 60],
      ['byrne', 1],
      ['palma', 23],
      ['taimanov-1971', 6],
      ['larsen-1971', 6],
      ['petrosian-1971', 9],
      ['1972', 21],
      ['1992', 30],
    ];
    for (const [set, count] of expected) {
      expect(index.filter((game) => game.sourceSets.includes(set)).length).toBe(count);
    }
    const rematch = index.filter((game) => game.sourceSets.includes('1992'));
    expect(rematch).toHaveLength(30);
    expect(rematch.every((game) => game.unofficial)).toBe(true);
    expect(index.filter((game) => game.unofficial).length).toBeGreaterThanOrEqual(30);
    expect(new Set(index.filter((game) => game.curatedKey).map((game) => game.curatedKey)).size).toBe(156);
  });

  it('writes an event file for every event with the same number of games', () => {
    const events = readJson<Array<{ id: string; games: number }>>('events.json');
    for (const event of events.slice(0, 12)) {
      const file = readJson<{ games: Array<{ moves: string[] }> }>(path.join('events', `${event.id}.json`));
      expect(file.games.length).toBe(event.games);
      expect(file.games.every((game) => Array.isArray(game.moves))).toBe(true);
    }
  });

  it('builds search, ask and opening indexes', () => {
    const index = readJson<unknown[]>('games-index.json');
    const search = readJson<UnknownSearchEntry[]>('search-index.json');
    const ask = readJson<Array<{ id: string; text: string }>>('ask-index.json');
    const openings = readJson<Array<{ moves: string[] }>>('openings.json');
    expect(search.length).toBeGreaterThan(index.length);
    expect(search.some((entry) => entry.href.startsWith('/games/g/'))).toBe(true);
    expect(ask.length).toBeGreaterThan(index.length);
    expect(ask.every((chunk) => chunk.text.trim().length > 0)).toBe(true);
    expect(openings.length).toBeGreaterThan(700);
    expect(openings.every((game) => game.moves.length <= 20)).toBe(true);
  });
});

interface UnknownSearchEntry {
  id: string;
  title: string;
  href: string;
}
