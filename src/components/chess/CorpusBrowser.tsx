'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ENVIRONMENTS } from '@/data/environments';
import { gameKeyForMatch, notesForGame } from '@/data/gameNotes';
import { championshipEntryFor } from '@/data/worldChampionship';
import { loadFullCorpus, sideOfFischer } from '@/features/chess/loadGames';
import { readDeepLink } from '@/features/chess/deepLink';
import type { ReplayGame } from '@/features/chess/types';
import ChessWorkspace from './ChessWorkspace';

type FischerOutcome = 'win' | 'draw' | 'loss' | 'unknown';
type ColourFilter = 'all' | 'white' | 'black';
type OutcomeFilter = 'all' | 'win' | 'draw' | 'loss';

interface CorpusRow {
  game: ReplayGame;
  year: number | null;
  opponent: string;
  fischerColor: 'white' | 'black';
  outcome: FischerOutcome;
  order: number;
}

function yearOf(game: ReplayGame): number | null {
  const match = `${game.date} ${game.event}`.match(/\b(18|19|20)\d{2}\b/);
  if (!match) return null;
  return Number(match[0]);
}

function outcomeFor(game: ReplayGame): FischerOutcome {
  if (game.result === '1/2-1/2') return 'draw';
  const fischerWhite = sideOfFischer(game) === 'white';
  if (game.result === '1-0') return fischerWhite ? 'win' : 'loss';
  if (game.result === '0-1') return fischerWhite ? 'loss' : 'win';
  return 'unknown';
}

function outcomeLabel(outcome: FischerOutcome): string {
  if (outcome === 'win') return 'Fischer win';
  if (outcome === 'loss') return 'Fischer loss';
  if (outcome === 'draw') return 'Draw';
  return 'Result';
}

function toRow(game: ReplayGame, order: number): CorpusRow {
  const fischerColor = sideOfFischer(game);
  const opponent = fischerColor === 'white' ? game.black : game.white;
  return {
    game,
    year: yearOf(game),
    opponent,
    fischerColor,
    outcome: outcomeFor(game),
    order,
  };
}

function environmentFor(game: ReplayGame) {
  if (game.id.startsWith('1972:')) return ENVIRONMENTS.reykjavik;
  if (game.id.startsWith('taimanov-1971:') || game.id.startsWith('larsen-1971:') || game.id.startsWith('petrosian-1971:')) {
    return ENVIRONMENTS.hall;
  }
  if (game.id.startsWith('palma-1970:')) return ENVIRONMENTS.hall;
  if (game.id === 'byrne-1956') return ENVIRONMENTS.archive;
  return ENVIRONMENTS.void;
}

function notesKeyFor(game: ReplayGame): string {
  if (game.id.startsWith('1972:')) {
    const round = Number(game.id.split(':')[1]);
    return gameKeyForMatch('1972', round);
  }
  return game.id;
}

