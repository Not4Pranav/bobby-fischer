'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Square } from 'chessops/types';
import { findPlyBySan } from '@/features/chess/rules';
import { useMoveTree, type TreeNode } from '@/features/chess/useMoveTree';
import type { BoardHotspot, BoardOverlay, EnvironmentName, ReplayGame } from '@/features/chess/types';
import { usePvPreview } from '@/features/chess/usePvPreview';
import BoardSurface from './BoardSurface';
import CapturedTray from './CapturedTray';
import EngineDock from './EngineDock';
import PvPreviewBar from './PvPreviewBar';

export interface ChallengeAttempt {
  correct: boolean;
  hintsUsed: number;
  timeMs: number;
  san: string | null;
  uci: string | null;
}

export interface HistoricalChallengeProps {
  game: ReplayGame;
  targetSan: string;
  /** Zero-based occurrence when the target SAN appears more than once. */
  targetOccurrence?: number;
  concept: string;
  title: string;
  summary: string;
  prompt: string;
  context?: string;
  hints?: string[];
  idea?: string;
  difficulty?: string;
  mode: 'lab' | 'puzzle';
  environment?: EnvironmentName;
  hotspots?: BoardHotspot[];
  sourceLabel?: string;
  sourceUrl?: string;
  onAttempt?: (attempt: ChallengeAttempt) => void;
}

interface AnswerState extends ChallengeAttempt {
  targetSan: string;
}

