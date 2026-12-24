'use client';

import { useMemo, useRef } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import type { Role, Square } from 'chessops/types';
import { makeSquare } from 'chessops/util';
import type { BoardArrow, BoardOrientation, BoardTheme, LastMove, LegalMove } from '@/features/chess/types';
import { BOARD_THEMES } from '@/features/chess/themes';
import { pieceImageSrc } from '@/features/chess/pieceImages';
import { positionFromFen } from '@/features/chess/rules';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export interface Board2DProps {
  fen: string;
  orientation: BoardOrientation;
  boardTheme: BoardTheme;
  selected: Square | null;
  legalMoves: LegalMove[];
  lastMove: LastMove | null;
  kingSquare: Square | null;
  onSquareClick: (square: Square) => void;
  onDragMove?: (from: Square, to: Square) => void;
  interactive?: boolean;
  arrows?: BoardArrow[];
}

function squareForDisplay(row: number, col: number, orientation: BoardOrientation): Square {
  const rank = orientation === 'white' ? 7 - row : row;
  const file = orientation === 'white' ? col : 7 - col;
  return (file + rank * 8) as Square;
}

function squareCentre(square: Square, orientation: BoardOrientation): [number, number] {
  const file = square % 8;
  const rank = Math.floor(square / 8);
  const col = orientation === 'white' ? file : 7 - file;
  const row = orientation === 'white' ? 7 - rank : rank;
  return [col + 0.5, row + 0.5];
}

function pieceLabel(role: Role, color: 'white' | 'black'): string {
  const roleName = role === 'knight' ? 'knight' : role;
  return `${color === 'white' ? 'White' : 'Black'} ${roleName}`;
}

