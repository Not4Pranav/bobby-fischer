export interface SelectableGame {
  id: string;
  plies: number;
  fischerColor: 'white' | 'black';
  unofficial?: boolean;
}

export interface PositionPick {
  gameId: string;
  /** Zero-based index of the move to guess. */
  plyIndex: number;
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function todayKey(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function eligibleGames<T extends SelectableGame>(games: T[]): T[] {
  return games.filter((game) => !game.unofficial && game.plies >= 12);
}

/** Picks a ply index that is a move by Fischer, away from the first few moves and the final position. */
export function pickFischerMoveIndex(
  plies: number,
  fischerColor: 'white' | 'black',
  random: () => number,
): number {
  const parity = fischerColor === 'white' ? 0 : 1;
  const candidates: number[] = [];
  for (let index = 0; index < plies; index += 1) {
    if (index % 2 !== parity) continue;
    if (index < 4) continue;
    if (index > Math.min(plies - 2, 60)) continue;
    candidates.push(index);
  }
  if (candidates.length === 0) {
    for (let index = plies - 1; index >= 0; index -= 1) {
      if (index % 2 === parity) return index;
    }
    return Math.max(0, plies - 1);
  }
  return candidates[Math.floor(random() * candidates.length)];
}

export function pickDaily<T extends SelectableGame>(games: T[], dateKey: string): PositionPick | null {
  const pool = eligibleGames(games);
  if (pool.length === 0) return null;
  const random = mulberry32(hashString(`fischer-daily:${dateKey}`));
  const game = pool[Math.floor(random() * pool.length)];
  return { gameId: game.id, plyIndex: pickFischerMoveIndex(game.plies, game.fischerColor, random) };
}

export function pickRandom<T extends SelectableGame>(
  games: T[],
  random: () => number = Math.random,
  excludeGameId?: string,
): PositionPick | null {
  const all = eligibleGames(games);
  const pool = excludeGameId && all.length > 1 ? all.filter((game) => game.id !== excludeGameId) : all;
  if (pool.length === 0) return null;
  const game = pool[Math.floor(random() * pool.length)];
  return { gameId: game.id, plyIndex: pickFischerMoveIndex(game.plies, game.fischerColor, random) };
}
