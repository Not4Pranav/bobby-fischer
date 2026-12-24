'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { loadArchiveStats } from '@/features/archive/loadArchive';
import type { ArchiveStats } from '@/features/archive/types';

function percent(value: number, total: number): string {
  if (total === 0) return '—';
  return `${Math.round((value / total) * 100)}%`;
}

function pointsLabel(points: number): string {
  const rounded = Math.round(points * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : `${Math.floor(rounded)}½`;
}

export default function RecordDashboard() {
  const [stats, setStats] = useState<ArchiveStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadArchiveStats()
      .then((loaded) => {
        if (!cancelled) setStats(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The archive statistics could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The record is not shown rather than using invented numbers. The curated{' '}
        <Link href="/games/corpus">126-game corpus</Link> is still available.
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="center-state" role="status">
        Reading the career archive statistics
      </div>
    );
  }

  const official = stats.totals.official;
  const unofficial = stats.totals.unofficial;
  const yearRows = stats.years;
  const whiteTotal = stats.colours.white.games;
  const totalGames = official.games;

  return (
    <div>
      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-head">
          <h3>In this archive</h3>
          <span>{official.games} official games</span>
        </div>
        <p className="small">
          Every figure below is computed at build time from the {official.games} official games in the career archive:
          the PGN Mentor career collection cross-checked against the curated sets (My 60 Memorable Games,
          Byrne–Fischer 1956, the 1970 Palma Interzonal, the 1971 Candidates matches and the 1972 World Championship).
          {unofficial.games > 0
            ? ` The unofficial 1992 rematch adds ${unofficial.games} games and is excluded from these totals.`
            : ''}
        </p>
        <div className="challenge-history" style={{ marginTop: 12 }}>
          <span>{official.games} games</span>
          <span>{official.wins} wins</span>
          <span>{official.draws} draws</span>
          <span>{official.losses} losses</span>
          <span>Score {pointsLabel(official.points)} ({percent(official.points, official.games)})</span>
          <span>{official.games > 0 ? Math.round(official.plies / official.games) : 0} plies per game on average</span>
        </div>
        <p className="footnote" style={{ marginTop: 10 }}>
          {stats.provenance.multiSource} games are cross-checked against a curated source, {stats.provenance.singleSource}{' '}
          rest on the single PGN Mentor record, and {stats.provenance.curatedOnly} come from a curated set only.{' '}
          {stats.generatedFrom.pgnGamesRead} PGN records were read and {stats.generatedFrom.skipped} were dropped in
          validation.
        </p>
      </div>

      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="panel-head">
          <h3>By year</h3>
          <span>Official games only</span>
        </div>
        <div className="record-table-wrap">
          <table className="record-table">
            <caption className="sr-only">Record by year in the official career archive</caption>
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
                const share = row.games > 0 ? Math.round((row.points / row.games) * 100) : 0;
                return (
                  <tr key={row.year}>
                    <th scope="row">{row.year}</th>
                    <td>{row.games}</td>
                    <td>{row.wins}</td>
                    <td>{row.draws}</td>
                    <td>{row.losses}</td>
                    <td>{percent(row.points, row.games)}</td>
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
                <td>{totalGames}</td>
                <td>{official.wins}</td>
                <td>{official.draws}</td>
                <td>{official.losses}</td>
                <td>{percent(official.points, official.games)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        {unofficial.games > 0 ? (
          <p className="footnote" style={{ marginTop: 12 }}>
            Unofficial, not counted above: the 1992 rematch — {unofficial.games} games, {unofficial.wins} wins,{' '}
            {unofficial.draws} draws, {unofficial.losses} losses, {pointsLabel(unofficial.points)} points.{' '}
            <Link href="/games/rematch-1992">Open the 1992 chapter</Link>.
          </p>
        ) : null}
      </div>

      <div className="split-grid">
        <div className="panel">
          <div className="panel-head">
            <h3>By colour</h3>
            <span>Official games</span>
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
                const row = stats.colours[colour];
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
          {stats.firstMoves.length === 0 ? (
            <p className="small">No White games in the archive.</p>
          ) : (
            <ul className="record-moves">
              {stats.firstMoves.map((entry) => {
                const share = whiteTotal > 0 ? Math.round((entry.count / whiteTotal) * 100) : 0;
                return (
                  <li key={entry.san}>
                    <span className="mono">{entry.san}</span>
                    <span className="record-bar" aria-hidden="true">
                      <span style={{ width: `${share}%` }} />
                    </span>
                    <span className="mono">
                      {entry.count} · {share}%
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="footnote" style={{ marginTop: 12 }}>
            Opening choices are counted from the first move of every White game in the official archive. The fuller line
            tree is in the <Link href="/openings">opening explorer</Link>.
          </p>
        </div>
      </div>

      <div className="split-grid" style={{ marginTop: 24 }}>
        <div className="panel">
          <div className="panel-head">
            <h3>Most frequent openings</h3>
            <span>ECO code</span>
          </div>
          {stats.openings.length === 0 ? (
            <p className="small">No ECO codes in the archive records.</p>
          ) : (
            <table className="compare-table">
              <tbody>
                {stats.openings.slice(0, 12).map((entry) => (
                  <tr key={entry.eco}>
                    <td className="mono">{entry.eco}</td>
                    <td className="mono">{entry.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="footnote" style={{ marginTop: 12 }}>
            Counts are of the ECO codes present in the source records; they are not a claim about an all-time repertoire.
          </p>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>Most played opponents</h3>
            <span>Official games</span>
          </div>
          {stats.opponents.length === 0 ? (
            <p className="small">No opponent records in the archive.</p>
          ) : (
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Opponent</th>
                  <th>Games</th>
                  <th>Fischer W–D–L</th>
                </tr>
              </thead>
              <tbody>
                {stats.opponents.slice(0, 12).map((row) => (
                  <tr key={row.name}>
                    <td>{row.name}</td>
                    <td className="mono">{row.games}</td>
                    <td className="mono">
                      {row.wins}–{row.draws}–{row.losses}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="footnote" style={{ marginTop: 12 }}>
            Head-to-head counts across the official archive only. <Link href="/legacy">Compare rivals</Link> includes
            every opponent in the archive.
          </p>
        </div>
      </div>
    </div>
  );
}
