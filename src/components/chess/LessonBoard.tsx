'use client';

import { useEffect, useState } from 'react';
import { ENVIRONMENTS } from '@/data/environments';
import { experimentById, puzzleById } from '@/data/lab';
import type { MasterclassStep } from '@/data/masterclass';
import { formatArchiveDate } from '@/features/archive/replay';
import { loadArchiveGameById, loadArchiveIndex } from '@/features/archive/loadArchive';
import type { BoardHotspot, EnvironmentName, ReplayGame } from '@/features/chess/types';
import { loadLocatorGame } from '@/features/chess/loadGames';
import HistoricalChallenge, { type ChallengeAttempt } from './HistoricalChallenge';

interface LessonBoardProps {
  step: MasterclassStep;
  onAttempt?: (attempt: ChallengeAttempt) => void;
}

interface ChallengeConfig {
  game: ReplayGame;
  targetSan: string;
  targetOccurrence?: number;
  concept: string;
  title: string;
  summary: string;
  prompt: string;
  context?: string;
  hints?: string[];
  idea?: string;
  difficulty?: string;
  mode: 'lab' | 'puzzle';
  environment: EnvironmentName;
  hotspots?: BoardHotspot[];
  sourceLabel?: string;
  sourceUrl?: string;
}

export default function LessonBoard({ step, onAttempt }: LessonBoardProps) {
  const [config, setConfig] = useState<ChallengeConfig | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setConfig(null);
    setError(null);
    (async () => {
      if (step.puzzleId) {
        const puzzle = puzzleById(step.puzzleId);
        if (!puzzle) throw new Error('The lesson puzzle could not be found.');
        const game = await loadLocatorGame(puzzle.game);
        if (cancelled) return;
        setConfig({
          game,
          targetSan: puzzle.targetSan,
          targetOccurrence: puzzle.targetOccurrence,
          concept: `Puzzle · ${puzzle.difficulty}`,
          title: puzzle.title,
          summary: puzzle.idea,
          prompt: puzzle.prompt,
          hints: puzzle.hints,
          idea: puzzle.idea,
          difficulty: puzzle.difficulty,
          mode: 'puzzle',
          environment: ENVIRONMENTS.void.id,
          sourceLabel: 'chess.rodeo library',
          sourceUrl: puzzle.sourceUrl,
        });
        return;
      }
      if (step.experimentId) {
        const experiment = experimentById(step.experimentId);
        if (!experiment) throw new Error('The lesson experiment could not be found.');
        const game = await loadLocatorGame(experiment.game);
        if (cancelled) return;
        setConfig({
          game,
          targetSan: experiment.targetSan,
          targetOccurrence: experiment.targetOccurrence,
          concept: experiment.concept,
          title: experiment.title,
          summary: experiment.summary,
          prompt: experiment.prompt,
          context: experiment.historicalContext,
          mode: 'lab',
          environment: ENVIRONMENTS.void.id,
          sourceLabel: experiment.sourceLabel,
          sourceUrl: experiment.sourceUrl,
        });
        return;
      }
      if (step.archiveKey && step.targetSan) {
        const index = await loadArchiveIndex();
        const summary = index.find((game) => game.curatedKey === step.archiveKey);
        if (!summary) throw new Error('The archive game for this step could not be found.');
        const loaded = await loadArchiveGameById(summary.id);
        if (!loaded) throw new Error('The archive game data for this step is missing.');
        if (cancelled) return;
        const source = loaded.summary.sources[0];
        setConfig({
          game: loaded.replay,
          targetSan: step.targetSan,
          targetOccurrence: step.targetOccurrence,
          concept: 'Archive position',
          title: step.title,
          summary: step.note,
          prompt: 'Find Fischer’s recorded move from this position.',
          context: `${summary.event}${summary.round ? `, round ${summary.round}` : ''} · ${formatArchiveDate(summary.date)}`,
          hints: [
            'Look for checks, captures and threats first.',
            'The recorded move belongs to the verified score of this game.',
          ],
          idea: step.note,
          difficulty: 'Archive',
          mode: 'puzzle',
          environment: ENVIRONMENTS.void.id,
          sourceLabel: source?.name,
          sourceUrl: source?.url,
        });
        return;
      }
      throw new Error('This lesson step has no position attached.');
    })().catch((reason: unknown) => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : 'The lesson position could not be loaded.');
    });
    return () => {
      cancelled = true;
    };
  }, [step]);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The position is not shown rather than replacing it with an invented one.
      </div>
    );
  }

  if (!config) {
    return (
      <div className="center-state" role="status">
        Loading the lesson position
      </div>
    );
  }

  return <HistoricalChallenge key={step.id} {...config} onAttempt={onAttempt} />;
}
