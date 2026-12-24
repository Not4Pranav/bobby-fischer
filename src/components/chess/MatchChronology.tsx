'use client';

import { MATCH_1972, type ChampionshipEntry } from '@/data/worldChampionship';

interface MatchChronologyProps {
  selectedRound: number;
  onSelect: (round: number) => void;
  entries?: ChampionshipEntry[];
}

function formatPoints(value: number): string {
  return Number.isInteger(value) ? String(value) : `${Math.floor(value)}½`;
}

function leaderOf(entry: ChampionshipEntry): 'fischer' | 'spassky' | 'level' {
  if (entry.fischerPoints === entry.spasskyPoints) return 'level';
  return entry.fischerPoints > entry.spasskyPoints ? 'fischer' : 'spassky';
}

function leadLabel(entry: ChampionshipEntry): string {
  const leader = leaderOf(entry);
  if (leader === 'level') return 'Level';
  const diff = Math.abs(entry.fischerPoints - entry.spasskyPoints);
  return `${leader === 'fischer' ? 'Fischer' : 'Spassky'} +${formatPoints(diff)}`;
}

export default function MatchChronology({
  selectedRound,
  onSelect,
  entries = MATCH_1972,
}: MatchChronologyProps) {
  return (
    <section className="chronology" aria-labelledby="chronology-title">
      <div className="chronology-head">
        <div>
          <p className="eyebrow">Match chronology</p>
          <h3 id="chronology-title" className="section-title small-title">
            Twenty-one entries, game by game.
          </h3>
        </div>
        <p className="chronology-note">
          Select an entry to load that game. Dates, results and running scores follow the verified
          record. Game 2 is the forfeit; its entry has no moves.
        </p>
      </div>
      <ol className="chronology-list">
        {entries.map((entry, index) => {
          const previous = index > 0 ? entries[index - 1] : null;
          const leader = leaderOf(entry);
          const previousLeader = previous ? leaderOf(previous) : 'level';
          const leaderChanged = previous !== null && leader !== previousLeader && leader !== 'level';
          const isSelected = selectedRound === entry.round;
          return (
            <li
              key={entry.round}
              className={`chronology-item${isSelected ? ' is-active' : ''}${
                entry.forfeit ? ' is-forfeit' : ''
              }`}
            >
              <button
                type="button"
                className="chronology-button"
                aria-pressed={isSelected}
                onClick={() => onSelect(entry.round)}
              >
                <span className="chronology-round">
                  <strong>Game {entry.round}</strong>
                  <span>{entry.date}</span>
                </span>
                <span className="chronology-body">
                  <span className="chronology-headline">{entry.headline}</span>
                  <span className="chronology-meta">
                    <span className="note-tag documented">
                      {entry.forfeit ? 'Forfeit · Spassky' : entry.outcome}
                    </span>
                    <span className={`chronology-lead chronology-lead-${leader}`}>
                      {leadLabel(entry)}
                    </span>
                    {leaderChanged ? (
                      <span className="chronology-change">Lead changes</span>
                    ) : null}
                  </span>
                </span>
                <span className="chronology-score">
                  <span>Spassky {formatPoints(entry.spasskyPoints)}</span>
                  <span aria-hidden="true">–</span>
                  <span>Fischer {formatPoints(entry.fischerPoints)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="source-line">
        <span>
          Record: chess.rodeo game scores and result, cross-checked with 365Chess and the Wikipedia
          match record.
        </span>
      </p>
    </section>
  );
}
