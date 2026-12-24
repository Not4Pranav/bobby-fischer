'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { loadArchiveIndex, loadArchiveManifest } from '@/features/archive/loadArchive';
import { formatArchiveDate, resultForArchive } from '@/features/archive/replay';
import type { ArchiveGameSummary, ArchiveManifest, ArchiveOutcome } from '@/features/archive/types';

const PAGE_SIZE = 60;

type ColourFilter = 'all' | 'white' | 'black';
type OutcomeFilter = 'all' | ArchiveOutcome;
type SourceFilter = 'all' | 'curated' | 'multi-source' | 'single-source' | 'curated-only' | 'unofficial';
type SortOrder = 'oldest' | 'newest';

const SOURCE_FILTERS: { id: SourceFilter; label: string }[] = [
  { id: 'all', label: 'All sources' },
  { id: 'curated', label: 'Curated sets' },
  { id: 'multi-source', label: 'Cross-checked' },
  { id: 'single-source', label: 'PGN Mentor only' },
  { id: 'curated-only', label: 'Curated only' },
  { id: 'unofficial', label: '1992 unofficial' },
];

function matchesSource(game: ArchiveGameSummary, filter: SourceFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'curated') return game.curatedKey !== null;
  if (filter === 'unofficial') return game.unofficial;
  return game.provenance === filter;
}

function provenanceLabel(game: ArchiveGameSummary): string {
  if (game.unofficial) return 'Unofficial';
  if (game.provenance === 'multi-source') return 'Cross-checked';
  if (game.provenance === 'curated-only') return 'Curated source';
  return 'Single source';
}

