'use client';

import { useEffect, useMemo, useState } from 'react';
import { RIVAL_PROFILES, rivalById, rivalMatchesName } from '@/data/rivalries';
import { loadFullCorpus } from '@/features/chess/loadGames';
import type { ReplayGame } from '@/features/chess/types';

interface RivalRecord {
  total: number;
  wins: number;
  draws: number;
  losses: number;
  games: ReplayGame[];
  openings: { label: string; count: number }[];
}

function fischerWon(game: ReplayGame): boolean | null {
  if (game.result === '1/2-1/2') return null;
  if (game.result === '*') return null;
  const fischerWhite = game.white.toLowerCase().includes('fischer');
  if (game.result === '1-0') return fischerWhite;
  if (game.result === '0-1') return !fischerWhite;
  return null;
}

function buildRecord(games: ReplayGame[], profileId: string): RivalRecord {
  const profile = rivalById(profileId);
  if (!profile) return { total: 0, wins: 0, draws: 0, losses: 0, games: [], openings: [] };
  const selected = games
    .filter((game) => {
      const fischerWhite = game.white.toLowerCase().includes('fischer');
      const opponent = fischerWhite ? game.black : game.white;
      return rivalMatchesName(profile, opponent);
    })
    .sort((a, b) => b.date.slice(0, 4).localeCompare(a.date.slice(0, 4)));
  let wins = 0;
  let draws = 0;
  let losses = 0;
  const openingCounter = new Map<string, number>();
  for (const game of selected) {
    const outcome = fischerWon(game);
    if (outcome === true) wins += 1;
    else if (outcome === false) losses += 1;
    else draws += 1;
    const label = game.opening || game.eco || 'Not catalogued';
    openingCounter.set(label, (openingCounter.get(label) ?? 0) + 1);
  }
  const openings = Array.from(openingCounter.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  return { total: selected.length, wins, draws, losses, games: selected, openings };
}

export default function RivalryCompare() {
  const [games, setGames] = useState<ReplayGame[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [profileId, setProfileId] = useState('spassky');

  useEffect(() => {
    let cancelled = false;
    loadFullCorpus()
      .then((loaded) => {
        if (!cancelled) setGames(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The archive corpus could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const profile = rivalById(profileId) ?? RIVAL_PROFILES[0];
  const record = useMemo(() => buildRecord(games ?? [], profileId), [games, profileId]);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} No head-to-head numbers are displayed until the verified games are available.
      </div>
    );
  }

  return (
    <div>
      <div className="rival-picker" role="group" aria-label="Choose an opponent">
        {RIVAL_PROFILES.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`filter-button${profileId === entry.id ? ' is-active' : ''}`}
            aria-pressed={profileId === entry.id}
            onClick={() => setProfileId(entry.id)}
          >
            {entry.name}
          </button>
        ))}
      </div>

      {!games ? (
        <div className="center-state" role="status">
          Loading the verified comparison corpus
        </div>
      ) : (
        <div className="compare-grid">
          <div>
            <p className="eyebrow">{profile.role}</p>
            <h2 style={{ fontSize: 'clamp(34px, 4.5vw, 56px)', marginBottom: 14 }}>{profile.name}</h2>
            <p style={{ color: 'var(--ivory-soft)', maxWidth: '56ch' }}>{profile.overview}</p>
            <p style={{ color: 'var(--silver)', fontSize: 13 }}>{profile.relationship}</p>

            <table className="compare-table" style={{ marginTop: 26 }}>
              <thead>
                <tr>
                  <th>Included in this archive</th>
                  <th>Fischer</th>
                  <th>{profile.name.split(' ').slice(-1)[0]}</th>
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
              These are counts of the verified games in this archive only. They are not presented as all-time
              head-to-head totals. For {profile.name}, the archive’s coverage is {record.total}{' '}
              {record.total === 1 ? 'game' : 'games'}
              {profile.id === 'spassky' ? '; Game 2 of the 1972 match is counted as a forfeit.' : '.'}
            </p>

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
          </div>

          <aside className="aside-stack">
            <div className="panel">
              <div className="panel-head">
                <h3>Openings in the record</h3>
                <span>{record.openings.length} named</span>
              </div>
              {record.openings.length === 0 ? (
                <p className="small">No opening metadata is available for the included games.</p>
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
                Opening names come from the source record where available. Where a name is not present, the ECO code
                is shown instead; “not catalogued” is used only when neither is available.
              </p>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h3>Included encounters</h3>
                <span>{record.games.length}</span>
              </div>
              {record.games.length === 0 ? (
                <p className="small">No game against {profile.name} is in the current comparison corpus.</p>
              ) : (
                <ul className="opening-moves">
                  {record.games.slice(0, 10).map((game) => (
                    <li key={game.id}>
                      <a
                        className="opening-move"
                        href={game.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ gridTemplateColumns: '1fr 68px' }}
                      >
                        <span className="san" style={{ fontFamily: 'var(--font-body)', fontSize: 12 }}>
                          {game.title}
                        </span>
                        <span className="count">{game.result}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {record.games.length > 10 ? (
                <p className="footnote" style={{ marginTop: 12 }}>
                  The list shows the first ten of {record.games.length} included encounters. Every entry links to
                  its source record; no match is invented or silently omitted from the count.
                </p>
              ) : null}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