export default function Board2D({
  fen,
  orientation,
  boardTheme,
  selected,
  legalMoves,
  lastMove,
  kingSquare,
  onSquareClick,
  onDragMove,
  interactive = true,
  arrows,
}: Board2DProps) {
  const position = useMemo(() => positionFromFen(fen), [fen]);
  const pointerRef = useRef<{ from: Square; x: number; y: number } | null>(null);
  const skipClickRef = useRef(false);
  const palette = BOARD_THEMES[boardTheme];
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const displaySquares = useMemo(
    () =>
      Array.from({ length: 64 }, (_, index) => {
        const row = Math.floor(index / 8);
        const col = index % 8;
        return squareForDisplay(row, col, orientation);
      }),
    [orientation],
  );
  const lastSquares = useMemo(() => {
    const set = new Set<Square>();
    if (lastMove) {
      set.add(lastMove.from);
      set.add(lastMove.displayTo);
    }
    return set;
  }, [lastMove]);

  const positionText = useMemo(() => {
    const pieces: string[] = [];
    for (const [square, piece] of position.board) {
      pieces.push(`${pieceLabel(piece.role, piece.color)} on ${makeSquare(square)}`);
    }
    const sides = position.turn === 'white' ? 'White' : 'Black';
    return `Position: ${sides} to move${position.isCheck() ? ' in check' : ''}. ${pieces.length > 0 ? pieces.join(', ') : 'The board is empty'}.`;
  }, [position]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, displayIndex: number) => {
    const row = Math.floor(displayIndex / 8);
    const col = displayIndex % 8;
    let nextRow = row;
    let nextCol = col;
    if (event.key === 'ArrowUp') nextRow = Math.max(0, row - 1);
    else if (event.key === 'ArrowDown') nextRow = Math.min(7, row + 1);
    else if (event.key === 'ArrowLeft') nextCol = Math.max(0, col - 1);
    else if (event.key === 'ArrowRight') nextCol = Math.min(7, col + 1);
    else if (event.key === 'Home') {
      nextRow = row;
      nextCol = 0;
    } else if (event.key === 'End') {
      nextRow = row;
      nextCol = 7;
    } else return;
    event.preventDefault();
    refs.current[nextRow * 8 + nextCol]?.focus();
  };

  const boardStyle = {
    '--board-light': palette.light,
    '--board-dark': palette.dark,
    '--board-frame': palette.frame,
    '--board-coord': palette.coord,
  } as CSSProperties;

  const turnLabel = position.turn === 'white' ? 'White' : 'Black';

  const renderSquare = (square: Square, index: number) => {
    const row = Math.floor(index / 8);
    const col = index % 8;
    const piece = position.board.get(square);
    const isLight = (Math.floor(square / 8) + (square % 8)) % 2 === 1;
    const legal = legalMoves.filter((move) => move.displayTo === square);
    const isLegal = legal.length > 0;
    const isCapture = legal.some((move) => move.capture);
    const squareName = makeSquare(square);
    const labelParts: string[] = [squareName];
    if (piece) labelParts.push(pieceLabel(piece.role, piece.color));
    else labelParts.push('empty');
    if (isLegal) labelParts.push(isCapture ? 'legal capture' : 'legal destination');
    if (piece && selected !== null && selected !== square && isLegal) labelParts.push('target');
    if (lastSquares.has(square)) labelParts.push('last move');
    if (kingSquare === square) labelParts.push('in check');

    return (
      <button
        key={square}
        ref={(node) => {
          refs.current[index] = node;
        }}
        type="button"
        role="gridcell"
        className={[
          'board2d-square',
          isLight ? 'light' : 'dark',
          selected === square ? 'is-selected' : '',
          isLegal && !isCapture ? 'is-legal' : '',
          isCapture ? 'is-capture' : '',
          lastSquares.has(square) ? 'is-last' : '',
          kingSquare === square ? 'is-check' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label={labelParts.join(', ')}
        aria-selected={selected === square}
        data-square={squareName}
        tabIndex={index === 0 ? 0 : -1}
        disabled={!interactive}
        onPointerDown={(event) => {
          if (!interactive) return;
          skipClickRef.current = true;
          window.setTimeout(() => {
            skipClickRef.current = false;
          }, 450);
          pointerRef.current = { from: square, x: event.clientX, y: event.clientY };
          onSquareClick(square);
        }}
        onPointerUp={(event) => {
          const drag = pointerRef.current;
          pointerRef.current = null;
          if (!drag || !onDragMove) return;
          const distance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
          if (distance < 6) return;
          const node = document.elementFromPoint(event.clientX, event.clientY);
          const targetEl = node instanceof Element ? node.closest('.board2d-square') : null;
          const targetName = targetEl?.getAttribute('data-square');
          if (!targetName) return;
          const file = FILES.indexOf(targetName[0]);
          const rank = Number(targetName[1]) - 1;
          if (file < 0 || rank < 0 || rank > 7) return;
          const target = (file + rank * 8) as Square;
          if (target !== drag.from) onDragMove(drag.from, target);
        }}
        onClick={() => {
          if (skipClickRef.current) {
            skipClickRef.current = false;
            return;
          }
          onSquareClick(square);
        }}
        onKeyDown={(event) => onKeyDown(event, index)}
      >
        {row === 7 ? (
          <span className="board2d-file" aria-hidden="true">
            {FILES[orientation === 'white' ? col : 7 - col]}
          </span>
        ) : null}
        {col === 0 ? (
          <span className="board2d-rank" aria-hidden="true">
            {RANKS[orientation === 'white' ? row : 7 - row]}
          </span>
        ) : null}
        {piece ? (
          <img
            className={`board2d-piece ${piece.color}`}
            src={pieceImageSrc(piece.color, piece.role)}
            alt=""
            aria-hidden="true"
            draggable={false}
            decoding="async"
          />
        ) : null}
        <span className="board2d-dot" aria-hidden="true" />
        <span className="board2d-ring" aria-hidden="true" />
      </button>
    );
  };

  return (
    <div className="board2d-wrap" style={boardStyle}>
      <div className="board2d-meta">
        <span>2D board / keyboard accessible</span>
        <span>{orientation === 'white' ? 'White at the bottom' : 'Black at the bottom'}</span>
      </div>
      <p className="sr-only" id="board2d-position-text">
        {positionText}
      </p>
      <div className="board2d-frame">
        <div
          className="board2d"
          role="grid"
          aria-label={`Chessboard. ${turnLabel} to move.${position.isCheck() ? ' Check.' : ''}`}
          aria-describedby="board2d-position-text"
          aria-rowcount={8}
          aria-colcount={8}
        >
          {Array.from({ length: 8 }, (_, rowIndex) => (
            <div key={rowIndex} role="row" style={{ display: 'contents' }}>
              {displaySquares.slice(rowIndex * 8, rowIndex * 8 + 8).map((square, colIndex) => renderSquare(square, rowIndex * 8 + colIndex))}
            </div>
          ))}
        </div>
        {arrows && arrows.length > 0 ? (
          <svg className="board2d-arrows" viewBox="0 0 8 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            {arrows.map((arrow, index) => {
              const [x1, y1] = squareCentre(arrow.from, orientation);
              const [x2, y2] = squareCentre(arrow.to, orientation);
              const dx = x2 - x1;
              const dy = y2 - y1;
              const length = Math.hypot(dx, dy);
              if (length < 0.01) return null;
              const ux = dx / length;
              const uy = dy / length;
              const headLength = Math.min(0.52, length * 0.5);
              const headWidth = 0.3;
              const baseX = x2 - ux * headLength;
              const baseY = y2 - uy * headLength;
              const points = `${x2},${y2} ${baseX - uy * headWidth},${baseY + ux * headWidth} ${baseX + uy * headWidth},${baseY - ux * headWidth}`;
              return (
                <g key={`${arrow.from}-${arrow.to}-${index}`}>
                  <line x1={x1} y1={y1} x2={baseX} y2={baseY} className="board2d-arrow" />
                  <polygon points={points} className="board2d-arrow-head" />
                </g>
              );
            })}
          </svg>
        ) : null}
      </div>
      <div className="board2d-actions">
        <p className="footnote" style={{ margin: 0 }}>
          Arrow keys move between squares; Enter or Space selects. The same rules engine drives this board and the 3D
          board.
        </p>
      </div>
    </div>
  );
}
