'use client';

import { useCallback, useMemo, useState } from 'react';
import { chess960Position, randomChess960Index } from '@/features/chess/chess960';
import { playWoodSound } from '@/features/chess/sound';
import { useBoardSettings } from '@/features/chess/useBoardSettings';
import { useMoveTree, type TreeNode } from '@/features/chess/useMoveTree';
import { BoardSettingsDisclosure } from './BoardSettingsRow';
import BoardSurface from './BoardSurface';
import CapturedTray from './CapturedTray';

export default function Chess960Lab() {
  const [index, setIndex] = useState(518);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const settings = useBoardSettings();
  const position = useMemo(() => chess960Position(index), [index]);

  const onUserMove = useCallback(
    (node: TreeNode) => {
      const san = node.san ?? '';
      const name = san.includes('x') ? 'capture' : san.includes('+') || san.includes('#') ? 'check' : 'tap';
      playWoodSound(name, settings.soundOn, 0.085);
    },
    [settings.soundOn],
  );

  const tree = useMoveTree({
    initialFen: position.fen,
    mainline: [],
    onUserMove,
  });

  const chooseIndex = (next: number) => {
    setIndex(((next % 960) + 960) % 960);
    setOrientation('white');
  };

  const statusLabel = tree.status.label;
  const statusDetail = tree.status.detail;
  const promotionPanel = tree.promotion ? (
    <div className="promotion-picker" role="dialog" aria-label="Choose a promotion piece">
      <p>Promote the pawn</p>
      <div className="promotion-row">
        <button type="button" onClick={() => tree.choosePromotion('queen')} aria-label="Promote to queen">♕</button>
        <button type="button" onClick={() => tree.choosePromotion('rook')} aria-label="Promote to rook">♖</button>
        <button type="button" onClick={() => tree.choosePromotion('bishop')} aria-label="Promote to bishop">♗</button>
        <button type="button" onClick={() => tree.choosePromotion('knight')} aria-label="Promote to knight">♘</button>
      </div>
      <button type="button" className="text-button" style={{ alignSelf: 'flex-start' }} onClick={tree.cancelPromotion}>
        Cancel move
      </button>
    </div>
  ) : null;

  return (
    <div className="workspace">
      <div className="workspace-main">
        <div className="position-number">
          <strong>{position.index}</strong>
          <span>Scharnagl index · 0–959</span>
        </div>
        <div style={{ position: 'relative' }}>
          <BoardSurface
            fen={tree.fen}
            orientation={orientation}
            boardTheme={settings.boardTheme}
            pieceTheme={settings.pieceTheme}
            selected={tree.selected}
            legalMoves={tree.legalMoves}
            lastMove={tree.lastMove}
            kingSquare={tree.kingSquare}
            environment="room"
            interactive
            disabled={Boolean(tree.promotion)}
            onSelectSquare={tree.selectSquare}
            onTryMove={tree.tryMoveFromTo}
          />
          {promotionPanel}
        </div>
        <CapturedTray fen={tree.fen} initialFen={position.fen} />
        <div className="controls-row" role="group" aria-label="Chess960 position controls">
          <button type="button" className="control-button is-primary" onClick={() => chooseIndex(randomChess960Index())}>
            Generate another position
          </button>
          <button type="button" className="control-button" onClick={() => chooseIndex(518)}>
            Standard · 518
          </button>
          <button type="button" className="control-button" onClick={() => chooseIndex(index - 1)}>
            Previous SP
          </button>
          <button type="button" className="control-button" onClick={() => chooseIndex(index + 1)}>
            Next SP
          </button>
        </div>
        <div className="controls-row" role="group" aria-label="Game and board controls">
          <button type="button" className="control-button" onClick={() => setOrientation((value) => (value === 'white' ? 'black' : 'white'))}>
            Flip board · {orientation === 'white' ? 'White at bottom' : 'Black at bottom'}
          </button>
          <button type="button" className="control-button" onClick={() => tree.goBack()} disabled={!tree.canGoBack}>
            Undo
          </button>
          <button type="button" className="control-button" onClick={() => tree.goForward()} disabled={!tree.canGoForward}>
            Redo
          </button>
          <button type="button" className="control-button" onClick={tree.reset}>
            Reset board
          </button>
        </div>
        <BoardSettingsDisclosure
          settings={settings}
          orientation={orientation}
          onFlip={() => setOrientation((value) => (value === 'white' ? 'black' : 'white'))}
          showFlip={false}
        />
        <div className="status-line" role="status">
          <span>
            <strong>{statusLabel}</strong>
            {statusDetail ? ` — ${statusDetail}` : ''}
          </span>
          <span>
            {tree.turn === 'white' ? 'White' : 'Black'} to move · {tree.path.length - 1} plies
          </span>
          <span className="mono">{position.backRank}</span>
        </div>
        <p className="footnote" style={{ marginTop: 12 }}>
          Local two-player game. White and Black share this board; use Flip board between moves if that helps. The
          rules engine is chessops; castling uses the Chess960 rule even when the king and rook begin on unusual
          squares.
        </p>
      </div>

      <aside className="workspace-side">
        <div className="panel">
          <div className="panel-head">
            <h3>How Chess960 differs</h3>
            <span>FIDE rules</span>
          </div>
          <p className="small">
            The back rank is one of 960 arrangements. Bishops stand on opposite-coloured squares; the king stands
            between the rooks; the pieces otherwise retain their normal moves.
          </p>
          <ul className="rules-list">
            <li>
              Castling ends with the king on c1 or g1 (c8 or g8) and the rook on d1 or f1 (d8 or f8), regardless of
              where they started.
            </li>
            <li>
              Every square between the king and its destination, and between the rook and its destination, must be empty
              except for the king and the castling rook.
            </li>
            <li>
              The king may not start in check, cross an attacked square or finish in check. The rook may be attacked.
            </li>
            <li>
              In Chess960 notation the move is entered as king-to-rook; this board resolves it as a legal castling
              move.
            </li>
          </ul>
          <p className="source-line">
            <a href="https://handbook.fide.com/chapter/GuidelinesII" target="_blank" rel="noreferrer">
              FIDE: Guidelines II — Chess960 Rules
            </a>
            <a href="https://en.wikipedia.org/wiki/Chess960" target="_blank" rel="noreferrer">
              Wikipedia: Chess960
            </a>
          </p>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>The numbering</h3>
            <span>0–959</span>
          </div>
          <p className="small">
            This laboratory uses the Scharnagl numbering 0–959. The traditional starting position, RNBQKBNR, is 518.
          </p>
          <p className="small">
            Fischer announced his randomized chess format in Buenos Aires in 1996. FIDE later codified it as Chess960.
            The random element is in the start position; the game is otherwise standard chess.
          </p>
          <p className="code-line mono" style={{ overflowWrap: 'anywhere' }}>
            {position.fen}
          </p>
        </div>
      </aside>
    </div>
  );
}
