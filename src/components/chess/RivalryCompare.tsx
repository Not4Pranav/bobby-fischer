'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { RIVAL_PROFILES, rivalMatchesName } from '@/data/rivalries';
import { loadArchiveIndex } from '@/features/archive/loadArchive';
import { formatArchiveDate, resultForArchive } from '@/features/archive/replay';
import type { ArchiveGameSummary } from '@/features/archive/types';

interface RivalRecord {
  total: number;
  wins: number;
  draws: number;
  losses: number;
  games: ArchiveGameSummary[];
  openings: { label: string; count: number }[];
}

function matchesOpponent(selectedName: string, opponent: string): boolean {
  const profile = RIVAL_PROFILES.find((entry) => entry.name === selectedName);
  if (profile) return rivalMatchesName(profile, opponent);
  const last = selectedName.trim().toLowerCase().split(/\s+/).slice(-1)[0] ?? '';
  const candidate = opponent.trim().toLowerCase();
  return candidate === selectedName.trim().toLowerCase() || candidate.split(/\s+/).slice(-1)[0] === last;
}

function buildRecord(games: ArchiveGameSummary[], selectedName: string): RivalRecord {
  const selected = games
    .filter((game) => {
      if (game.unofficial) return false;
      const opponent = game.fischerColor === 'white' ? game.black : game.white;
      return matchesOpponent(selectedName, opponent);
    })
    .sort((a, b) => b.sortDate - a.sortDate);
  let wins = 0;
  let draws = 0;
  let losses = 0;
  const openingCounter = new Map<string, number>();
  for (const game of selected) {
    if (game.outcome === 'win') wins += 1;
    else if (game.outcome === 'loss') losses += 1;
    else draws += 1;
    const label = game.opening || game.eco || 'Not catalogued';
    openingCounter.set(label, (openingCounter.get(label) ?? 0) + 1);
  }
  const openings = Array.from(openingCounter.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  return { total: selected.length, wins, draws, losses, games: selected, openings };
}

export default function RivalryCompare() {
  const [games, setGames] = useState<ArchiveGameSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedName, setSelectedName] = useState('Boris Spassky');

  useEffect(() => {
    let cancelled = false;
    loadArchiveIndex()
      .then((loaded) => {
        if (!cancelled) setGames(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The career archive could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const opponents = useMemo(() => {
    if (!games) return [] as { name: string; count: number }[];
    const counter = new Map<string, number>();
    for (const game of games) {
      if (game.unofficial) continue;
      const name = game.fischerColor === 'white' ? game.black : game.white;
      if (!name || /fischer/i.test(name)) continue;
      counter.set(name, (counter.get(name) ?? 0) + 1);
    }
    return Array.from(counter.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [games]);

  const profile = RIVAL_PROFILES.find((entry) => entry.name === selectedName) ?? null;
  const record = useMemo(() => buildRecord(games ?? [], selectedName), [games, selectedName]);
  const activeProfileId =
    RIVAL_PROFILES.find((entry) => entry.name === selectedName)?.id ??
    (profile ? profile.id : 'custom');

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} No head-to-head numbers are displayed until the archive games are available.
      </div>
    );
  }

  return (
    <div>
      <div className="rival-picker" role="group" aria-label="Choose a featured opponent">
        {RIVAL_PROFILES.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`filter-button${activeProfileId === entry.id ? ' is-active' : ''}`}
            aria-pressed={activeProfileId === entry.id}
            onClick={() => setSelectedName(entry.name)}
          >
            {entry.name}
          </button>
        ))}
      </div>

      <label className="archive-filter" style={{ marginBottom: 24, maxWidth: 360 }}>
        <span>Any opponent in the archive</span>
        <select value={selectedName} onChange={(event) => setSelectedName(event.target.value)}>
          {!profile ? <option value={selectedName}>{selectedName}</option> : null}
          {opponents.map((entry) => (
            <option key={entry.name} value={entry.name}>
              {entry.name} ({entry.count})
            </option>
          ))}
        </select>
      </label>

      {!games ? (
        <div className="center-state" role="status">
          Loading the career archive comparison
        </div>
      ) : (
        <div className="compare-grid">
          <div>
            <p className="eyebrow">{profile ? profile.role : 'Opponent in the career archive'}</p>
            <h2 style={{ fontSize: 'clamp(34px, 4.5vw, 56px)', marginBottom: 14 }}>{selectedName}</h2>
            {profile ? (
              <>
                <p style={{ color: 'var(--ivory-soft)', maxWidth: '56ch' }}>{profile.overview}</p>
                <p style={{ color: 'var(--silver)', fontSize: 13 }}>{profile.relationship}</p>
              </>
            ) : (
              <p style={{ color: 'var(--ivory-soft)', maxWidth: '56ch' }}>
                Counts computed from the official games in the career archive where {selectedName} sat across the board
                from Fischer. The archive holds {record.total} such game{record.total === 1 ? '' : 's'}; this is a record
                of the archive, not an all-time head-to-head total.
              </p>
            )}

            <table className="compare-table" style={{ marginTop: 26 }}>
              <thead>
                <tr>
                  <th>In this archive</th>
                  <th>Fischer</th>
                  <th>{selectedName.split(' ').slice(-1)[0]}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Games</td>
                  <td className="mono">{record.total}</td>
                  <td className="mono">{record.total}</td>
                </tr>
                <tr>
                  <td>Wins</td>
                  <td className="mono">{record.wins}</td>
                  <td className="mono">{record.losses}</td>
                </tr>
                <tr>
                  <td>Draws</td>
                  <td className="mono">{record.draws}</td>
                  <td className="mono">{record.draws}</td>
                </tr>
                <tr>
                  <td>Losses</td>
                  <td className="mono">{record.losses}</td>
                  <td className="mono">{record.wins}</td>
                </tr>
              </tbody>
            </table>
            <p className="footnote" style={{ marginTop: 12 }}>
              These are counts of the official games in this archive only. Unofficial 1992 rematch games are excluded
              from the comparison. {selectedName === 'Boris Spassky' ? 'Game 2 of the 1972 match counts as a forfeit.' : ''}
            </p>

            {profile ? (
              <div className="panel" style={{ marginTop: 24 }}>
                <div className="panel-head">
                  <h3>Style note</h3>
                  <span className={`note-tag ${profile.styleKind}`}>
                    {profile.styleKind === 'documented' ? 'Documented' : 'Interpretation'}
                  </span>
                </div>
                <p className="small">{profile.styleNote}</p>
                <p className="source-line">
                  {profile.sources.map((source) => (
                    <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                      {source.label}
                    </a>
                  ))}
                </p>
              </div>
            ) : null}
          </div>

          <aside className="aside-stack">
            <div className="panel">
              <div className="panel-head">
                <h3>Openings in the record</h3>
                <span>{record.openings.length} named</span>
              </div>
              {record.openings.length === 0 ? (
                <p className="small">No opening metadata is available for these games.</p>
              ) : (
                <table className="compare-table">
                  <tbody>
                    {record.openings.map((opening) => (
                      <tr key={opening.label}>
                        <td>{opening.label}</td>
                        <td className="mono">{opening.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <p className="footnote" style={{ marginTop: 12 }}>
                Opening names come from the source record where available. Where a name is not present, the ECO code or
                “not catalogued” is shown instead.
              </p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h3>Included encounters</h3>
                <span>{record.games.length}</span>
              </div>
              {record.games.length === 0 ? (
                <p className="small">No official game against {selectedName} is in the archive.</p>
              ) : (
                <ul className="opening-moves">
                  {record.games.slice(0, 12).map((game) => (
                    <li key={game.id}>
                      <Link
                        className="opening-move"
                        href={`/games/g/${game.slug}`}
                        style={{ gridTemplateColumns: '1fr 64px' }}
                      >
                        <span className="san" style={{ fontFamily: 'var(--font-body)', fontSize: 12 }}>
                          {formatArchiveDate(game.date)} · {game.event}
                        </span>
                        <span className="count">{resultForArchive(game.result)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {record.games.length > 12 ? (
                <p className="footnote" style={{ marginTop: 12 }}>
                  Showing the twelve most recent of {record.games.length} encounters. The full list is in the{' '}
                  <Link href="/games">career ledger</Link>.
                </p>
              ) : null}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
