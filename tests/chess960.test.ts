import { describe, expect, it } from 'vitest';
import { chess960Position } from '@/features/chess/chess960';

describe('Chess960 positions', () => {
  it('generates 960 distinct valid starting positions', () => {
    const fens = new Set<string>();
    for (let index = 0; index < 960; index += 1) {
      const position = chess960Position(index);
      expect(position.index).toBe(index);
      expect(position.backRank).toHaveLength(8);
      const bishops = [position.whiteRooks.length, 0];
      void bishops;
      const files = position.backRank.toLowerCase().split('');
      expect(files.filter((piece) => piece === 'b').length).toBe(2);
      expect(files.filter((piece) => piece === 'r').length).toBe(2);
      expect(files.filter((piece) => piece === 'k').length).toBe(1);
      expect(files.filter((piece) => piece === 'q').length).toBe(1);
      const bishopFiles = files
        .map((piece, square) => (piece === 'b' ? square : -1))
        .filter((square) => square >= 0);
      expect(bishopFiles.length).toBe(2);
      expect((bishopFiles[0] + bishopFiles[1]) % 2).toBe(1);
      const king = files.indexOf('k');
      expect(king).toBeGreaterThan(files.indexOf('r'));
      expect(king).toBeLessThan(files.lastIndexOf('r'));
      fens.add(position.fen);
    }
    expect(fens.size).toBe(960);
  });

  it('keeps the standard position at Scharnagl index 518', () => {
    const standard = chess960Position(518);
    expect(standard.backRank).toBe('RNBQKBNR');
  });
});
