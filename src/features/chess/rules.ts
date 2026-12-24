import { Chess, Castles, type Position } from 'chessops/chess';
import { makeFen, parseFen } from 'chessops/fen';
import { parsePgn, startingPosition } from 'chessops/pgn';
import { makeSan, makeSanAndPlay, parseSan } from 'chessops/san';
import { isNormal, type Move, type Role, type Square } from 'chessops/types';
import { kingCastlesTo, makeSquare, makeUci, parseUci, rookCastlesTo, squareFile, squareRank } from 'chessops/util';
import type { Color } from 'chessops/types';
import type { GameResult, HistoricalAnnotation, LastMove, LegalMove, ReplayGame, ReplayMove } from './types';

export const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const PROMOTIONS: Role[] = ['queen', 'rook', 'bishop', 'knight'];

export function clonePosition(pos: Chess): Chess {
  return pos.clone();
}

export function positionFromFen(fen: string): Chess {
  try {
    return parseFen(fen)
      .chain((setup) => Chess.fromSetup(setup))
      .unwrap();
  } catch {
    return Chess.default();
  }
}

export function fenFromPosition(pos: Position): string {
  return makeFen(pos.toSetup());
}

export function sideToMove(fen: string): Color {
  return positionFromFen(fen).turn;
}

export function pieceAt(fen: string, square: Square) {
  return positionFromFen(fen).board.get(square);
}

export function isOwnPiece(fen: string, square: Square): boolean {
  const pos = positionFromFen(fen);
  const piece = pos.board.get(square);
  return !!piece && piece.color === pos.turn;
}

