'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CORPUS_SIZE } from '@/data/catalog';
import { loadFullCorpus, sideOfFischer } from '@/features/chess/loadGames';
import type { ReplayGame } from '@/features/chess/types';

type Outcome = 'win' | 'draw' | 'loss' | 'unknown';

interface YearRow {
  year: number | null;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  plies: number;
}

function yearOf(game: ReplayGame): number | null {
  const match = `${game.date} ${game.event}`.match(/\b(18|19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

function outcomeFor(game: ReplayGame): Outcome {
  if (game.result === '1/2-1/2') return 'draw';
  const fischerWhite = sideOfFischer(game) === 'white';
  if (game.result === '1-0') return fischerWhite ? 'win' : 'loss';
  if (game.result === '0-1') return fischerWhite ? 'loss' : 'win';
  return 'unknown';
}

function percent(value: number, total: number): string {
  if (total === 0) return '—';
  return `${Math.round((value / total) * 100)}%`;
}

export default function RecordDashboard() {
  const [games, setGames] = useState<ReplayGame[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadFullCorpus()
      .then((loaded) => {
        if (!cancelled) setGames(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The corpus could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const view = useMemo(() => {
    if (!games) return null;
    const rows = new Map<number | null, YearRow>();
    const colours = {
      white: { games: 0, wins: 0, draws: 0, losses: 0 },
      black: { games: 0, wins: 0, draws: 0, losses: 0 },
    };
    const firstMoves = new Map<string, number>();
    for (const game of games) {
      const year = yearOf(game);
      const row = rows.get(year) ?? { year, games: 0, wins: 0, draws: 0, losses: 0, plies: 0 };
      const outcome = outcomeFor(game);
      row.games += 1;
      if (outcome === 'win') row.wins += 1;
      else if (outcome === 'draw') row.draws += 1;
      else if (outcome === 'loss') row.losses += 1;
      row.plies += game.moves.length;
      rows.set(year, row);

      const colour = sideOfFischer(game);
      colours[colour].games += 1;
      if (outcome === 'win') colours[colour].wins += 1;
      else if (outcome === 'draw') colours[colour].draws += 1;
      else if (outcome === 'loss') colours[colour].losses += 1;

      if (colour === 'white' && game.moves.length > 0) {
        const first = game.moves[0].san;
        firstMoves.set(first, (firstMoves.get(first) ?? 0) + 1);
      }
    }
    const yearRows = Array.from(rows.values()).sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
    const totals = yearRows.reduce(
      (acc, row) => ({
        games: acc.games + row.games,
        wins: acc.wins + row.wins,
        draws: acc.draws + row.draws,
        losses: acc.losses + row.losses,
        plies: acc.plies + row.plies,
      }),
      { games: 0, wins: 0, draws: 0, losses: 0, plies: 0 },
    );
    const whiteTotal = colours.white.games;
    const firstMoveRows = Array.from(firstMoves.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    return { yearRows, totals, colours, whiteTotal, firstMoveRows };
  }, [games]);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The record is not shown rather than using invented numbers.
      </div>
    );
  }

  if (!view) {
    return (
      <div className="center-state" role="status">
        Computing the record from the verified corpus
      </div>
    );
  }

  const { yearRows, totals, colours, whiteTotal, firstMoveRows } = view;

  return (
    <div>
      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-head">
          <h3>In this archive</h3>
          <span>
            {games?.length ?? 0} of {CORPUS_SIZE} records
          </span>
        </div>
        <p className="small">
          Every figure below is computed from the {games?.length ?? 0} verified corpus records that loaded: the 60
          games of <em>My 60 Memorable Games</em>, Byrne–Fischer 1956, the 23 games of the 1970 Palma Interzonal, the
          three 1971 Candidates matches and the 21 entries of the 1972 World Championship. It is a record of this
          archive, not an all-time career total; the unofficial 1992 rematch is replayed separately in{' '}
          <Link href="/games/rematch-1992">its own chapter</Link> and is not counted here.
        </p>
        <div className="challenge-history" style={{ marginTop: 12 }}>
          <span>{totals.games} games</span>
          <span>{totals.wins} wins</span>
          <span>{totals.draws} draws</span>
          <span>{totals.losses} losses</span>
          <span>Score {percent(totals.wins + totals.draws / 2, totals.games)}</span>
          <span>{totals.games > 0 ? Math.round(totals.plies / totals.games) : 0} plies per game on average</span>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-head">
          <h3>By year</h3>
          <span>Corpus only</span>
        </div>
        <div className="record-table-wrap">
          <table className="record-table">
            <caption className="sr-only">Record by year in the verified corpus</caption>
            <thead>
              <tr>
                <th scope="col">Year</th>
                <th scope="col">Games</th>
                <th scope="col">W</th>
                <th scope="col">D</th>
                <th scope="col">L</th>
                <th scope="col">Score</th>
                <th scope="col">Share</th>
              </tr>
            </thead>
            <tbody>
              {yearRows.map((row) => {
                const score = row.wins + row.draws / 2;
                const share = row.games > 0 ? Math.round((score / row.games) * 100) : 0;
                return (
                  <tr key={row.year ?? 'unknown'}>
                    <th scope="row">{row.year ?? '—'}</th>
                    <td>{row.games}</td>
                    <td>{row.wins}</td>
                    <td>{row.draws}</td>
                    <td>{row.losses}</td>
                    <td>{percent(score, row.games)}</td>
                    <td>
                      <span className="record-bar" aria-hidden="true">
                        <span style={{ width: `${share}%` }} />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <td>{totals.games}</td>
                <td>{totals.wins}</td>
                <td>{totals.draws}</td>
                <td>{totals.losses}</td>
                <td>{percent(totals.wins + totals.draws / 2, totals.games)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="split-grid">
        <div className="panel">
          <div className="panel-head">
            <h3>By colour</h3>
            <span>Corpus only</span>
          </div>
          <table className="record-table">
            <caption className="sr-only">Record by Fischer’s colour</caption>
            <thead>
              <tr>
                <th scope="col">Colour</th>
                <th scope="col">Games</th>
                <th scope="col">W</th>
                <th scope="col">D</th>
                <th scope="col">L</th>
                <th scope="col">Score</th>
              </tr>
            </thead>
            <tbody>
              {(['white', 'black'] as const).map((colour) => {
                const row = colours[colour];
                return (
                  <tr key={colour}>
                    <th scope="row">{colour === 'white' ? 'White' : 'Black'}</th>
                    <td>{row.games}</td>
                    <td>{row.wins}</td>
                    <td>{row.draws}</td>
                    <td>{row.losses}</td>
                    <td>{percent(row.wins + row.draws / 2, row.games)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="footnote" style={{ marginTop: 12 }}>
            Forfeits count as games in the record and add no moves to the opening counts.
          </p>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>First moves as White</h3>
            <span>{whiteTotal} games</span>
          </div>
          {firstMoveRows.length === 0 ? (
            <p className="small">No White games loaded.</p>
          ) : (
            <ul className="record-moves">
              {firstMoveRows.map(([san, count]) => {
                const share = whiteTotal > 0 ? Math.round((count / whiteTotal) * 100) : 0;
                return (
                  <li key={san}>
                    <span className="mono">{san}</span>
                    <span className="record-bar" aria-hidden="true">
                      <span style={{ width: `${share}%` }} />
                    </span>
                    <span className="mono">
                      {count} · {share}%
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="footnote" style={{ marginTop: 12 }}>
            Opening choices are counted from the first move of every White game in the loaded corpus. The fuller line
            tree is in the <Link href="/openings">opening explorer</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
