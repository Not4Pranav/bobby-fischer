'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { PUZZLES, puzzleById } from '@/data/lab';
import { ENVIRONMENTS } from '@/data/environments';
import { loadLocatorGame } from '@/features/chess/loadGames';
import { STORAGE_KEYS, readLocal, writeLocal } from '@/features/chess/storage';
import type { ReplayGame } from '@/features/chess/types';
import HistoricalChallenge, { type ChallengeAttempt } from './HistoricalChallenge';

interface PuzzleProgress {
  solvedIds: string[];
  attempts: number;
  correct: number;
  totalTimeMs: number;
  exploredIds: string[];
  hintsUsed: number;
}

const EMPTY_PROGRESS: PuzzleProgress = {
  solvedIds: [],
  attempts: 0,
  correct: 0,
  totalTimeMs: 0,
  exploredIds: [],
  hintsUsed: 0,
};

function formatTime(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
}

export default function PuzzleArena({ initialId = null }: { initialId?: string | null }) {
  const [difficulty, setDifficulty] = useState<'All' | 'Study' | 'Advanced' | 'Master'>('All');
  const [selectedId, setSelectedId] = useState(
    initialId && puzzleById(initialId) ? initialId : PUZZLES[0].id,
  );
  const [game, setGame] = useState<ReplayGame | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<PuzzleProgress>(EMPTY_PROGRESS);
  const puzzle = puzzleById(selectedId) ?? PUZZLES[0];

  const filtered = useMemo(
    () => (difficulty === 'All' ? PUZZLES : PUZZLES.filter((entry) => entry.difficulty === difficulty)),
    [difficulty],
  );

  useEffect(() => {
    setProgress(readLocal<PuzzleProgress>(STORAGE_KEYS.puzzleProgress, EMPTY_PROGRESS));
  }, []);

  useEffect(() => {
    if (!filtered.some((entry) => entry.id === selectedId)) {
      setSelectedId(filtered[0]?.id ?? PUZZLES[0].id);
    }
  }, [filtered, selectedId]);

  useEffect(() => {
    let cancelled = false;
    setGame(null);
    setError(null);
    loadLocatorGame(puzzle.game)
      .then((loaded) => {
        if (!cancelled) setGame(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The puzzle position could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, [puzzle]);

  const recordAttempt = useCallback(
    (attempt: ChallengeAttempt) => {
      setProgress((previous) => {
        const solvedIds = attempt.correct
          ? Array.from(new Set([...previous.solvedIds, selectedId]))
          : previous.solvedIds;
        const exploredIds = Array.from(new Set([...previous.exploredIds, selectedId]));
        const next: PuzzleProgress = {
          solvedIds,
          attempts: previous.attempts + 1,
          correct: previous.correct + (attempt.correct ? 1 : 0),
          totalTimeMs: previous.totalTimeMs + attempt.timeMs,
          exploredIds,
          hintsUsed: previous.hintsUsed + attempt.hintsUsed,
        };
        writeLocal(STORAGE_KEYS.puzzleProgress, next);
        return next;
      });
    },
    [selectedId],
  );

  const accuracy = progress.attempts > 0 ? Math.round((progress.correct / progress.attempts) * 100) : 0;
  const averageTime = progress.attempts > 0 ? progress.totalTimeMs / progress.attempts : 0;

  return (
    <div>
      <div className="panel" style={{ marginBottom: 28 }}>
        <div className="panel-head">
          <h3>Local puzzle record</h3>
          <span>Stored on this device only</span>
        </div>
        <div className="challenge-history" style={{ marginTop: 0 }}>
          <span>{progress.solvedIds.length} unique puzzles solved</span>
          <span>{accuracy}% accuracy over {progress.attempts} attempts</span>
          <span>{formatTime(averageTime)} average time</span>
          <span>{progress.exploredIds.length} historical positions explored</span>
          <span>{progress.hintsUsed} hints used</span>
        </div>
        <p className="footnote" style={{ marginTop: 12 }}>
          No account is required. The record is stored in this browser; clearing site data resets it. Accuracy counts
          correct moves over all answers, including retries.
        </p>
      </div>

      <div className="rival-picker" role="group" aria-label="Difficulty">
        {(['All', 'Study', 'Advanced', 'Master'] as const).map((entry) => (
          <button
            key={entry}
            type="button"
            className={`filter-button${difficulty === entry ? ' is-active' : ''}`}
            aria-pressed={difficulty === entry}
            onClick={() => setDifficulty(entry)}
          >
            {entry}
          </button>
        ))}
      </div>

      <div className="rival-picker" role="group" aria-label="Choose a puzzle">
        {filtered.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            className={`filter-button${selectedId === entry.id ? ' is-active' : ''}`}
            aria-pressed={selectedId === entry.id}
            onClick={() => setSelectedId(entry.id)}
          >
            {index + 1}. {entry.title}
          </button>
        ))}
      </div>

      {error ? (
        <div className="error-state" role="alert">
          {error} The puzzle is not shown rather than using an invented position.
        </div>
      ) : game ? (
        <HistoricalChallenge
          key={puzzle.id}
          game={game}
          targetSan={puzzle.targetSan}
          targetOccurrence={puzzle.targetOccurrence}
          concept="Historical puzzle"
          title={puzzle.title}
          summary="This position comes from a verified Fischer game. Choose the move a player would make; Fischer’s recorded move is revealed afterwards."
          prompt={puzzle.prompt}
          context={`The recorded game ended ${puzzle.gameResult}.`}
          hints={puzzle.hints}
          idea={puzzle.idea}
          difficulty={puzzle.difficulty}
          mode="puzzle"
          environment={ENVIRONMENTS.room.id}
          hotspots={ENVIRONMENTS.room.hotspots}
          sourceLabel="chess.rodeo library"
          sourceUrl={puzzle.sourceUrl}
          onAttempt={recordAttempt}
        />
      ) : (
        <div className="center-state" role="status">
          Loading the verified puzzle position
        </div>
      )}
    </div>
  );
}
