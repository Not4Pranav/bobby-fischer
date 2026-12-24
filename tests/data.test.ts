import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parsePgn } from 'chessops/pgn';
import { parsePgnCollection, parsePgnGame } from '@/features/chess/rules';
import { rematch1992Pgn, type Rematch1992Json } from '@/features/chess/match1992';
import { buildPvSteps } from '@/features/chess/pvPreview';

const publicDir = path.resolve(process.cwd(), 'public');

describe('1992 rematch data', () => {
  it('replays all 30 games with the recorded 10–5 result and 15 draws', async () => {
    let wins = 0;
    let draws = 0;
    let losses = 0;
    for (let round = 1; round <= 30; round += 1) {
      const raw = await readFile(
        path.join(publicDir, 'data', 'games', `1992-r${String(round).padStart(2, '0')}.json`),
        'utf8',
      );
      const json = JSON.parse(raw) as Rematch1992Json;
      const parsed = parsePgnGame(rematch1992Pgn(round, json));
      expect(parsed.moves.length).toBeGreaterThan(10);
      const fischerWhite = round % 2 === 1;
      if (parsed.result === '1/2-1/2') draws += 1;
      else if ((parsed.result === '1-0' && fischerWhite) || (parsed.result === '0-1' && !fischerWhite)) wins += 1;
      else losses += 1;
    }
    expect(wins).toBe(10);
    expect(draws).toBe(15);
    expect(losses).toBe(5);
  });
});

describe('1970 Palma PGN', () => {
  it('contains 23 Fischer games including the round-23 forfeit record', async () => {
    const pgn = await readFile(path.join(publicDir, 'data', 'palma-1970-interzonal.pgn'), 'utf8');
    const parsed = parsePgn(pgn);
    const fischerGames = parsed.filter((entry) => {
      const headers = Object.fromEntries(entry.headers.entries());
      return /fischer/i.test(`${headers.White ?? ''} ${headers.Black ?? ''}`);
    });
    expect(fischerGames.length).toBe(23);
    const played = parsePgnCollection(pgn).filter((entry) =>
      /fischer/i.test(`${entry.headers.White ?? ''} ${entry.headers.Black ?? ''}`),
    );
    expect(played.length).toBe(22);
    expect(pgn).toMatch(/\[Round "23"\]\s*\n\[White "Fischer, Robert James"\]\s*\n\[Black "Panno, Oscar"\]/);
  });
});

describe('analysis preview', () => {
  it('steps a UCI principal variation without touching the record', () => {
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    const steps = buildPvSteps(start, ['e2e4', 'e7e5', 'g1f3']);
    expect(steps).toHaveLength(4);
    expect(steps[1].san).toBe('e4');
    expect(steps[1].from).toBe(12);
    expect(steps[1].to).toBe(28);
    expect(steps[3].san).toBe('Nf3');
  });
});
