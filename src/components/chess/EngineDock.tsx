'use client';

import { useEffect, useMemo } from 'react';
import type { Role } from 'chessops/types';
import { sanVariation } from '@/features/chess/rules';
import { useEngine } from '@/features/chess/engine';

export interface EngineDockProps {
  fen: string;
  chess960?: boolean;
  active?: boolean;
  locked?: boolean;
  targetUci?: string;
  targetLabel?: string;
  runToken?: number;
  title?: string;
  note?: string;
  previewPv?: string[] | null;
  onPreview?: (pvUci: string[] | null) => void;
}

const ROLE_ORDER: Role[] = ['queen', 'rook', 'bishop', 'knight'];

export default function EngineDock({
  fen,
  chess960 = false,
  active = false,
  locked = false,
  targetUci,
  targetLabel = 'The recorded move',
  runToken = 0,
  title = 'Stockfish analysis',
  note,
  previewPv = null,
  onPreview,
}: EngineDockProps) {
  const engine = useEngine();
  const { analyze, stop } = engine;

  useEffect(() => {
    if (!active) {
      stop();
      return;
    }
    analyze(fen, chess960);
    // runToken is the deliberate trigger; changing fen alone does not start a search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, runToken]);

  useEffect(() => () => stop(), [stop]);

  const currentTurn = fen.split(' ')[1] === 'b' ? 'black' : 'white';
  const lines = useMemo(() => {
    if (engine.fen !== fen) return [];
    return engine.lines.map((line) => ({
      ...line,
      score: formatScore(currentTurn, line.scoreCp, line.scoreMate),
      san: sanVariation(fen, line.pvUci, 8),
    }));
  }, [currentTurn, engine.fen, engine.lines, fen]);

  const loading = engine.status === 'loading';
  const analysing = engine.status === 'analysing';
  const error = engine.status === 'error';
  const hasFreshLines = !locked && engine.fen === fen && engine.lines.length > 0;
  const targetLine = targetUci
    ? engine.fen === fen
      ? engine.lines.findIndex((line) => line.pvUci[0] === targetUci)
      : -1
    : -1;

  const topLine = hasFreshLines ? engine.lines[0] : null;
  let whiteShare: number | null = null;
  if (topLine) {
    if (topLine.scoreMate !== undefined) {
      const signed = currentTurn === 'white' ? topLine.scoreMate : -topLine.scoreMate;
      whiteShare = signed > 0 ? 100 : 0;
    } else if (topLine.scoreCp !== undefined) {
      const signed = currentTurn === 'white' ? topLine.scoreCp : -topLine.scoreCp;
      const clamped = Math.max(-600, Math.min(600, signed));
      whiteShare = 50 + (clamped / 600) * 48;
    }
  }

  return (
    <section className="engine-dock" aria-label={title}>
      <div className="engine-dock-head">
        <h3>{title}</h3>
        <span className="note-tag engine">Engine · not historical</span>
      </div>
      <p className="engine-status" role="status">
        {loading ? (
          <>Loading the local WebAssembly build. No position is sent anywhere.</>
        ) : error ? (
          <>{engine.error ?? 'The engine could not be started.'}</>
        ) : analysing ? (
          <>
            <strong>{engine.engineName}</strong> · searching to depth {engine.depth || '—'} · MultiPV 3
          </>
        ) : engine.status === 'ready' ? (
          <>
            <strong>{engine.engineName}</strong> · ready · depth {engine.depth || '—'} · MultiPV 3
          </>
        ) : locked ? (
          <>The engine is available after you choose a move.</>
        ) : (
          <>Stockfish has not been started. It loads only when you ask for an evaluation.</>
        )}
      </p>

      {hasFreshLines && whiteShare !== null ? (
        <div className="engine-evalbar-row">
          <div
            className="engine-evalbar"
            role="img"
            aria-label={`Stockfish evaluation: ${lines[0]?.score ?? '—'} from White’s perspective`}
          >
            <span className="engine-evalbar-white" style={{ width: `${Math.max(2, Math.min(98, whiteShare))}%` }} />
          </div>
          <span className="mono engine-evalbar-label">{lines[0]?.score ?? '—'}</span>
        </div>
      ) : null}

      {hasFreshLines ? (
        <ol className="engine-lines">
          {lines.map((line) => {
            const pvKey = line.pvUci.join(',');
            const previewing = !!previewPv && previewPv.join(',') === pvKey;
            return (
              <li key={`${line.multipv}-${line.pvUci[0] ?? 'line'}`} className="engine-line">
                <span className="engine-eval">{line.score}</span>
                <span className="engine-pv">
                  <span style={{ color: 'var(--silver)' }}>{line.multipv}. </span>
                  {line.san.length ? line.san.join(' ') : line.pvUci.slice(0, 7).join(' ')}
                </span>
                {onPreview ? (
                  <button
                    type="button"
                    className={`engine-preview-button${previewing ? ' is-active' : ''}`}
                    aria-pressed={previewing}
                    onClick={() => onPreview(previewing ? null : line.pvUci)}
                  >
                    {previewing ? 'Previewing' : 'Preview'}
                  </button>
                ) : null}
              </li>
            );
          })}
        </ol>
      ) : analysing ? (
        <p className="small">Stockfish is working. Lines will appear when the first principal variation arrives.</p>
      ) : null}

      {hasFreshLines && targetUci && !locked ? (
        <p className="engine-note" role="status">
          {targetLine >= 0
            ? `${targetLabel} appears in Stockfish’s top ${lines.length} at depth ${engine.depth}, line ${targetLine + 1}.`
            : `${targetLabel} is not among Stockfish’s top ${lines.length} lines at depth ${engine.depth}. This compares the record with the engine; it does not change the score.`}
        </p>
      ) : null}

      {note ? <p className="engine-note">{note}</p> : null}
      <p className="engine-note">
        Evaluations are shown from White’s perspective and come from the engine at the stated depth. They are not
        statements about Fischer’s thoughts. Engine: Stockfish 16, GPL-3.0;{' '}
        <a href="/engine/COPYING.txt" style={{ borderBottom: '1px solid var(--line-strong)' }}>
          licence
        </a>{' '}
        ·{' '}
        <a
          href="https://github.com/official-stockfish/Stockfish"
          style={{ borderBottom: '1px solid var(--line-strong)' }}
          rel="noreferrer"
          target="_blank"
        >
          source
        </a>
        .
      </p>

      <div className="engine-actions">
        <button
          type="button"
          className="control-button is-primary"
          onClick={() => analyze(fen, chess960)}
          disabled={analysing || loading || locked}
        >
          {engine.status === 'idle' ? 'Analyse position' : 'Analyse again'}
        </button>
        {analysing ? (
          <button type="button" className="control-button" onClick={stop}>
            Stop
          </button>
        ) : null}
        {error ? (
          <button type="button" className="control-button" onClick={() => analyze(fen, chess960)}>
            Retry
          </button>
        ) : null}
      </div>
    </section>
  );
}

function formatScore(turn: 'white' | 'black', cp?: number, mate?: number): string {
  if (mate !== undefined) {
    const signed = turn === 'white' ? mate : -mate;
    return `${signed > 0 ? '+' : '−'}M${Math.abs(signed)}`;
  }
  if (cp === undefined) return '—';
  const signed = turn === 'white' ? cp : -cp;
  const pawns = signed / 100;
  return `${pawns > 0 ? '+' : pawns < 0 ? '−' : ''}${Math.abs(pawns).toFixed(2)}`;
}

export { ROLE_ORDER };
