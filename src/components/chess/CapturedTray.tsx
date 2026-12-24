'use client';

import { useMemo } from 'react';
import type { Color, Role } from 'chessops/types';
import { INITIAL_FEN, positionFromFen } from '@/features/chess/rules';
import { pieceImageSrc } from '@/features/chess/pieceImages';

const ROLES: Role[] = ['queen', 'rook', 'bishop', 'knight', 'pawn'];
const START_COUNTS: Record<Role, number> = { queen: 1, rook: 2, bishop: 2, knight: 2, pawn: 8, king: 1 };
const VALUES: Record<Role, number> = { queen: 9, rook: 5, bishop: 3, knight: 3, pawn: 1, king: 0 };

interface CapturedTrayProps {
  fen: string;
  initialFen: string;
}

export default function CapturedTray({ fen, initialFen }: CapturedTrayProps) {
  const view = useMemo(() => {
    if (initialFen !== INITIAL_FEN) return null;
    const pos = positionFromFen(fen);
    const counts: Record<Color, Record<Role, number>> = {
      white: { queen: 0, rook: 0, bishop: 0, knight: 0, pawn: 0, king: 0 },
      black: { queen: 0, rook: 0, bishop: 0, knight: 0, pawn: 0, king: 0 },
    };
    for (const [, piece] of pos.board) {
      counts[piece.color][piece.role] += 1;
    }
    const missing = (color: Color): Role[] => {
      const list: Role[] = [];
      for (const role of ROLES) {
        const lost = Math.max(0, START_COUNTS[role] - counts[color][role]);
        for (let i = 0; i < lost; i += 1) list.push(role);
      }
      return list;
    };
    const capturedBlack = missing('black');
    const capturedWhite = missing('white');
    const score = (list: Role[]) => list.reduce((total, role) => total + VALUES[role], 0);
    const diff = score(capturedBlack) - score(capturedWhite);
    if (capturedBlack.length === 0 && capturedWhite.length === 0) return null;
    return { capturedBlack, capturedWhite, diff };
  }, [fen, initialFen]);

  if (!view) return null;

  return (
    <div className="captured-tray" aria-label="Captured pieces and material balance">
      <div className="captured-side">
        <span className="captured-label">Captured by White</span>
        <span className="captured-pieces">
          {view.capturedBlack.map((role, index) => (
            <img key={`b-${role}-${index}`} src={pieceImageSrc('black', role)} alt="" aria-hidden="true" draggable={false} />
          ))}
        </span>
      </div>
      <span className="captured-diff mono" aria-label={`Material difference: ${view.diff > 0 ? 'White' : view.diff < 0 ? 'Black' : 'level'}${view.diff !== 0 ? ` plus ${Math.abs(view.diff)}` : ''}`}>
        {view.diff === 0 ? 'Level material' : `${view.diff > 0 ? 'White' : 'Black'} +${Math.abs(view.diff)}`}
      </span>
      <div className="captured-side captured-side-right">
        <span className="captured-label">Captured by Black</span>
        <span className="captured-pieces">
          {view.capturedWhite.map((role, index) => (
            <img key={`w-${role}-${index}`} src={pieceImageSrc('white', role)} alt="" aria-hidden="true" draggable={false} />
          ))}
        </span>
      </div>
    </div>
  );
}
