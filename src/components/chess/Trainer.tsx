'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ENVIRONMENTS } from '@/data/environments';
import { loadArchiveGameById, loadArchiveIndex } from '@/features/archive/loadArchive';
import { formatArchiveDate } from '@/features/archive/replay';
import type { ArchiveGameSummary } from '@/features/archive/types';
import { normaliseSan } from '@/features/chess/rules';
import { readLocal, writeLocal } from '@/features/chess/storage';
import type { ReplayGame } from '@/features/chess/types';
import { dueEntries, recordReviewResult, type ReviewEntry } from '@/features/train/schedule';
import { pickDaily, pickRandom, todayKey, type PositionPick } from '@/features/train/selection';
import HistoricalChallenge, { type ChallengeAttempt } from './HistoricalChallenge';

const STORAGE_KEY = 'fischer-train-v1';

interface TrainState {
  attempts: number;
  correct: number;
  streak: number;
  bestStreak: number;
  reviews: ReviewEntry[];
  dailyKey: string | null;
  dailySolved: boolean;
}

const EMPTY_STATE: TrainState = {
  attempts: 0,
  correct: 0,
  streak: 0,
  bestStreak: 0,
  reviews: [],
  dailyKey: null,
  dailySolved: false,
};

type Mode = 'random' | 'daily' | 'review';

interface BoardState {
  key: string;
  mode: Mode;
  pick: PositionPick;
  summary: ArchiveGameSummary;
  replay: ReplayGame;
  targetSan: string;
  targetOccurrence: number;
}

function reviewItemId(pick: PositionPick): string {
  return `${pick.gameId}:${pick.plyIndex}`;
}

function parseReviewId(id: string): PositionPick | null {
  const separator = id.lastIndexOf(':');
  if (separator <= 0) return null;
  const gameId = id.slice(0, separator);
  const plyIndex = Number.parseInt(id.slice(separator + 1), 10);
  if (!gameId || !Number.isFinite(plyIndex) || plyIndex < 0) return null;
  return { gameId, plyIndex };
}