export default function ArchiveLedger() {
  const [games, setGames] = useState<ArchiveGameSummary[] | null>(null);
  const [manifest, setManifest] = useState<ArchiveManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('all');
  const [opponent, setOpponent] = useState('all');
  const [colour, setColour] = useState<ColourFilter>('all');
  const [outcome, setOutcome] = useState<OutcomeFilter>('all');
  const [source, setSource] = useState<SourceFilter>('all');
  const [sort, setSort] = useState<SortOrder>('oldest');
  const [limit, setLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    let cancelled = false;
    loadArchiveIndex()
      .then((loaded) => {
        if (!cancelled) setGames(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The archive index could not be loaded.');
      });
    loadArchiveManifest()
      .then((loaded) => {
        if (!cancelled) setManifest(loaded);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const options = useMemo(() => {
    if (!games) return { years: [] as number[], opponents: [] as { name: string; count: number }[] };
    const years = Array.from(new Set(games.map((game) => game.year))).sort((a, b) => a - b);
    const opponents = new Map<string, number>();
    for (const game of games) {
      const name = game.fischerColor === 'white' ? game.black : game.white;
      if (!name || /fischer/i.test(name)) continue;
      opponents.set(name, (opponents.get(name) ?? 0) + 1);
    }
    return {
      years,
      opponents: Array.from(opponents.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
        .slice(0, 120),
    };
  }, [games]);

  const filtered = useMemo(() => {
    if (!games) return [];
    const q = query.trim().toLowerCase();
    const list = games.filter((game) => {
      if (year !== 'all' && String(game.year) !== year) return false;
      if (colour !== 'all' && game.fischerColor !== colour) return false;
      if (outcome !== 'all' && game.outcome !== outcome) return false;
      if (!matchesSource(game, source)) return false;
      if (opponent !== 'all') {
        const name = game.fischerColor === 'white' ? game.black : game.white;
        if (name !== opponent) return false;
      }
      if (q) {
        const haystack = `${game.white} ${game.black} ${game.event} ${game.site} ${game.eco} ${game.opening} ${game.year}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    list.sort((a, b) => (sort === 'oldest' ? a.sortDate - b.sortDate : b.sortDate - a.sortDate) || a.id.localeCompare(b.id));
    return list;
  }, [colour, games, opponent, outcome, query, sort, source, year]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [query, year, opponent, colour, outcome, source, sort]);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The career ledger is not shown rather than falling back to an invented list.
      </div>
    );
  }

  if (!games) {
    return (
      <div className="center-state" role="status">
        Reading the career archive index
      </div>
    );
  }

  const visible = filtered.slice(0, limit);
  const curatedCount = games.filter((game) => game.curatedKey !== null).length;

  return (
    <div>
      <div className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-head">
          <h3>Career archive</h3>
          <span>{games.length} games</span>
        </div>
        <p className="small">
          {games.length} game records from the PGN Mentor career collection and the curated sets, {curatedCount} with a
          curated source and {manifest ? manifest.multiSource : 0} cross-checked move for move. The 1992 rematch is
          included and marked unofficial; it is excluded from career totals.
        </p>
        {manifest ? (
          <p className="footnote">
            {manifest.events} events · {manifest.pgnGamesRead} PGN records read · {manifest.skipped.total} dropped as
            illegal, duplicate or incomplete, always reported in the manifest and never patched.
          </p>
        ) : null}
      </div>

      <div className="archive-filters" role="group" aria-label="Filter the career archive">
        <label className="archive-filter archive-filter-wide">
          <span>Search</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Opponent, event, opening…"
            autoComplete="off"
          />
        </label>
        <label className="archive-filter">
          <span>Year</span>
          <select value={year} onChange={(event) => setYear(event.target.value)}>
            <option value="all">All years</option>
            {options.years.map((entry) => (
              <option key={entry} value={String(entry)}>
                {entry}
              </option>
            ))}
          </select>
        </label>
        <label className="archive-filter">
          <span>Opponent</span>
          <select value={opponent} onChange={(event) => setOpponent(event.target.value)}>
            <option value="all">Any opponent</option>
            {options.opponents.map((entry) => (
              <option key={entry.name} value={entry.name}>
                {entry.name} ({entry.count})
              </option>
            ))}
          </select>
        </label>
        <label className="archive-filter">
          <span>Fischer’s colour</span>
          <select value={colour} onChange={(event) => setColour(event.target.value as ColourFilter)}>
            <option value="all">Either</option>
            <option value="white">White</option>
            <option value="black">Black</option>
          </select>
        </label>
        <label className="archive-filter">
          <span>Result</span>
          <select value={outcome} onChange={(event) => setOutcome(event.target.value as OutcomeFilter)}>
            <option value="all">Any result</option>
            <option value="win">Fischer won</option>
            <option value="draw">Draw</option>
            <option value="loss">Fischer lost</option>
          </select>
        </label>
        <label className="archive-filter">
          <span>Source</span>
          <select value={source} onChange={(event) => setSource(event.target.value as SourceFilter)}>
            {SOURCE_FILTERS.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </label>
        <label className="archive-filter">
          <span>Order</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as SortOrder)}>
            <option value="oldest">Oldest first</option>
            <option value="newest">Newest first</option>
          </select>
        </label>
      </div>

      <p className="small" role="status" style={{ margin: '16px 0 10px' }}>
        Showing {Math.min(visible.length, filtered.length)} of {filtered.length} matching records
        {filtered.length !== games.length ? ` (${games.length} in the archive)` : ''}.
      </p>

      {visible.length === 0 ? (
        <p className="empty-state">No record matches these filters. Clear a filter or search for another opponent.</p>
      ) : (
        <div className="record-table-wrap">
          <table className="record-table archive-table">
            <caption className="sr-only">Career archive game records</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Game</th>
                <th scope="col">Event</th>
                <th scope="col">Result</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((game) => (
                <tr key={game.id}>
                  <td className="mono archive-date">{formatArchiveDate(game.date)}</td>
                  <td>
                    <Link href={`/games/g/${game.slug}`} className="archive-game-link">
                      {game.white} vs {game.black}
                    </Link>
                    {game.round ? <span className="archive-round"> · R{game.round}</span> : null}
                  </td>
                  <td>
                    <Link href={`/events/${game.eventId}`}>{game.event}</Link>
                  </td>
                  <td className="mono">
                    {resultForArchive(game.result)}
                    <span className={`archive-chip${game.outcome === 'win' ? ' is-win' : game.outcome === 'loss' ? ' is-loss' : ''}`}>
                      {game.outcome === 'win' ? 'W' : game.outcome === 'loss' ? 'L' : game.outcome === 'draw' ? 'D' : '?'}
                    </span>
                  </td>
                  <td>
                    <span className={`archive-chip${game.unofficial ? ' is-unofficial' : game.provenance === 'multi-source' ? ' is-verified' : ''}`}>
                      {provenanceLabel(game)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visible.length < filtered.length ? (
        <div className="workbench-actions">
          <button type="button" className="control-button is-primary" onClick={() => setLimit((value) => value + PAGE_SIZE)}>
            Show {Math.min(PAGE_SIZE, filtered.length - visible.length)} more
          </button>
        </div>
      ) : null}
    </div>
  );
}
