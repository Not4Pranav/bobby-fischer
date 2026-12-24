import type { Square } from 'chessops/types';

const KNIGHT_POSITIONS = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
] as const;

export interface Chess960Position {
  index: number;
  backRank: string;
  fen: string;
  whiteRooks: [Square, Square];
  kingSquare: Square;
}

function fillFirstFree(squares: Array<string | null>, piece: string, freeIndex: number): void {
  let count = 0;
  for (let i = 0; i < squares.length; i += 1) {
    if (squares[i] === null) {
      if (count === freeIndex) {
        squares[i] = piece;
        return;
      }
      count += 1;
    }
  }
}

/**
 * Scharnagl numbering, index 0–959. Index 518 is RNBQKBNR.
 * Bishops begin on b/d/f/h and a/c/e/g; knights use the N5N table.
 */
export function chess960Position(index: number): Chess960Position {
  const n = ((index % 960) + 960) % 960;
  const board: Array<string | null> = Array(8).fill(null);

  const lightBishop = n % 4;
  const afterLight = Math.floor(n / 4);
  board[lightBishop * 2 + 1] = 'B';

  const darkBishop = afterLight % 4;
  const afterBishops = Math.floor(afterLight / 4);
  board[darkBishop * 2] = 'B';

  const queen = afterBishops % 6;
  const knightCode = Math.floor(afterBishops / 6);
  fillFirstFree(board, 'Q', queen);

  const [firstKnight, secondKnight] = KNIGHT_POSITIONS[knightCode % 10];
  fillFirstFree(board, 'N', firstKnight);
  // The N5N table indexes the five squares that were free before either knight
  // was placed. Placing the first knight shifts the second index down by one.
  fillFirstFree(board, 'N', secondKnight > firstKnight ? secondKnight - 1 : secondKnight);

  fillFirstFree(board, 'R', 0);
  fillFirstFree(board, 'K', 0);
  fillFirstFree(board, 'R', 0);

  const backRank = board.join('');
  const rookSquares: Square[] = [];
  let kingSquare = 0 as Square;
  for (let file = 0; file < 8; file += 1) {
    if (backRank[file] === 'R') rookSquares.push(file as Square);
    if (backRank[file] === 'K') kingSquare = file as Square;
  }

  const fen = `${backRank.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${backRank} w KQkq - 0 1`;
  return {
    index: n,
    backRank,
    fen,
    whiteRooks: [rookSquares[0], rookSquares[1]],
    kingSquare,
  };
}

export function chess960Fen(index: number): string {
  return chess960Position(index).fen;
}

export function randomChess960Index(): number {
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    const cap = Math.floor(0xffffffff / 960) * 960;
    const values = new Uint32Array(1);
    let value = 0xffffffff;
    while (value >= cap) {
      crypto.getRandomValues(values);
      value = values[0];
    }
    return value % 960;
  }
  return Math.floor(Math.random() * 960);
}

export function chess960FenRows(backRank: string): { row: number; pieces: string }[] {
  return [8, 7, 6, 5, 4, 3, 2, 1].map((row) => ({
    row,
    pieces: row === 8 ? backRank.toLowerCase() : row === 1 ? backRank : row === 2 || row === 7 ? 'pppppppp' : '8',
  }));
}
