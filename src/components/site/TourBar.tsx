'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { TOUR_EVENT, TOUR_STOPS, readTour, writeTour, type TourState } from '@/data/tour';

export default function TourBar() {
  const router = useRouter();
  const [state, setState] = useState<TourState>({ active: false, step: 0 });

  useEffect(() => {
    const sync = () => setState(readTour());
    sync();
    window.addEventListener(TOUR_EVENT, sync);
    return () => window.removeEventListener(TOUR_EVENT, sync);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && state.active) writeTour({ ...state, active: false });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state]);

  if (!state.active) return null;
  const stop = TOUR_STOPS[state.step] ?? TOUR_STOPS[0];
  const last = state.step >= TOUR_STOPS.length - 1;

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(next, TOUR_STOPS.length - 1));
    writeTour({ active: true, step: clamped });
    router.push(TOUR_STOPS[clamped].href);
  };

  return (
    <aside className="tour-bar" aria-label="Guided tour">
      <div className="tour-inner">
        <div className="tour-copy">
          <span className="eyebrow" style={{ margin: 0 }}>
            Guided tour · {state.step + 1} / {TOUR_STOPS.length}
          </span>
          <p className="tour-title">{stop.title}</p>
          <p className="small tour-caption">{stop.caption}</p>
        </div>
        <div className="tour-actions">
          {state.step > 0 ? (
            <button type="button" className="control-button" onClick={() => go(state.step - 1)}>
              ← Back
            </button>
          ) : null}
          {last ? (
            <button type="button" className="control-button is-primary" onClick={() => writeTour({ active: false, step: 0 })}>
              Finish tour
            </button>
          ) : (
            <button type="button" className="control-button is-primary" onClick={() => go(state.step + 1)}>
              Next stop →
            </button>
          )}
          <button type="button" className="text-button" onClick={() => writeTour({ active: false, step: state.step })}>
            Exit tour
          </button>
        </div>
      </div>
    </aside>
  );
}
