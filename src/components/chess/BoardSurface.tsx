'use client';

import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Role, Square } from 'chessops/types';
import type {
  BoardHotspot,
  BoardOrientation,
  BoardOverlay,
  BoardTheme,
  EnvironmentName,
  LastMove,
  LegalMove,
  PieceTheme,
} from '@/features/chess/types';
import { usePrefersReducedMotion } from '@/features/chess/usePrefersReducedMotion';
import Board2D from './Board2D';

const BoardStage = dynamic(() => import('@/components/three/BoardStage'), {
  ssr: false,
  loading: () => (
    <div className="stage-shell">
      <div className="stage-loading" role="status">
        Preparing the 3D board
      </div>
    </div>
  ),
});

class StageBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

export interface BoardSurfaceProps {
  fen: string;
  orientation: BoardOrientation;
  boardTheme: BoardTheme;
  pieceTheme: PieceTheme;
  selected: Square | null;
  legalMoves: LegalMove[];
  lastMove: LastMove | null;
  kingSquare: Square | null;
  environment?: EnvironmentName;
  hotspots?: BoardHotspot[];
  overlay?: BoardOverlay;
  interactive?: boolean;
  disabled?: boolean;
  onSelectSquare?: (square: Square) => void;
  onTryMove?: (from: Square, target: Square, promotion?: Role) => void;
}

export default function BoardSurface({
  fen,
  orientation,
  boardTheme,
  pieceTheme,
  selected,
  legalMoves,
  lastMove,
  kingSquare,
  environment = 'void',
  hotspots = [],
  overlay,
  interactive = true,
  disabled = false,
  onSelectSquare,
  onTryMove,
}: BoardSurfaceProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [mode, setMode] = useState<'3d' | '2d' | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const supported = detectWebGL();
    setWebgl(supported);
    setMode(!supported || reducedMotion ? '2d' : '3d');
  }, [reducedMotion]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const board2d = (
    <Board2D
      fen={fen}
      orientation={orientation}
      boardTheme={boardTheme}
      selected={selected}
      legalMoves={legalMoves}
      lastMove={lastMove}
      kingSquare={kingSquare}
      onSquareClick={onSelectSquare ?? (() => undefined)}
      onDragMove={onTryMove}
      interactive={interactive && !disabled}
      arrows={overlay?.arrows}
    />
  );

  if (mode === null) {
    return (
      <div ref={containerRef} className="board-surface-root">
        <div className="stage-shell">
          <div className="stage-loading" role="status">
            Preparing the board
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="board-surface-root">
      {mode === '3d' && webgl ? (
        inView ? (
          <StageBoundary fallback={board2d}>
            <BoardStage
              fen={fen}
              orientation={orientation}
              boardTheme={boardTheme}
              pieceTheme={pieceTheme}
              selected={selected}
              legalMoves={legalMoves}
              lastMove={lastMove}
              kingSquare={kingSquare}
              environment={environment}
              hotspots={hotspots}
              arrows={overlay?.arrows}
              interactive={interactive}
              disabled={disabled}
              onSelectSquare={onSelectSquare}
              onTryMove={onTryMove}
            />
          </StageBoundary>
        ) : (
          <div className="stage-shell">
            <div className="stage-loading" role="status">
              Preparing the 3D board
            </div>
          </div>
        )
      ) : (
        board2d
      )}
      <div className="controls-row" role="group" aria-label="Board rendering">
        <button
          type="button"
          className={`control-button${mode === '3d' ? ' is-primary' : ''}`}
          aria-pressed={mode === '3d'}
          disabled={!webgl}
          onClick={() => setMode('3d')}
        >
          3D board
        </button>
        <button
          type="button"
          className={`control-button${mode === '2d' ? ' is-primary' : ''}`}
          aria-pressed={mode === '2d'}
          onClick={() => setMode('2d')}
        >
          2D board
        </button>
        {webgl === false ? (
          <span className="footnote" role="status">
            WebGL is unavailable in this browser, so the accessible 2D board is shown.
          </span>
        ) : reducedMotion ? (
          <span className="footnote">Reduced motion is on. Camera moves are immediate; switch to 3D above.</span>
        ) : null}
      </div>
    </div>
  );
}