export default function Trainer() {
  const [index, setIndex] = useState<ArchiveGameSummary[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [state, setState] = useState<TrainState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [board, setBoard] = useState<BoardState | null>(null);
  const [boardError, setBoardError] = useState<string | null>(null);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [lastResult, setLastResult] = useState<'correct' | 'wrong' | null>(null);
  const loadToken = useRef(0);

  useEffect(() => {
    setState({ ...EMPTY_STATE, ...readLocal<Partial<TrainState>>(STORAGE_KEY, {}) });
    setHydrated(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadArchiveIndex()
      .then((loaded) => {
        if (!cancelled) setIndex(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setLoadError(reason instanceof Error ? reason.message : 'The archive index could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const startPick = useCallback(async (pick: PositionPick, mode: Mode) => {
    const token = ++loadToken.current;
    setBoardError(null);
    setLastResult(null);
    setLoadingBoard(true);
    setBoard(null);
    try {
      const loaded = await loadArchiveGameById(pick.gameId);
      if (token !== loadToken.current) return;
      if (!loaded) throw new Error('That game could not be found in the archive.');
      const target = loaded.replay.moves[pick.plyIndex];
      if (!target) throw new Error('That position is beyond the end of the recorded score.');
      const targetKey = normaliseSan(target.san);
      let occurrence = 0;
      for (let indexBefore = 0; indexBefore < pick.plyIndex; indexBefore += 1) {
        if (normaliseSan(loaded.replay.moves[indexBefore].san) === targetKey) occurrence += 1;
      }
      setBoard({
        key: `${pick.gameId}:${pick.plyIndex}`,
        mode,
        pick,
        summary: loaded.summary,
        replay: loaded.replay,
        targetSan: target.san,
        targetOccurrence: occurrence,
      });
    } catch (reason) {
      if (token === loadToken.current) {
        setBoardError(reason instanceof Error ? reason.message : 'The position could not be loaded.');
      }
    } finally {
      if (token === loadToken.current) setLoadingBoard(false);
    }
  }, []);

  const startRandomRound = useCallback(
    (source: ArchiveGameSummary[], excludeId?: string) => {
      const pick = pickRandom(source, Math.random, excludeId ?? board?.pick.gameId);
      if (!pick) {
        setBoardError('No eligible archive game is available for training.');
        return;
      }
      void startPick(pick, 'random');
    },
    [board?.pick.gameId, startPick],
  );

  useEffect(() => {
    if (!hydrated || !index || board || loadingBoard || boardError) return;
    startRandomRound(index);
    // Only the first load should start a position automatically.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, index]);

  const now = Date.now();
  const due = useMemo(() => dueEntries(state.reviews, now), [state.reviews, now]);
  const today = todayKey();
  const dailyDone = state.dailyKey === today && state.dailySolved;

  const saveState = (next: TrainState) => {
    setState(next);
    writeLocal(STORAGE_KEY, next);
  };

  const handleAttempt = (attempt: ChallengeAttempt) => {
    if (!board) return;
    const currentNow = Date.now();
    const itemId = reviewItemId(board.pick);
    const next: TrainState = {
      ...state,
      attempts: state.attempts + 1,
      correct: state.correct + (attempt.correct ? 1 : 0),
      streak: attempt.correct ? state.streak + 1 : 0,
      bestStreak: Math.max(state.bestStreak, attempt.correct ? state.streak + 1 : 0),
      reviews: recordReviewResult(state.reviews, itemId, attempt.correct, currentNow),
      dailyKey: board.mode === 'daily' ? today : state.dailyKey,
      dailySolved: board.mode === 'daily' ? attempt.correct : state.dailySolved,
    };
    saveState(next);
    setLastResult(attempt.correct ? 'correct' : 'wrong');
  };

  const startDaily = () => {
    if (!index) return;
    const pick = pickDaily(index, todayKey());
    if (!pick) {
      setBoardError('No eligible archive game is available for the daily position.');
      return;
    }
    void startPick(pick, 'daily');
  };

  const startReview = () => {
    const next = due[0];
    if (!next) return;
    const pick = parseReviewId(next.id);
    if (!pick) return;
    void startPick(pick, 'review');
  };

  const accuracy = state.attempts > 0 ? Math.round((state.correct / state.attempts) * 100) : 0;

  if (loadError) {
    return (
      <div className="error-state" role="alert">
        {loadError} The trainer is not shown rather than drawing from an invented archive.
      </div>
    );
  }

  return (
    <div>
      <div className="train-panel" style={{ marginBottom: 20 }}>
        <div className="streak-row">
          <span>{state.attempts} attempts</span>
          <span>{accuracy}% correct</span>
          <span>streak {state.streak}</span>
          <span>best streak {state.bestStreak}</span>
          <span>
            {state.reviews.length} in review · {due.length} due
          </span>
          <span>daily: {dailyDone ? 'solved today' : 'open'}</span>
        </div>
        <div className="study-actions">
          <button
            type="button"
            className="control-button is-primary"
            disabled={!index || loadingBoard}
            onClick={() => index && startRandomRound(index)}
          >
            New random position
          </button>
          <button type="button" className="control-button" disabled={!index || loadingBoard} onClick={startDaily}>
            {dailyDone ? 'Replay the daily position' : 'Daily position'}
          </button>
          <button type="button" className="control-button" disabled={due.length === 0 || loadingBoard} onClick={startReview}>
            Review a missed position ({due.length})
          </button>
        </div>
        <p className="footnote" style={{ margin: 0 }}>
          Positions are drawn from official games in the career archive. Every guess is checked against the recorded
          move and replayed through chessops. Missed positions stay in a spaced review queue on this device: they come
          back immediately, then after 1, 3, 7, 14 and 30 days as you answer them correctly.
        </p>
      </div>

      {boardError ? (
        <div className="error-state" role="alert" style={{ marginBottom: 16 }}>
          {boardError}
        </div>
      ) : null}

      {lastResult ? (
        <div className={`train-feedback${lastResult === 'wrong' ? ' is-wrong' : ''}`} role="status" style={{ marginBottom: 16 }}>
          {lastResult === 'correct'
            ? `Correct — ${state.streak} in a row. ${board ? 'Next position when you are ready.' : ''}`
            : 'Not the recorded move. It is shown in the answer panel and the position has been added to your review queue.'}
        </div>
      ) : null}

      {loadingBoard ? (
        <div className="center-state" role="status">
          Loading the position from the archive
        </div>
      ) : null}

      {board ? (
        <>
          <p className="eyebrow" style={{ marginBottom: 8 }}>
            {board.mode === 'daily' ? 'Daily position' : board.mode === 'review' ? 'Review' : 'Guess the move'} ·{' '}
            {board.summary.white} vs {board.summary.black} · {board.summary.event} · {formatArchiveDate(board.summary.date)}
          </p>
          <HistoricalChallenge
            key={board.key}
            game={board.replay}
            targetSan={board.targetSan}
            targetOccurrence={board.targetOccurrence}
            concept={board.mode === 'daily' ? 'Daily position' : board.mode === 'review' ? 'Spaced review' : 'Guess the move'}
            title={`${board.summary.white} vs ${board.summary.black}`}
            summary="Guess the move Fischer played in this position from the career archive. The recorded move is revealed after your attempt and Stockfish’s review runs separately."
            prompt="Find Fischer’s recorded move from this position."
            context={`${board.summary.event}${board.summary.round ? `, round ${board.summary.round}` : ''} · ${board.summary.site || 'site unknown'} · ${formatArchiveDate(board.summary.date)}`}
            hints={[
              'Look for checks, captures and threats first.',
              'The move belongs to a verified game in the career archive.',
            ]}
            difficulty="Archive"
            mode="puzzle"
            environment={ENVIRONMENTS.void.id}
            sourceLabel={board.summary.sources[0]?.name}
            sourceUrl={board.summary.sources[0]?.url}
            onAttempt={handleAttempt}
          />
          <div className="study-actions" style={{ marginTop: 16 }}>
            <button
              type="button"
              className="control-button is-primary"
              disabled={!index || loadingBoard}
              onClick={() => index && startRandomRound(index)}
            >
              Next position →
            </button>
          </div>
        </>
      ) : !loadingBoard && !boardError ? (
        <div className="center-state" role="status">
          Loading the career archive
        </div>
      ) : null}
    </div>
  );
}