export function normaliseSan(san: string): string {
  return san.replace(/[+#]+$/g, '').replace(/[!?]+/g, '');
}

function lastMoveFromBefore(before: Position, move: Move, san: string): LastMove | null {
  if (!isNormal(move)) return null;
  if (san.startsWith('O-O')) {
    const side = san.startsWith('O-O-O') ? 'a' : 'h';
    const displayTo = kingCastlesTo(before.turn, side);
    const rookFrom = before.castles.rook[before.turn][side];
    return {
      from: move.from,
      to: move.to,
      displayTo,
      rookFrom,
      rookTo: rookCastlesTo(before.turn, side),
    };
  }
  return { from: move.from, to: move.to, displayTo: move.to };
}

export function legalMovesFrom(pos: Position, from: Square): LegalMove[] {
  const piece = pos.board.get(from);
  if (!piece || piece.color !== pos.turn) return [];
  const ctx = pos.ctx();
  const moves: LegalMove[] = [];
  const isBackrank = (square: Square) => {
    const rank = squareRank(square);
    return rank === 0 || rank === 7;
  };

  for (const to of pos.dests(from, ctx)) {
    const promotionOptions = piece.role === 'pawn' && isBackrank(to) ? PROMOTIONS : [undefined];
    for (const promotion of promotionOptions) {
      const move: Move = promotion ? { from, to, promotion } : { from, to };
      if (!pos.isLegal(move, ctx)) continue;
      const san = makeSan(pos, move);
      let displayTo = to;
      if (san.startsWith('O-O')) {
        const side = san.startsWith('O-O-O') ? 'a' : 'h';
        displayTo = kingCastlesTo(pos.turn, side);
      }
      moves.push({
        san,
        uci: makeUci(move),
        from,
        to,
        displayTo,
        promotion,
        capture: san.includes('x'),
      });
    }
  }
  return moves;
}

export function movesToDisplaySquare(pos: Position, from: Square, displayTo: Square, promotion?: Role): LegalMove[] {
  return legalMovesFrom(pos, from).filter(
    (move) => move.displayTo === displayTo && (promotion === undefined || move.promotion === promotion),
  );
}

export function uciToDisplayTarget(fen: string, uci: string): Square | null {
  const pos = positionFromFen(fen);
  const move = parseUci(uci);
  if (!move) return null;
  if (isNormal(move)) {
    const san = makeSan(pos, move);
    if (san.startsWith('O-O')) {
      const side = san.startsWith('O-O-O') ? 'a' : 'h';
      return kingCastlesTo(pos.turn, side);
    }
    return move.to;
  }
  return move.to;
}

export function applyMove(
  pos: Position,
  move: Move,
): { pos: Position; fen: string; san: string; uci: string; lastMove: LastMove | null } {
  const before = pos.clone();
  const next = pos.clone();
  const san = makeSanAndPlay(next, move);
  const lastMove = lastMoveFromBefore(before, move, san);
  return {
    pos: next,
    fen: fenFromPosition(next),
    san,
    uci: makeUci(move),
    lastMove,
  };
}

export function repetitionKey(fen: string): string {
  const pos = positionFromFen(fen);
  return makeFen(pos.toSetup(), { epd: true });
}

export function gameStatus(pos: Position, pathFens: string[]): {
  over: boolean;
  label: string;
  detail: string;
  inCheck: boolean;
} {
  const inCheck = pos.isCheck();
  if (pos.isCheckmate()) {
    return {
      over: true,
      label: 'Checkmate',
      detail: `${pos.turn === 'white' ? 'Black' : 'White'} wins`,
      inCheck,
    };
  }
  if (pos.isStalemate()) {
    return { over: true, label: 'Stalemate', detail: 'Draw', inCheck };
  }
  if (pos.isInsufficientMaterial()) {
    return { over: true, label: 'Draw', detail: 'Insufficient material', inCheck };
  }
  if (pos.halfmoves >= 100) {
    return { over: true, label: 'Draw', detail: 'Fifty-move rule', inCheck };
  }
  const currentKey = repetitionKey(fenFromPosition(pos));
  const count = pathFens.reduce((total, fen) => total + (repetitionKey(fen) === currentKey ? 1 : 0), 0);
  if (count >= 3) {
    return { over: true, label: 'Draw', detail: 'Threefold repetition', inCheck };
  }
  return {
    over: false,
    label: inCheck ? 'Check' : pathFens.length <= 1 ? 'Ready' : 'In progress',
    detail: inCheck ? `${pos.turn === 'white' ? 'White' : 'Black'} to move in check` : '',
    inCheck,
  };
}

export function parseResult(value: string | undefined | null): GameResult {
  if (value === '1-0' || value === '0-1' || value === '1/2-1/2') return value;
  return '*';
}

export function resultLabel(result: GameResult): string {
  if (result === '1-0') return 'White won';
  if (result === '0-1') return 'Black won';
  if (result === '1/2-1/2') return 'Draw';
  return 'Unfinished';
}

export function moveToReplay(before: Position, move: Move): ReplayMove {
  const next = before.clone();
  const san = makeSanAndPlay(next, move);
  const lastMove = lastMoveFromBefore(before, move, san);
  return {
    san,
    uci: makeUci(move),
    from: isNormal(move) ? move.from : null,
    to: move.to,
    displayTo: lastMove?.displayTo ?? move.to,
    capture: san.includes('x'),
    lastMove,
  };
}

export interface ParsedPgnGame {
  initialFen: string;
  headers: Record<string, string>;
  moves: ReplayMove[];
  result: GameResult;
  pgn: string;
}

export function parsePgnGame(pgn: string, opts: { forfeit?: boolean } = {}): ParsedPgnGame {
  const games = parsePgn(pgn);
  const game = games[0];
  if (!game) throw new Error('No PGN game found');
  const headers: Record<string, string> = {};
  for (const [key, value] of game.headers.entries()) headers[key] = value;
  const pos = startingPosition(game.headers).unwrap();
  const initialFen = fenFromPosition(pos);
  const moves: ReplayMove[] = [];

  if (!opts.forfeit) {
    for (const node of game.moves.mainline()) {
      const move = parseSan(pos, node.san);
      if (!move) break;
      const before = pos.clone();
      moves.push(moveToReplay(before, move));
      makeSanAndPlay(pos, move);
    }
  }

  return {
    initialFen,
    headers,
    moves,
    result: parseResult(headers.Result ?? headers.result),
    pgn,
  };
}

export function parsePgnCollection(pgn: string): ParsedPgnGame[] {
  const games = parsePgn(pgn);
  const parsed: ParsedPgnGame[] = [];
  for (const game of games) {
    try {
      const headers: Record<string, string> = {};
      for (const [key, value] of game.headers.entries()) headers[key] = value;
      const pos = startingPosition(game.headers).unwrap();
      const initialFen = fenFromPosition(pos);
      const moves: ReplayMove[] = [];
      for (const node of game.moves.mainline()) {
        const move = parseSan(pos, node.san);
        if (!move) break;
        const before = pos.clone();
        moves.push(moveToReplay(before, move));
        makeSanAndPlay(pos, move);
      }
      if (moves.length === 0) continue;
      parsed.push({
        initialFen,
        headers,
        moves,
        result: parseResult(headers.Result ?? headers.result),
        pgn: '',
      });
    } catch {
      // A malformed entry is skipped; the archive notes the corpus size in the explorer.
    }
  }
  return parsed;
}

export function findPlyBySan(moves: ReplayMove[], san: string, occurrence = 0): number {
  const target = normaliseSan(san);
  let seen = 0;
  for (let index = 0; index < moves.length; index += 1) {
    if (normaliseSan(moves[index].san) !== target) continue;
    if (seen === occurrence) return index;
    seen += 1;
  }
  return -1;
}

export function sanVariation(fen: string, uciMoves: string[], maxPlies = 8): string[] {
  const pos = positionFromFen(fen);
  const out: string[] = [];
  for (const uci of uciMoves.slice(0, maxPlies)) {
    const move = parseUci(uci);
    if (!move) break;
    try {
      out.push(makeSanAndPlay(pos, move));
    } catch {
      break;
    }
  }
  return out;
}

export function evaluationForWhite(turn: Color, cp?: number, mate?: number): string {
  if (mate !== undefined) {
    const signedMate = turn === 'white' ? mate : -mate;
    return `${signedMate > 0 ? '+' : '−'}M${Math.abs(signedMate)}`;
  }
  if (cp === undefined) return '—';
  const signed = turn === 'white' ? cp : -cp;
  const pawns = signed / 100;
  const sign = pawns > 0 ? '+' : pawns < 0 ? '−' : '';
  return `${sign}${Math.abs(pawns).toFixed(2)}`;
}

export function captureCount(moves: ReplayMove[]): number {
  return moves.reduce((total, move) => total + (move.capture ? 1 : 0), 0);
}

export function annotatedMovesFor(
  annotations: HistoricalAnnotation[] | undefined,
  moves: ReplayMove[],
): Map<number, HistoricalAnnotation> {
  const map = new Map<number, HistoricalAnnotation>();
  for (const annotation of annotations ?? []) {
    const index = findPlyBySan(moves, annotation.san);
    if (index >= 0) map.set(index + 1, annotation);
  }
  return map;
}

export function squareLabel(square: Square): string {
  return makeSquare(square);
}

export function squareCoordsFor(square: Square, orientation: 'white' | 'black'): { x: number; z: number } {
  const file = squareFile(square);
  const rank = squareRank(square);
  return {
    x: file - 3.5,
    z: orientation === 'white' ? 3.5 - rank : rank - 3.5,
  };
}

export function castlingAvailability(fen: string): string {
  const pos = positionFromFen(fen);
  const castles: Castles = pos.castles;
  const rights: string[] = [];
  for (const color of ['white', 'black'] as const) {
    for (const side of ['a', 'h'] as const) {
      const rook = castles.rook[color][side];
      if (rook !== undefined) rights.push(`${color}-${side}:${makeSquare(rook)}`);
    }
  }
  return rights.join(' ');
}
