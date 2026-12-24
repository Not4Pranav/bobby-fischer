import type { Square } from 'chessops/types';
import { parseUci } from 'chessops/util';
import { applyMove, positionFromFen } from './rules';
import type { LastMove } from './types';

export interface PvStep {
  fen: string;
  san: string | null;
  uci: string | null;
  from: Square | null;
  to: Square | null;
  lastMove: LastMove | null;
}

/** Steps an engine principal variation from a FEN, never mutating the game tree. */
export function buildPvSteps(startFen: string, pvUci: string[], maxPlies = 10): PvStep[] {
  const steps: PvStep[] = [{ fen: startFen, san: null, uci: null, from: null, to: null, lastMove: null }];
  let pos = positionFromFen(startFen);
  for (const uci of pvUci.slice(0, maxPlies)) {
    const move = parseUci(uci);
    if (!move) break;
    const next = pos.clone();
    let applied;
    try {
      applied = applyMove(pos.clone(), move);
    } catch {
      break;
    }
    const from = 'from' in move ? (move.from as Square) : null;
    steps.push({
      fen: applied.fen,
      san: applied.san,
      uci,
      from,
      to: move.to as Square,
      lastMove: applied.lastMove,
    });
    pos = next;
  }
  return steps;
}