function HistoricalChallengeInner({
  game,
  targetSan,
  targetOccurrence = 0,
  concept,
  title,
  summary,
  prompt,
  context,
  hints,
  idea,
  difficulty,
  mode,
  environment = 'room',
  hotspots,
  sourceLabel,
  sourceUrl,
  onAttempt,
  targetIndex,
}: HistoricalChallengeProps & { targetIndex: number }) {
  const targetMove = game.moves[targetIndex];
  const sideToMove: 'white' | 'black' = targetIndex % 2 === 0 ? 'white' : 'black';
  const [orientation, setOrientation] = useState<'white' | 'black'>(sideToMove);
  const [answer, setAnswer] = useState<AnswerState | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [engineToken, setEngineToken] = useState(0);
  const startTimeRef = useRef(0);
  const pvPreview = usePvPreview();
  const clearPreview = pvPreview.clear;

  useEffect(() => {
    startTimeRef.current = performance.now();
    setAnswer(null);
    setRevealed(false);
    setHintsRevealed(0);
    setOrientation(sideToMove);
  }, [game.id, sideToMove, targetOccurrence, targetSan]);

  const handleUserMove = useCallback(
    (node: TreeNode) => {
      if (answer) return;
      clearPreview();
      const correct = node.uci === targetMove.uci;
      const elapsed = Math.max(0, Math.round(performance.now() - startTimeRef.current));
      const attempt: ChallengeAttempt = {
        correct,
        hintsUsed: hintsRevealed,
        timeMs: elapsed,
        san: node.san,
        uci: node.uci,
      };
      setAnswer({ ...attempt, targetSan: targetMove.san });
      setRevealed(correct);
      setEngineToken((value) => value + 1);
      onAttempt?.(attempt);
    },
    [answer, clearPreview, hintsRevealed, onAttempt, targetMove.san, targetMove.uci],
  );

  const tree = useMoveTree({
    initialFen: game.initialFen,
    mainline: game.moves,
    startPly: targetIndex,
    onUserMove: handleUserMove,
  });

  const baseNodeId = targetIndex <= 0 ? 'root' : tree.mainlineIds[targetIndex - 1];
  const baseFen = tree.nodes[baseNodeId]?.fen ?? game.initialFen;
  const previewStep = pvPreview.preview ? pvPreview.preview.steps[pvPreview.preview.step] : null;
  const previewNext = pvPreview.preview ? pvPreview.preview.steps[pvPreview.preview.step + 1] : null;
  const previewOverlay: BoardOverlay | undefined =
    previewNext?.from != null && previewNext?.to != null
      ? { arrows: [{ from: previewNext.from, to: previewNext.to }] }
      : undefined;

  const startAgain = () => {
    tree.reset();
    clearPreview();
    setAnswer(null);
    setRevealed(false);
    setHintsRevealed(0);
    setOrientation(sideToMove);
    startTimeRef.current = performance.now();
  };

  const reveal = () => {
    tree.jumpToPly(targetIndex + 1);
    clearPreview();
    setRevealed(true);
  };

  const revealHint = () => {
    if (hintsRevealed < (hints?.length ?? 0)) setHintsRevealed((value) => value + 1);
  };

  const seconds = answer ? (answer.timeMs / 1000).toFixed(1) : null;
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
        <div style={{ position: 'relative' }}>
          <BoardSurface
          fen={previewStep ? previewStep.fen : tree.fen}
          orientation={orientation}
          boardTheme="walnut"
          pieceTheme="classic"
          selected={previewStep ? null : tree.selected}
          legalMoves={previewStep ? [] : tree.legalMoves}
          lastMove={previewStep ? previewStep.lastMove : tree.lastMove}
          kingSquare={previewStep ? null : tree.kingSquare}
          environment={environment}
          hotspots={hotspots}
          overlay={previewOverlay}
          interactive
          disabled={Boolean(tree.promotion) || Boolean(previewStep)}
          onSelectSquare={tree.selectSquare}
          onTryMove={tree.tryMoveFromTo}
        />
          {promotionPanel}
        </div>
        <CapturedTray fen={previewStep ? previewStep.fen : tree.fen} initialFen={game.initialFen} />
        {pvPreview.preview ? (
          <PvPreviewBar
            steps={pvPreview.preview.steps}
            step={pvPreview.preview.step}
            onStep={pvPreview.goTo}
            onExit={clearPreview}
          />
        ) : null}
        <div className="controls-row" role="group" aria-label="Challenge controls">
          <button type="button" className="control-button" onClick={() => setOrientation((value) => (value === 'white' ? 'black' : 'white'))}>
            Flip board
          </button>
          <button type="button" className="control-button" onClick={startAgain}>
            Start again
          </button>
          {answer && !revealed ? (
            <button type="button" className="control-button is-primary" onClick={reveal}>
              {mode === 'puzzle' ? 'Reveal Fischer’s move' : 'Reveal the recorded move'}
            </button>
          ) : null}
          {answer && revealed && tree.canGoForward ? (
            <button
              type="button"
              className="control-button is-primary"
              onClick={() => {
                clearPreview();
                tree.goForward();
              }}
            >
              Next recorded move
            </button>
          ) : null}
          {answer && tree.canGoBack && !tree.atStart ? (
            <button
              type="button"
              className="control-button"
              onClick={() => {
                clearPreview();
                tree.goBack();
              }}
            >
              Previous
            </button>
          ) : null}
        </div>
        <p className="footnote" style={{ marginTop: 12 }}>
          Drag a piece or click a piece and then a highlighted square. Legal moves are generated by chessops; the
          highlighted move is not an engine suggestion until the Stockfish panel is unlocked.
        </p>
      </div>

      <aside className="workspace-side">
        <div className="challenge-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }}>
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {mode === 'puzzle' ? 'Puzzle' : 'Experiment'} · {concept}
            </span>
            {difficulty ? <span className="note-tag">{difficulty}</span> : null}
          </div>
          <h3>{title}</h3>
          <p className="challenge-prompt">{prompt}</p>
          {context ? <p className="small">{context}</p> : null}
          {summary ? <p className="small">{summary}</p> : null}

          {!answer ? (
            <>
              {hints && hints.length > 0 ? (
                <>
                  <div className="challenge-actions">
                    <button type="button" className="control-button" onClick={revealHint} disabled={hintsRevealed >= hints.length}>
                      {hintsRevealed === 0 ? 'Hint' : 'Next hint'}
                    </button>
                    <span className="small">{hintsRevealed} / {hints.length} hints revealed</span>
                  </div>
                  {hintsRevealed > 0 ? (
                    <div className="hint-list" aria-live="polite">
                      {hints.slice(0, hintsRevealed).map((hint, index) => (
                        <p key={hint}>
                          {index + 1}. {hint}
                        </p>
                      ))}
                    </div>
                  ) : null}
                </>
              ) : null}
              <p className="footnote" style={{ marginTop: 14 }}>
                Choose a move for {sideToMove === 'white' ? 'White' : 'Black'}. The position is before{' '}
                {mode === 'puzzle' ? 'Fischer’s recorded move' : 'the recorded move'}.
              </p>
            </>
          ) : (
            <div className="challenge-verdict" aria-live="polite">
              <span className={`note-tag ${answer.correct ? 'documented' : 'interpretation'}`}>
                {answer.correct ? 'Matches the score' : 'Different move'}
              </span>
              <h4>{answer.correct ? 'You found the recorded move.' : 'The record plays a different move.'}</h4>
              <p>
                You chose <span className="mono">{answer.san}</span>.{' '}
                {mode === 'puzzle' ? 'Fischer’s recorded move is' : 'The recorded move is'}{' '}
                <span className="mono">{targetMove.san}</span>. The move is in the verified score; this note is not a
                claim about the player’s private reasoning.
              </p>
              <div className="challenge-history">
                <span>{answer.hintsUsed} hints</span>
                <span>{seconds}s</span>
                <span>Recorded game: {game.result}</span>
              </div>
              {idea ? <p style={{ marginTop: 14 }}>{idea}</p> : null}
            </div>
          )}

          <p className="source-line">
            {sourceLabel ? <span>{sourceLabel}</span> : <span>Think the move</span>}
            {sourceUrl ? (
              <a href={sourceUrl} target="_blank" rel="noreferrer">
                open source
              </a>
            ) : null}
          </p>
        </div>

        {idea ? (
          <div className="panel">
            <div className="panel-head">
              <h3>The idea</h3>
              <span className="note-tag interpretation">Interpretation</span>
            </div>
            <p className="small">{idea}</p>
          </div>
        ) : null}

        <EngineDock
          fen={baseFen}
          locked={!answer}
          active={!!answer}
          runToken={engineToken}
          targetUci={answer ? targetMove.uci : undefined}
          targetLabel={mode === 'puzzle' ? 'Fischer’s recorded move' : 'The recorded move'}
          title="Stockfish review"
          note="The engine starts after you choose a move. It analyses the position before the move, not the historical verdict. Stockfish’s top lines and the recorded move are labelled separately."
          onPreview={(pvUci) => pvPreview.start(baseFen, pvUci)}
          previewPv={pvPreview.preview?.pv ?? null}
        />
      </aside>
    </div>
  );
}

export default function HistoricalChallenge(props: HistoricalChallengeProps) {
  const targetIndex = useMemo(
    () => findPlyBySan(props.game.moves, props.targetSan, props.targetOccurrence ?? 0),
    [props.game.moves, props.targetOccurrence, props.targetSan],
  );
  if (targetIndex < 0) {
    return (
      <div className="error-state">
        The recorded move {props.targetSan} could not be found
        {props.targetOccurrence ? ` at occurrence ${(props.targetOccurrence ?? 0) + 1}` : ''} in this verified score.
        The position is not presented rather than inventing one.
      </div>
    );
  }
  return <HistoricalChallengeInner {...props} targetIndex={targetIndex} />;
}
