'use client';

import { useEffect, useState } from 'react';
import { readDeepLink } from '@/features/chess/deepLink';
import LabRunner from './LabRunner';
import PuzzleArena from './PuzzleArena';
import Workbench from './Workbench';

type Tab = 'experiment' | 'puzzle' | 'workbench';

export default function LaboratoryTabs() {
  const [tab, setTab] = useState<Tab>('experiment');
  const [experimentId, setExperimentId] = useState<string | null>(null);
  const [puzzleId, setPuzzleId] = useState<string | null>(null);

  useEffect(() => {
    const link = readDeepLink();
    if (link.puzzle) {
      setPuzzleId(link.puzzle);
      setTab('puzzle');
    } else if (link.experiment) {
      setExperimentId(link.experiment);
      setTab('experiment');
    } else if (link.tab === 'puzzle' || link.tab === 'workbench' || link.tab === 'experiment') {
      setTab(link.tab);
    }
  }, []);

  return (
    <div>
      <div className="lab-tabs" role="tablist" aria-label="Laboratory modes">
        {(['experiment', 'puzzle', 'workbench'] as const).map((entry) => (
          <button
            key={entry}
            type="button"
            role="tab"
            aria-selected={tab === entry}
            className={`filter-button${tab === entry ? ' is-active' : ''}`}
            onClick={() => setTab(entry)}
          >
            {entry === 'experiment' ? 'Experiments' : entry === 'puzzle' ? 'Puzzles' : 'Open a position'}
          </button>
        ))}
      </div>
      {tab === 'experiment' ? <LabRunner initialId={experimentId} /> : null}
      {tab === 'puzzle' ? <PuzzleArena initialId={puzzleId} /> : null}
      {tab === 'workbench' ? <Workbench /> : null}
    </div>
  );
}
