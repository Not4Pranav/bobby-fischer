import type { ReplayGame, ReplayMove } from './types';
import { INITIAL_FEN, normaliseSan, positionFromFen, fenFromPosition } from './rules';
import { parseSan, makeSanAndPlay } from 'chessops/san';

export interface OpeningNode {
  id: string;
  san: string | null;
  key: string;
  path: string[];
  plies: number;
  count: number;
  fischerWins: number;
  draws: number;
  fischerLosses: number;
  children: OpeningNode[];
  games: { id: string; title: string; sourceUrl: string }[];
}

function resultForFischer(game: ReplayGame): 'win' | 'draw' | 'loss' | null {
  if (game.result === '1/2-1/2') return 'draw';
  if (game.result === '*') return null;
  const fischerIsWhite = game.white.toLowerCase().includes('fischer');
  if (game.result === '1-0') return fischerIsWhite ? 'win' : 'loss';
  if (game.result === '0-1') return fischerIsWhite ? 'loss' : 'win';
  return null;
}

function addResult(node: OpeningNode, game: ReplayGame): void {
  const result = resultForFischer(game);
  if (result === 'win') node.fischerWins += 1;
  if (result === 'draw') node.draws += 1;
  if (result === 'loss') node.fischerLosses += 1;
}

function createNode(id: string, san: string | null, path: string[]): OpeningNode {
  return {
    id,
    san,
    key: san ? normaliseSan(san) : '',
    path,
    plies: path.length,
    count: 0,
    fischerWins: 0,
    draws: 0,
    fischerLosses: 0,
    children: [],
    games: [],
  };
}

/**
 * The tree is computed only from the included PGN corpus. Engine lines are never
 * inserted into this object; they live in the separate analysis dock.
 */
export function buildOpeningTree(
  games: ReplayGame[],
  seedPath: string[],
  fischerColor: 'white' | 'black' | 'both' = 'both',
): OpeningNode {
  const seedKeys = seedPath.map(normaliseSan);
  const matching = games.filter((game) => {
    if (game.moves.length < seedKeys.length) return false;
    const fischerWhite = game.white.toLowerCase().includes('fischer');
    if (fischerColor === 'white' && !fischerWhite) return false;
    if (fischerColor === 'black' && fischerWhite) return false;
    return seedKeys.every((key, index) => normaliseSan(game.moves[index].san) === key);
  });
  const root = createNode(
    'root',
    seedPath.length ? seedPath[seedPath.length - 1] : null,
    [...seedPath],
  );

  for (const game of matching) {
    root.count += 1;
    addResult(root, game);
    root.games.push({ id: game.id, title: game.title, sourceUrl: game.sourceUrl ?? '' });
    let parent = root;
    for (let i = seedPath.length; i < game.moves.length; i += 1) {
      const move = game.moves[i];
      const key = normaliseSan(move.san);
      let child = parent.children.find((entry) => entry.key === key);
      if (!child) {
        child = createNode(`${parent.id}-${key}-${i}`, move.san, [...parent.path, move.san]);
        parent.children.push(child);
      }
      child.count += 1;
      addResult(child, game);
      child.games.push({ id: game.id, title: game.title, sourceUrl: game.sourceUrl ?? '' });
      parent = child;
    }
  }

  const sortChildren = (node: OpeningNode): void => {
    node.children.sort((a, b) => b.count - a.count || a.san!.localeCompare(b.san!));
    node.children.forEach(sortChildren);
  };
  sortChildren(root);
  return root;
}

export function flattenOpeningTree(node: OpeningNode, depth = 0): { node: OpeningNode; depth: number }[] {
  const list = [{ node, depth }];
  for (const child of node.children) {
    list.push(...flattenOpeningTree(child, depth + 1));
  }
  return list;
}

export function fenForSanPath(path: string[]): string | null {
  const pos = positionFromFen(INITIAL_FEN);
  for (const san of path) {
    const move = parseSan(pos, san);
    if (!move) return null;
    try {
      // makeSanAndPlay mutates pos and rejects an illegal SAN.
      makeSanAndPlay(pos, move);
    } catch {
      return null;
    }
  }
  return fenFromPosition(pos);
}

export function findOpeningNode(root: OpeningNode, path: string[]): OpeningNode | null {
  let node: OpeningNode | null = root;
  for (const san of path) {
    const key = normaliseSan(san);
    node = node?.children.find((child) => child.key === key) ?? null;
    if (!node) return null;
  }
  return node;
}

export function corpusOpeningNote(games: ReplayGame[], hasForfeit: boolean): string {
  const total = games.length;
  if (total === 0) return 'No verified games are loaded yet.';
  const note = `${total} verified game${total === 1 ? '' : 's'} in this archive corpus`;
  return hasForfeit ? `${note}; forfeits have no moves and therefore add no move branch.` : `${note}.`;
}

export function totalMoves(moves: ReplayMove[]): number {
  return moves.length;
}
