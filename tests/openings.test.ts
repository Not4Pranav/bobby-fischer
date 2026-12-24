import { describe, expect, it } from 'vitest';
import { buildOpeningTree, fenForSanPath, findOpeningNode } from '@/features/chess/openingsTree';
import type { ReplayGame, ReplayMove } from '@/features/chess/types';

function move(san: string, uci: string): ReplayMove {
  return { san, uci, from: null, to: null, displayTo: null, capture: false, lastMove: null };
}

function game(id: string, moves: ReplayMove[]): ReplayGame {
  return {
    id,
    title: id,
    white: 'Fischer, Robert James',
    black: 'Opponent',
    result: '1-0',
    resultText: 'White won',
    event: 'Test',
    site: '',
    date: '1970',
    eco: 'C',
    opening: '',
    initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    moves,
    pgn: '',
    sourceName: 'test',
  };
}

describe('opening tree', () => {
  const games = [
    game('a', [move('e4', 'e2e4'), move('e5', 'e7e5'), move('Nf3', 'g1f3')]),
    game('b', [move('e4', 'e2e4'), move('c5', 'c7c5')]),
  ];

  it('counts games and results at each node', () => {
    const tree = buildOpeningTree(games, [], 'both');
    expect(tree.count).toBe(2);
    const e4 = tree.children.find((child) => child.san === 'e4');
    expect(e4?.count).toBe(2);
    const e5 = e4?.children.find((child) => child.san === 'e5');
    expect(e5?.children[0]?.san).toBe('Nf3');
    expect(findOpeningNode(tree, ['e4', 'c5'])?.games[0].id).toBe('b');
  });

  it('converts a SAN path into a legal FEN', () => {
    expect(fenForSanPath(['e4', 'e5', 'Nf3'])).toContain(' w ');
    expect(fenForSanPath(['e4', 'Qz9'])).toBeNull();
  });
});
