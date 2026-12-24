import { describe, expect, it } from 'vitest';
import { parsePgnGame, gameStatus, positionFromFen, fenFromPosition } from '@/features/chess/rules';

describe('chess rules helpers', () => {
  it('replays a PGN game into legal moves', () => {
    const pgn = '[Event "Test"]\n[White "A"]\n[Black "B"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0\n';
    const parsed = parsePgnGame(pgn);
    expect(parsed.moves).toHaveLength(7);
    expect(parsed.moves[0].san).toBe('e4');
    expect(parsed.moves[6].san).toBe('Qxf7#');
    expect(parsed.result).toBe('1-0');
  });

  it('labels an unstarted position Ready and a game in progress otherwise', () => {
    const startFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    const start = positionFromFen(startFen);
    expect(gameStatus(start, [startFen]).label).toBe('Ready');
    const after = positionFromFen('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1');
    expect(gameStatus(after, [startFen, fenFromPosition(after)]).label).toBe('In progress');
  });

  it('detects checkmate', () => {
    const fen = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
    const pos = positionFromFen(fen);
    const status = gameStatus(pos, [fen]);
    expect(status.over).toBe(true);
  });
});
