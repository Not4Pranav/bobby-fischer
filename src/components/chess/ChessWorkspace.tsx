'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { makeSanAndPlay, parseSan } from 'chessops/san';
import { parseUci } from 'chessops/util';
import { normaliseSan, positionFromFen } from '@/features/chess/rules';
import { buildPositionUrl, type WorkspaceLinkTarget } from '@/features/chess/deepLink';
import { playWoodSound } from '@/features/chess/sound';
import { useBoardSettings } from '@/features/chess/useBoardSettings';
import { useMoveTree, type TreeNode } from '@/features/chess/useMoveTree';
import type { BoardHotspot, BoardOverlay, EnvironmentName, ReplayGame } from '@/features/chess/types';
import type { GameNote } from '@/data/gameNotes';
import { usePvPreview } from '@/features/chess/usePvPreview';
import BoardSurface from './BoardSurface';
import { BoardSettingsDisclosure } from './BoardSettingsRow';
import CapturedTray from './CapturedTray';
import EngineDock from './EngineDock';
import MoveList from './MoveList';
import PvPreviewBar from './PvPreviewBar';

export interface ChessWorkspaceProps {
  game: ReplayGame;
  notes?: GameNote[];
  environment?: EnvironmentName;
  hotspots?: BoardHotspot[];
  startPly?: number;
  linkPly?: number | null;
  linkTarget?: WorkspaceLinkTarget | null;
  compact?: boolean;
  cta?: ReactNode;
}

function findMainlineNode(mainline: TreeNode[], san: string | null, occurrence = 0): TreeNode | undefined {
  if (!san) return undefined;
  const key = normaliseSan(san);
  let seen = 0;
  for (const node of mainline) {
    if (!node.san || normaliseSan(node.san) !== key) continue;
    if (seen === occurrence) return node;
    seen += 1;
  }
  return undefined;
}

