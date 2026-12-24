import type { Role } from 'chessops/types';

/**
 * Chess.com "Neo" piece graphics, copied at the user's request for every board
 * (2D board, intro fallback). See public/pieces/chesscom/README.md: these are
 * Chess.com's assets, not a CC0 set.
 */
export const PIECE_IMAGES: Record<'white' | 'black', Record<Role, string>> = {
  white: {
    king: '/pieces/chesscom/neo/wk.png',
    queen: '/pieces/chesscom/neo/wq.png',
    rook: '/pieces/chesscom/neo/wr.png',
    bishop: '/pieces/chesscom/neo/wb.png',
    knight: '/pieces/chesscom/neo/wn.png',
    pawn: '/pieces/chesscom/neo/wp.png',
  },
  black: {
    king: '/pieces/chesscom/neo/bk.png',
    queen: '/pieces/chesscom/neo/bq.png',
    rook: '/pieces/chesscom/neo/br.png',
    bishop: '/pieces/chesscom/neo/bb.png',
    knight: '/pieces/chesscom/neo/bn.png',
    pawn: '/pieces/chesscom/neo/bp.png',
  },
};

export function pieceImageSrc(color: 'white' | 'black', role: Role): string {
  return PIECE_IMAGES[color][role];
}
