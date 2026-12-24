'use client';

import { useEffect, useState } from 'react';
import { MIND_EXPERIMENTS, experimentById } from '@/data/lab';
import { ENVIRONMENTS } from '@/data/environments';
import { loadLocatorGame } from '@/features/chess/loadGames';
import type { ReplayGame } from '@/features/chess/types';
import HistoricalChallenge from './HistoricalChallenge';

export default function LabRunner({ initialId = null }: { initialId?: string | null }) {
  const [selectedId, setSelectedId] = useState(
    initialId && experimentById(initialId) ? initialId : MIND_EXPERIMENTS[0].id,
  );
  const [game, setGame] = useState<ReplayGame | null>(null);
  const [error, setError] = useState<string | null>(null);
  const experiment = experimentById(selectedId) ?? MIND_EXPERIMENTS[0];

  useEffect(() => {
    let cancelled = false;
    setGame(null);
    setError(null);
    loadLocatorGame(experiment.game)
      .then((loaded) => {
        if (!cancelled) setGame(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The position could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, [experiment]);

  return (
    <div>
      <div className="rival-picker" role="group" aria-label="Choose an experiment">
        {MIND_EXPERIMENTS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`filter-button${selectedId === entry.id ? ' is-active' : ''}`}
            aria-pressed={selectedId === entry.id}
            onClick={() => setSelectedId(entry.id)}
          >
            {entry.concept}
          </button>
        ))}
      </div>

      {error ? (
        <div className="error-state" role="alert">
          {error} The experiment is not shown rather than using an invented position.
        </div>
      ) : game ? (
        <HistoricalChallenge
          key={experiment.id}
          game={game}
          targetSan={experiment.targetSan}
          targetOccurrence={experiment.targetOccurrence}
          concept={experiment.concept}
          title={experiment.title}
          summary={experiment.summary}
          prompt={experiment.prompt}
          context={experiment.historicalContext}
          mode="lab"
          environment={ENVIRONMENTS.room.id}
          hotspots={ENVIRONMENTS.room.hotspots}
          sourceLabel={experiment.sourceLabel}
          sourceUrl={experiment.sourceUrl}
        />
      ) : (
        <div className="center-state" role="status">
          Loading the verified position
        </div>
      )}
    </div>
  );
}