export default function ChessWorkspace({
  game,
  notes,
  environment = 'void',
  hotspots,
  startPly,
  linkPly = null,
  linkTarget = null,
  compact = false,
  cta,
}: ChessWorkspaceProps) {
  const settings = useBoardSettings();
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [playing, setPlaying] = useState(false);
  const [moveInput, setMoveInput] = useState('');
  const [moveError, setMoveError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const linkApplied = useRef(false);

  const onUserMove = useCallback(
    (node: TreeNode) => {
      const san = node.san ?? '';
      const name = san.includes('x') ? 'capture' : san.includes('+') || san.includes('#') ? 'check' : 'tap';
      playWoodSound(name, settings.soundOn, 0.085);
    },
    [settings.soundOn],
  );

  const tree = useMoveTree({
    initialFen: game.initialFen,
    mainline: game.moves,
    startPly,
    onUserMove,
  });

  const pvPreview = usePvPreview();
  const clearPreview = pvPreview.clear;
  const previewStep = pvPreview.preview ? pvPreview.preview.steps[pvPreview.preview.step] : null;
  const previewNext = pvPreview.preview ? pvPreview.preview.steps[pvPreview.preview.step + 1] : null;
  const previewOverlay: BoardOverlay | undefined =
    previewNext?.from != null && previewNext?.to != null
      ? { arrows: [{ from: previewNext.from, to: previewNext.to }] }
      : undefined;

  useEffect(() => {
    if (linkApplied.current) return;
    if (linkPly === null || linkPly === undefined || linkPly <= 0) return;
    linkApplied.current = true;
    tree.jumpToPly(linkPly);
  }, [linkPly, tree]);

  const mainline = useMemo(() => {
    const list: TreeNode[] = [];
    let cursor: TreeNode | undefined = tree.nodes.root;
    let guard = 0;
    while (cursor && guard < 1000) {
      const nextId: string | undefined = cursor.children.find((id) => tree.nodes[id]?.isMain);
      if (!nextId) break;
      cursor = tree.nodes[nextId];
      if (cursor) list.push(cursor);
      guard += 1;
    }
    return list;
  }, [tree.nodes]);

  const noteTargets = useMemo(() => {
    const targets: { note: GameNote; nodeId: string }[] = [];
    for (const note of notes ?? []) {
      const node = findMainlineNode(mainline, note.san, note.occurrence ?? 0);
      if (node) targets.push({ note, nodeId: node.id });
    }
    return targets;
  }, [mainline, notes]);

  const annotatedIds = useMemo(
    () => new Set(noteTargets.map((target) => target.nodeId)),
    [noteTargets],
  );

  const currentMainlineId = tree.current.isMain ? tree.currentId : null;
  const activeNotes = useMemo(
    () =>
      currentMainlineId === null
        ? []
        : noteTargets.filter((target) => target.nodeId === currentMainlineId).map((target) => target.note),
    [currentMainlineId, noteTargets],
  );

  const currentPly = tree.path.length - 1;
  const isVariation = tree.path.some((node) => node.parentId !== null && !node.isMain );
  const mainlineEnd = tree.atMainlineEnd && !isVariation;
  const recordedStatus =
    game.forfeit && mainlineEnd
      ? 'Forfeit'
      : mainlineEnd
        ? tree.status.over
          ? tree.status.label
          : 'Recorded result'
        : tree.status.label;
  const recordedDetail =
    game.forfeit && mainlineEnd
      ? 'The point was awarded to Spassky; no moves were played.'
      : mainlineEnd
        ? tree.status.over
          ? tree.status.detail
          : `${game.result} · ${game.resultText}`
        : tree.status.detail;

  useEffect(() => {
    if (!playing) return;
    if (!tree.canGoForward) {
      setPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      tree.goForward();
    }, 680);
    return () => window.clearInterval(timer);
  }, [playing, tree]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const pause = useCallback(() => setPlaying(false), []);

  const handleSelectSquare = useCallback(
    (square: Parameters<typeof tree.selectSquare>[0]) => {
      setPlaying(false);
      clearPreview();
      tree.selectSquare(square);
    },
    [clearPreview, tree],
  );

  const handleTryMove = useCallback(
    (from: Parameters<typeof tree.tryMoveFromTo>[0], target: Parameters<typeof tree.tryMoveFromTo>[1]) => {
      setPlaying(false);
      clearPreview();
      tree.tryMoveFromTo(from, target);
    },
    [clearPreview, tree],
  );

  const navigateTo = useCallback(
    (id: string) => {
      setPlaying(false);
      clearPreview();
      tree.navigate(id);
    },
    [clearPreview, tree],
  );

  const jumpToPly = useCallback(
    (ply: number) => {
      setPlaying(false);
      clearPreview();
      tree.jumpToPly(ply);
    },
    [clearPreview, tree],
  );

  const jumpToEnd = useCallback(() => {
    setPlaying(false);
    clearPreview();
    tree.jumpToEnd();
  }, [clearPreview, tree]);

  const goBack = useCallback(() => {
    setPlaying(false);
    clearPreview();
    tree.goBack();
  }, [clearPreview, tree]);

  const goForward = useCallback(() => {
    setPlaying(false);
    clearPreview();
    tree.goForward();
  }, [clearPreview, tree]);

  const reset = useCallback(() => {
    setPlaying(false);
    clearPreview();
    tree.reset();
  }, [clearPreview, tree]);

  const togglePlay = () => {
    clearPreview();
    if (!tree.canGoForward) {
      jumpToPly(0);
      setPlaying(true);
      return;
    }
    setPlaying((value) => !value);
  };

  const jumpToNote = (note: GameNote) => {
    const node = findMainlineNode(mainline, note.san, note.occurrence ?? 0);
    if (node) {
      setPlaying(false);
      clearPreview();
      tree.navigate(node.id);
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goBack();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goForward();
      } else if (event.key === 'Home') {
        event.preventDefault();
        jumpToPly(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        jumpToEnd();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goBack, goForward, jumpToEnd, jumpToPly]);

  const submitMove = () => {
    const text = moveInput.trim();
    if (!text) return;
    setPlaying(false);
    const pos = positionFromFen(tree.fen);
    let move = parseUci(text);
    if (!move) {
      try {
        move = parseSan(pos, text);
      } catch {
        move = undefined;
      }
    }
    if (!move) {
      setMoveError('Not a legal move in this position.');
      return;
    }
    try {
      makeSanAndPlay(pos.clone(), move);
    } catch {
      setMoveError('Not a legal move in this position.');
      return;
    }
    clearPreview();
    setMoveError(null);
    setMoveInput('');
    tree.playMove(move);
  };

  const copyText = async (text: string, label: string) => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else window.prompt('Copy', text);
      setCopyStatus(label);
    } catch {
      setCopyStatus('Copy failed');
    }
    window.setTimeout(() => setCopyStatus(null), 2200);
  };

  const pgnForCopy = (): string => {
    if (game.pgn) return game.pgn;
    const moves = mainline
      .map((node, index) => `${index % 2 === 0 ? `${Math.floor(index / 2) + 1}. ` : ''}${node.san ?? ''}`)
      .join(' ');
    return [
      `[Event "${game.event}"]`,
      `[Site "${game.site}"]`,
      `[Date "${game.date}"]`,
      `[White "${game.white}"]`,
      `[Black "${game.black}"]`,
      `[Result "${game.result}"]`,
      '',
      moves,
      '',
    ].join('\n');
  };

  const mainlinePly = tree.path.filter((node) => node.isMain).length - 1;
  const positionLink = linkTarget ? buildPositionUrl(linkTarget, mainlinePly) : null;
  const copyPositionLink = () => {
    if (!positionLink) return;
    void copyText(`${window.location.origin}${positionLink}`, 'Link copied');
  };
  const announcement = tree.current.san
    ? `Move ${tree.current.san}. ${tree.turn === 'white' ? 'White' : 'Black'} to move.`
    : `Start of the position. ${tree.turn === 'white' ? 'White' : 'Black'} to move.`;

  const sliderValue = Math.max(0, Math.min(currentPly, mainline.length));
  const flipBoard = () => setOrientation((value) => (value === 'white' ? 'black' : 'white'));

  const promotionPanel = tree.promotion ? (
    <div className="promotion-picker" role="dialog" aria-label="Choose a promotion piece">
      <p>Promote the pawn</p>
      <div className="promotion-row">
        <button type="button" onClick={() => tree.choosePromotion('queen')} aria-label="Promote to queen">
          ♕
        </button>
        <button type="button" onClick={() => tree.choosePromotion('rook')} aria-label="Promote to rook">
          ♖
        </button>
        <button type="button" onClick={() => tree.choosePromotion('bishop')} aria-label="Promote to bishop">
          ♗
        </button>
        <button type="button" onClick={() => tree.choosePromotion('knight')} aria-label="Promote to knight">
          ♘
        </button>
      </div>
      <button type="button" className="text-button" style={{ alignSelf: 'flex-start' }} onClick={tree.cancelPromotion}>
        Cancel move
      </button>
    </div>
  ) : null;

  return (
    <div className={compact ? 'workspace-compact' : 'workspace'}>
      <div className="workspace-main">
        <div style={{ position: 'relative' }}>
          <BoardSurface
            fen={previewStep ? previewStep.fen : tree.fen}
            orientation={orientation}
            boardTheme={settings.boardTheme}
            pieceTheme={settings.pieceTheme}
            selected={previewStep ? null : tree.selected}
            legalMoves={previewStep ? [] : tree.legalMoves}
            lastMove={previewStep ? previewStep.lastMove : tree.lastMove}
            kingSquare={previewStep ? null : tree.kingSquare}
            environment={environment}
            hotspots={hotspots}
            overlay={previewOverlay}
            interactive
            disabled={Boolean(tree.promotion) || Boolean(previewStep)}
            onSelectSquare={handleSelectSquare}
            onTryMove={handleTryMove}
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
        <BoardSettingsDisclosure settings={settings} orientation={orientation} onFlip={flipBoard} />

        <div className="status-line" role="status">
          <span>
            <strong>{recordedStatus}</strong>
            {recordedDetail ? ` — ${recordedDetail}` : ''}
          </span>
          {game.forfeit && mainlineEnd ? (
            <span className="note-tag documented">No moves played</span>
          ) : isVariation ? (
            <span className="note-tag interpretation">Variation · not the historical score</span>
          ) : mainlineEnd ? (
            <span className="note-tag documented">Recorded result · {game.result}</span>
          ) : (
            <span>Ply {currentPly} of {mainline.length}</span>
          )}
        </div>

        <div className="controls-row" role="group" aria-label="Move navigation">
          <button type="button" className="control-button" onClick={() => jumpToPly(0)} disabled={currentPly === 0}>
            Start
          </button>
          <button type="button" className="control-button" onClick={goBack} disabled={!tree.canGoBack}>
            Undo
          </button>
          <button type="button" className="control-button is-primary" onClick={togglePlay}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="control-button" onClick={goForward} disabled={!tree.canGoForward}>
            Redo
          </button>
          <button
            type="button"
            className="control-button"
            onClick={jumpToEnd}
            disabled={mainline.length === 0 || (tree.atMainlineEnd && !isVariation)}
          >
            End
          </button>
          <button type="button" className="control-button" onClick={reset}>
            Reset board
          </button>
          {isVariation ? (
            <button
              type="button"
              className="control-button"
              onClick={() => {
                setPlaying(false);
                tree.goToMainlineFromCurrent();
              }}
            >
              Return to mainline
            </button>
          ) : null}
        </div>

        {mainline.length > 0 ? (
          <div className="playback-line">
            <label className="sr-only" htmlFor={`ply-range-${game.id}`}>
              Move position
            </label>
            <input
              id={`ply-range-${game.id}`}
              type="range"
              min={0}
              max={mainline.length}
              value={sliderValue}
              onChange={(event) => jumpToPly(Number(event.target.value))}
            />
            <span className="ply-readout">
              {Math.min(currentPly, mainline.length)} / {mainline.length}
            </span>
          </div>
        ) : null}

        <div className="study-row" role="group" aria-label="Study tools">
          <form
            className="move-entry"
            onSubmit={(event) => {
              event.preventDefault();
              submitMove();
            }}
          >
            <label className="sr-only" htmlFor={`move-input-${game.id}`}>
              Play a move in SAN or UCI
            </label>
            <input
              id={`move-input-${game.id}`}
              type="text"
              value={moveInput}
              onChange={(event) => {
                setMoveInput(event.target.value);
                setMoveError(null);
              }}
              placeholder="Play a move: Nf3, e2e4, e8=Q"
              autoComplete="off"
              spellCheck={false}
            />
            <button type="submit" className="control-button">
              Play move
            </button>
          </form>
          <div className="study-actions">
            <button type="button" className="control-button" onClick={() => void copyText(tree.fen, 'FEN copied')}>
              Copy FEN
            </button>
            <button type="button" className="control-button" onClick={() => void copyText(pgnForCopy(), 'PGN copied')}>
              Copy PGN
            </button>
            {linkTarget ? (
              <button type="button" className="control-button" onClick={copyPositionLink}>
                Copy link
              </button>
            ) : null}
            <span className="footnote" role="status" aria-live="polite">
              {copyStatus ?? ''}
            </span>
          </div>
          {moveError ? (
            <p className="move-error" role="alert">
              {moveError}
            </p>
          ) : null}
          <p className="footnote study-hint">
            Keys: ← back · → forward · Home start · End end. Moves accept SAN or UCI; variations stay in the tree.
          </p>
        </div>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>

        {compact ? (
          <p className="footnote" style={{ marginTop: 14 }}>
            Drag a piece or use the controls to explore this position. Any move away from the recorded line creates a
            variation; Reset returns to the score.
          </p>
        ) : null}
      </div>

      {!compact ? (
        <aside className="workspace-side">
          {cta}

          <MoveList
            mainline={mainline}
            currentId={tree.currentId}
            currentPath={tree.path}
            annotatedIds={annotatedIds}
            variations={tree.variationsAtCurrent}
            onNavigate={navigateTo}
            onReturnToMainline={() => {
              setPlaying(false);
              tree.goToMainlineFromCurrent();
            }}
            emptyMessage={game.forfeit ? 'No moves were played; the point was awarded to Spassky.' : undefined}
          />

          <div className="panel">
            <div className="panel-head">
              <h3>The record</h3>
              <span>{game.eco || 'Archive'}</span>
            </div>
            <p className="small" style={{ marginBottom: 10 }}>
              {game.event}
              {game.site ? ` · ${game.site}` : ''}
              {game.date ? ` · ${game.date}` : ''}
            </p>
            {game.opening ? (
              <p className="small" style={{ marginBottom: 10 }}>
                Opening: {game.opening}
              </p>
            ) : null}
            {game.context ? <p style={{ fontSize: 14, color: 'var(--ivory-soft)' }}>{game.context}</p> : null}
            <p className="source-line">
              <span>Source: {game.sourceName}</span>
              {game.sourceUrl ? (
                <a href={game.sourceUrl} target="_blank" rel="noreferrer">
                  open record
                </a>
              ) : null}
            </p>
          </div>

          {notes && notes.length > 0 ? (
            <div className="panel">
              <div className="panel-head">
                <h3>Annotations</h3>
                <span>{notes.length} marked</span>
              </div>
              {activeNotes.length > 0 ? (
                activeNotes.map((note) => (
                  <div key={`${note.san}-${note.title}`} style={{ marginBottom: 16 }}>
                    <span className={`note-tag ${note.kind}`}>{note.kind === 'documented' ? 'Documented' : 'Interpretation'}</span>
                    <h4 style={{ margin: '10px 0 6px', fontSize: 21 }}>{note.title}</h4>
                    <p className="small" style={{ marginBottom: 6 }}>{note.text}</p>
                    <p className="source-line" style={{ marginTop: 6 }}>
                      <a href={note.sourceUrl} target="_blank" rel="noreferrer">
                        {note.sourceLabel}
                      </a>
                    </p>
                  </div>
                ))
              ) : (
                <p className="small">No annotation is attached to this ply. Marked moves appear with a dot in the record.</p>
              )}
              <div className="challenge-history" aria-label="Jump to an annotation">
                {notes.map((note) => (
                  <button
                    key={`${note.san}-${note.title}`}
                    type="button"
                    className="variation-button"
                    onClick={() => jumpToNote(note)}
                  >
                    {note.san} · {note.kind === 'documented' ? 'documented' : 'interpretation'}
                  </button>
                ))}
              </div>
              <p className="footnote" style={{ marginTop: 12 }}>
                “Interpretation” is this archive’s historical reading. “Documented” marks a fact or quotation in the
                record. Stockfish output is always kept in its own engine panel.
              </p>
            </div>
          ) : null}

          <EngineDock
            fen={tree.fen}
            title="Stockfish analysis"
            note="This engine evaluates the position on the board. Use it to compare the recorded continuation with modern alternatives; the evaluation is not part of the historical record."
            onPreview={(pvUci) => pvPreview.start(tree.fen, pvUci)}
            previewPv={pvPreview.preview?.pv ?? null}
          />
        </aside>
      ) : null}
    </div>
  );
}
