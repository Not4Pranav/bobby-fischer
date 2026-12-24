'use client';

import { useEffect, useRef, useState } from 'react';
import { INITIAL_FEN, fenFromPosition, parsePgnCollection, positionFromFen, resultLabel } from '@/features/chess/rules';
import { readLocal, writeLocal } from '@/features/chess/storage';
import type { ReplayGame } from '@/features/chess/types';
import ChessWorkspace from './ChessWorkspace';

const WORKBENCH_KEY = 'fischer-workbench-v1';

interface WorkbenchStored {
  mode: Mode;
  text: string;
}

type Mode = 'pgn' | 'fen';

function gameFromPgn(pgn: string): ReplayGame[] {
  const parsed = parsePgnCollection(pgn);
  return parsed.map((entry, index) => {
    const headers = entry.headers;
    return {
      id: `workbench-pgn-${index}`,
      title: `${headers.White ?? 'White'} vs ${headers.Black ?? 'Black'}`,
      white: headers.White ?? 'White',
      black: headers.Black ?? 'Black',
      result: entry.result,
      resultText: resultLabel(entry.result),
      event: headers.Event ?? 'Workbench PGN',
      site: headers.Site ?? '',
      date: headers.Date ?? '',
      eco: headers.ECO ?? '',
      opening: headers.Opening ?? '',
      initialFen: entry.initialFen,
      moves: entry.moves,
      pgn: entry.pgn,
      sourceName: 'Pasted PGN (local workbench)',
      context:
        'Loaded from a pasted PGN in the workbench. The moves are parsed by chessops on this device and are not part of the archive corpus.',
    };
  });
}

function gameFromFen(raw: string): ReplayGame | null {
  try {
    const pos = positionFromFen(raw.trim());
    return {
      id: 'workbench-fen',
      title: 'Position from FEN',
      white: 'White',
      black: 'Black',
      result: '*',
      resultText: 'Unfinished',
      event: 'Workbench position',
      site: '',
      date: '',
      eco: '',
      opening: '',
      initialFen: fenFromPosition(pos),
      moves: [],
      pgn: '',
      sourceName: 'Pasted FEN (local workbench)',
      context:
        'A position loaded from FEN. Moves played here are local variations and are not part of the archive record.',
    };
  } catch {
    return null;
  }
}

export interface WorkbenchProps {
  initialText?: string;
  initialMode?: Mode;
  autoLoad?: boolean;
}

export default function Workbench({ initialText, initialMode, autoLoad = false }: WorkbenchProps) {
  const [mode, setMode] = useState<Mode>(initialMode ?? 'pgn');
  const [text, setText] = useState(initialText ?? '');
  const [games, setGames] = useState<ReplayGame[] | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loadedAt, setLoadedAt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const sharedApplied = useRef(false);

  useEffect(() => {
    if (initialText !== undefined) return;
    const stored = readLocal<WorkbenchStored | null>(WORKBENCH_KEY, null);
    if (stored && (stored.mode === 'pgn' || stored.mode === 'fen') && typeof stored.text === 'string') {
      setMode(stored.mode);
      setText(stored.text);
    }
  }, [initialText]);

  useEffect(() => {
    if (initialText === undefined || sharedApplied.current) return;
    sharedApplied.current = true;
    setMode(initialMode ?? 'pgn');
    setText(initialText);
    if (autoLoad && initialText.trim().length > 0) {
      loadWith(initialMode ?? 'pgn', initialText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLoad, initialMode, initialText]);

  const loadWith = (nextMode: Mode, nextText: string) => {
    const value = nextText.trim();
    setError(null);
    if (!value) {
      setError(nextMode === 'pgn' ? 'Paste a PGN to load a game.' : 'Paste a FEN to load a position.');
      return;
    }
    if (nextMode === 'pgn') {
      let parsed: ReplayGame[] = [];
      try {
        parsed = gameFromPgn(value);
      } catch {
        parsed = [];
      }
      if (parsed.length === 0) {
        setError('The PGN could not be parsed. Check the moves and headers, then try again.');
        return;
      }
      setGames(parsed);
      setSelectedIndex(0);
    } else {
      const game = gameFromFen(value);
      if (!game) {
        setError('The FEN is not a legal position.');
        return;
      }
      setGames([game]);
      setSelectedIndex(0);
    }
    writeLocal<WorkbenchStored>(WORKBENCH_KEY, { mode: nextMode, text: value });
    setLoadedAt((value) => value + 1);
  };

  const load = () => {
    loadWith(mode, text);
  };

  const selected = games && games[selectedIndex] ? games[selectedIndex] : null;

  return (
    <div>
      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-head">
          <h3>Open a position</h3>
          <span>Local workbench</span>
        </div>
        <div className="rival-picker" role="group" aria-label="Input type">
          {(['pgn', 'fen'] as const).map((entry) => (
            <button
              key={entry}
              type="button"
              className={`filter-button${mode === entry ? ' is-active' : ''}`}
              aria-pressed={mode === entry}
              onClick={() => {
                setMode(entry);
                setError(null);
              }}
            >
              {entry === 'pgn' ? 'PGN game' : 'FEN position'}
            </button>
          ))}
        </div>
        <label className="eyebrow" htmlFor="workbench-input" style={{ display: 'block' }}>
          {mode === 'pgn' ? 'Paste one or more PGN games' : 'Paste a FEN position'}
        </label>
        <textarea
          id="workbench-input"
          className="workbench-input"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError(null);
          }}
          rows={mode === 'pgn' ? 7 : 2}
          spellCheck={false}
          placeholder={mode === 'pgn' ? '1. e4 e5 2. Nf3 Nc6 …' : 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}
        />
        <div className="workbench-actions">
          <button type="button" className="control-button is-primary" onClick={load}>
            Load in the workbench
          </button>
          <button
            type="button"
            className="control-button"
            onClick={() => {
              setMode('fen');
              setText(INITIAL_FEN);
              setError(null);
            }}
          >
            Use the starting position
          </button>
          {games && games.length > 1 ? (
            <>
              <label className="sr-only" htmlFor="workbench-game">
                Choose a game
              </label>
              <select
                id="workbench-game"
                className="workbench-select"
                value={selectedIndex}
                onChange={(event) => setSelectedIndex(Number(event.target.value))}
              >
                {games.map((game, index) => (
                  <option key={game.id} value={index}>
                    {index + 1}. {game.title}
                  </option>
                ))}
              </select>
            </>
          ) : null}
        </div>
        {error ? (
          <p className="error-state" role="alert" style={{ marginTop: 12 }}>
            {error}
          </p>
        ) : null}
        <p className="footnote" style={{ marginTop: 12 }}>
          Everything stays on this device: the PGN or FEN is parsed by chessops in the browser and nothing is sent
          anywhere. The workbench is separate from the historical archive record.
        </p>
      </div>

      {selected ? (
        <ChessWorkspace key={`${selected.id}-${loadedAt}`} game={selected} environment="void" />
      ) : (
        <p className="small">Load a game or position to use the board, the engine and the move tree.</p>
      )}
    </div>
  );
}