export default function CorpusBrowser() {
  const searchParams = useSearchParams();
  const queryPly = Number.parseInt(searchParams.get('ply') ?? '', 10);
  const [deepGame, setDeepGame] = useState<string | null>(null);
  const [deepPly, setDeepPly] = useState<number | null>(null);
  useEffect(() => {
    const link = readDeepLink();
    setDeepGame(link.game);
    setDeepPly(link.ply);
  }, []);
  const selectedId = searchParams.get('game') ?? deepGame;
  const linkPly = Number.isFinite(queryPly) && queryPly > 0 ? queryPly : deepPly;
  const [rows, setRows] = useState<CorpusRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('all');
  const [opponent, setOpponent] = useState('all');
  const [colour, setColour] = useState<ColourFilter>('all');
  const [outcome, setOutcome] = useState<OutcomeFilter>('all');

  useEffect(() => {
    let cancelled = false;
    loadFullCorpus()
      .then((loaded) => {
        if (cancelled) return;
        const mapped = loaded
          .map((game, index) => toRow(game, index))
          .sort((a, b) => {
            const ay = a.year ?? 9999;
            const by = b.year ?? 9999;
            if (ay !== by) return ay - by;
            return a.order - b.order;
          });
        setRows(mapped);
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'The corpus records could not be loaded.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const years = useMemo(() => {
    if (!rows) return [];
    return Array.from(new Set(rows.map((row) => row.year).filter((value): value is number => value !== null))).sort(
      (a, b) => a - b,
    );
  }, [rows]);

  const opponents = useMemo(() => {
    if (!rows) return [];
    return Array.from(new Set(rows.map((row) => row.opponent).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b),
    );
  }, [rows]);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (year !== 'all' && String(row.year ?? '') !== year) return false;
      if (opponent !== 'all' && row.opponent !== opponent) return false;
      if (colour !== 'all' && row.fischerColor !== colour) return false;
      if (outcome !== 'all' && row.outcome !== outcome) return false;
      if (!q) return true;
      return [
        row.game.title,
        row.game.white,
        row.game.black,
        row.game.event,
        row.game.site,
        row.game.date,
        row.game.result,
        row.game.opening,
        row.game.eco,
        row.opponent,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [colour, opponent, outcome, query, rows, year]);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The corpus is not shown rather than falling back to an invented game list.
      </div>
    );
  }

  if (!rows) {
    return (
      <div className="center-state" role="status">
        Reading the verified corpus index
      </div>
    );
  }

  const selectedIndex = selectedId ? rows.findIndex((row) => row.game.id === selectedId) : -1;
  const selectedRow = selectedIndex >= 0 ? rows[selectedIndex] : null;

  if (selectedId) {
    if (!selectedRow) {
      return (
        <div>
          <div className="controls-row" style={{ marginTop: 0 }}>
            <Link className="control-button is-primary" href="/games/corpus">
              ← All {rows.length} games
            </Link>
          </div>
          <div className="error-state" role="alert" style={{ marginTop: 20 }}>
            That record is not in the verified corpus. No game has been substituted for it.
          </div>
        </div>
      );
    }

    const game = selectedRow.game;
    const environment = environmentFor(game);
    const notes = notesForGame(notesKeyFor(game));
    const championshipEntry = game.id.startsWith('1972:')
      ? championshipEntryFor(Number(game.id.split(':')[1]))
      : undefined;
    const previous = selectedIndex > 0 ? rows[selectedIndex - 1] : null;
    const next = selectedIndex < rows.length - 1 ? rows[selectedIndex + 1] : null;
    const fischerWhite = selectedRow.fischerColor === 'white';

    return (
      <div>
        <div className="controls-row" style={{ marginTop: 0, marginBottom: 20 }}>
          <Link className="control-button is-primary" href="/games/corpus">
            ← All {rows.length} games
          </Link>
          {previous ? (
            <Link
              className="control-button"
              href={`/games/corpus?game=${encodeURIComponent(previous.game.id)}`}
              scroll={false}
            >
              ← Previous record
            </Link>
          ) : null}
          {next ? (
            <Link
              className="control-button"
              href={`/games/corpus?game=${encodeURIComponent(next.game.id)}`}
              scroll={false}
            >
              Next record →
            </Link>
          ) : null}
          <span className="footnote" role="status">
            Record {selectedIndex + 1} of {rows.length}
          </span>
        </div>

        <div className="corpus-record-head">
          <p className="eyebrow">Corpus record · {game.date || 'date not given'}</p>
          <h2 className="section-title small-title">{game.title}</h2>
          <p className="section-copy small">
            {game.white} (White) vs {game.black} (Black) · {game.event}
            {game.site ? ` · ${game.site}` : ''}
            {game.eco ? ` · ${game.eco}` : ''}
            {game.opening ? ` · ${game.opening}` : ''}
          </p>
          <p className="status-line" style={{ marginTop: 12, marginBottom: 0 }}>
            <span className="note-tag documented">
              {game.forfeit ? 'Forfeit · point awarded, no moves' : game.result}
            </span>
            <span className="note-tag documented">Fischer had {fischerWhite ? 'White' : 'Black'}</span>
            <span className={`note-tag ${game.forfeit ? 'documented' : 'interpretation'}`}>
              {game.forfeit ? 'Forfeit' : outcomeLabel(selectedRow.outcome)}
            </span>
            <span className="footnote">{game.sourceName}</span>
          </p>
        </div>

        <ChessWorkspace
          key={game.id}
          game={game}
          notes={notes}
          environment={environment.id}
          hotspots={environment.hotspots}
          linkPly={linkPly}
          linkTarget={{ path: '/games/corpus', game: game.id }}
          cta={
            <div className="panel-stack">
              {championshipEntry ? (
                <div className="panel">
                  <div className="panel-head">
                    <h3>{championshipEntry.headline}</h3>
                    <span>Game {championshipEntry.round} · 1972</span>
                  </div>
                  <p className="small">{championshipEntry.record}</p>
                  <p className="small">
                    <strong>Turning point.</strong> {championshipEntry.turningPoint}
                  </p>
                  <p className="small">
                    <span className="note-tag interpretation">Interpretation</span>{' '}
                    {championshipEntry.reading}
                  </p>
                  <p className="source-line">
                    <Link href="/world-championship#documentary">The 1972 documentary chapter</Link>
                  </p>
                </div>
              ) : null}
              <div className="panel">
                <div className="panel-head">
                  <h3>Record</h3>
                  <span>{game.eco || 'Corpus'}</span>
                </div>
                {game.context ? <p className="small">{game.context}</p> : null}
                <p className="small">
                  {game.forfeit
                    ? 'The point was awarded; the move record contains no moves.'
                    : 'The move record is replayed through chessops. Any variation you play stays a branch and does not rewrite the record.'}
                </p>
                {game.sourceUrl ? (
                  <p className="source-line">
                    <a href={game.sourceUrl} target="_blank" rel="noreferrer">
                      {game.sourceName}: source record
                    </a>
                  </p>
                ) : (
                  <p className="footnote">{game.sourceName}</p>
                )}
                {game.resultText ? <p className="footnote">{game.resultText}.</p> : null}
              </div>
            </div>
          }
        />

        <p className="source-line" style={{ marginTop: 24 }}>
          <span>
            The corpus is a curated set of verified records, not an all-time database. Every move is
            checked against chessops when the record loads.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="corpus-summary">
        <p className="small" role="status">
          <strong>{rows.length} verified records</strong> are loaded in this corpus: the 60 games from
          My 60 Memorable Games, Byrne–Fischer 1956, the 23 games of the 1970 Palma Interzonal, the
          three 1971 Candidates matches and the 21 entries of the 1972 World Championship.
        </p>
        <p className="footnote">
          Filters are computed from the records that actually loaded. Opening frequencies elsewhere on
          the site use the same corpus.
        </p>
      </div>

      <div className="corpus-filters">
        <div className="corpus-field corpus-field-wide">
          <label htmlFor="corpus-search">Search</label>
          <input
            id="corpus-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Opponent, event, opening, site…"
            autoComplete="off"
          />
        </div>
        <div className="corpus-field">
          <label htmlFor="corpus-year">Year</label>
          <select id="corpus-year" value={year} onChange={(event) => setYear(event.target.value)}>
            <option value="all">All years</option>
            {years.map((value) => (
              <option key={value} value={String(value)}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="corpus-field">
          <label htmlFor="corpus-opponent">Opponent</label>
          <select
            id="corpus-opponent"
            value={opponent}
            onChange={(event) => setOpponent(event.target.value)}
          >
            <option value="all">All opponents</option>
            {opponents.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="corpus-field">
          <label htmlFor="corpus-colour">Fischer’s colour</label>
          <select
            id="corpus-colour"
            value={colour}
            onChange={(event) => setColour(event.target.value as ColourFilter)}
          >
            <option value="all">Either colour</option>
            <option value="white">White</option>
            <option value="black">Black</option>
          </select>
        </div>
        <div className="corpus-field">
          <label htmlFor="corpus-outcome">Outcome</label>
          <select
            id="corpus-outcome"
            value={outcome}
            onChange={(event) => setOutcome(event.target.value as OutcomeFilter)}
          >
            <option value="all">All outcomes</option>
            <option value="win">Fischer win</option>
            <option value="draw">Draw</option>
            <option value="loss">Fischer loss</option>
          </select>
        </div>
      </div>

      <div className="status-line" style={{ marginTop: 0, marginBottom: 12 }}>
        <span role="status">
          Showing {filtered.length} of {rows.length} records
        </span>
        <span style={{ marginLeft: 'auto' }}>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setQuery('');
              setYear('all');
              setOpponent('all');
              setColour('all');
              setOutcome('all');
            }}
            disabled={
              query === '' &&
              year === 'all' &&
              opponent === 'all' &&
              colour === 'all' &&
              outcome === 'all'
            }
          >
            Reset filters
          </button>
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="center-state" role="status">
          No record in the corpus matches these filters.
        </div>
      ) : (
        <ul className="corpus-list" aria-label="Corpus records">
          {filtered.map((row) => (
            <li key={row.game.id}>
              <Link
                className="corpus-item"
                href={`/games/corpus?game=${encodeURIComponent(row.game.id)}`}
                scroll={false}
              >
                <span className="corpus-item-year">{row.year ?? '—'}</span>
                <span className="corpus-item-main">
                  <span className="corpus-item-title">{row.game.title}</span>
                  <span className="corpus-item-meta">
                    {row.opponent || 'Opponent not named'}
                    {row.game.event ? ` · ${row.game.event}` : ''}
                    {row.game.site ? ` · ${row.game.site}` : ''}
                  </span>
                </span>
                <span className="corpus-item-side">
                  <span className="corpus-item-result">
                    {row.game.forfeit ? 'Forfeit' : row.game.result}
                  </span>
                  <span className={`corpus-item-outcome corpus-outcome-${row.outcome}`}>
                    {outcomeLabel(row.outcome)} · {row.fischerColor === 'white' ? 'W' : 'B'}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
