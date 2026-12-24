'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { EXHIBITION_PLATES, EXHIBITION_STOPS } from '@/data/exhibition';
import { usePrefersReducedMotion } from '@/features/chess/usePrefersReducedMotion';

const ExhibitionScene = dynamic(() => import('@/components/three/ExhibitionScene'), {
  ssr: false,
  loading: () => <div className="exhibition-loading">Preparing the exhibition</div>,
});

type Quality = 'draft' | 'standard' | 'high';

const QUALITY_LABEL: Record<Quality, string> = {
  draft: 'Draft quality',
  standard: 'Standard quality',
  high: 'High quality',
};

export default function ExhibitionRoom({ fen }: { fen: string }) {
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [active, setActive] = useState(0);
  const [quality, setQuality] = useState<Quality>('standard');
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [showPlatesNote, setShowPlatesNote] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
      setWebgl(Boolean(context));
    } catch {
      setWebgl(false);
    }
  }, []);

  useEffect(() => {
    const node = shellRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const stop = EXHIBITION_STOPS[active] ?? EXHIBITION_STOPS[0];

  const go = (index: number) => {
    setActive((current) => {
      const next = Math.max(0, Math.min(EXHIBITION_STOPS.length - 1, index));
      return next === current ? current : next;
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(active + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(active - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      go(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      go(EXHIBITION_STOPS.length - 1);
    }
  };

  return (
    <div>
      <div
        ref={shellRef}
        className="exhibition-shell"
        role="region"
        aria-roledescription="3D exhibition"
        aria-label="Exhibition room with the 1972 Game 6 position"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <div className="exhibition-canvas">
          {webgl === null ? (
            <div className="exhibition-loading">Checking for WebGL</div>
          ) : webgl ? (
            <>
              <ExhibitionScene
                fen={fen}
                activeStop={active}
                quality={quality}
                paused={!inView || reducedMotion}
                onReady={() => setReady(true)}
              />
              {!ready ? <div className="exhibition-loading">Preparing the exhibition</div> : null}
            </>
          ) : (
            <div className="exhibition-loading" style={{ padding: 24, textAlign: 'center' }}>
              WebGL is not available in this browser. The six stops are listed below with their full captions.
            </div>
          )}
        </div>
        <div className="exhibition-caption">
          <div>
            <p className="eyebrow" style={{ marginBottom: 4 }}>
              {stop.label} · stop {active + 1} of {EXHIBITION_STOPS.length}
            </p>
            <p>{stop.caption}</p>
            <p className="footnote" style={{ marginTop: 6 }}>
              {stop.source}
              {stop.link ? (
                <>
                  {' · '}
                  <Link href={stop.link.href}>{stop.link.label}</Link>
                </>
              ) : null}
            </p>
          </div>
          <div className="study-actions">
            <button type="button" className="control-button" disabled={active === 0} onClick={() => go(active - 1)}>
              ← Previous
            </button>
            <button
              type="button"
              className="control-button is-primary"
              disabled={active >= EXHIBITION_STOPS.length - 1}
              onClick={() => go(active + 1)}
            >
              Next →
            </button>
            <label className="sr-only" htmlFor="exhibition-quality">
              Render quality
            </label>
            <select
              id="exhibition-quality"
              className="workbench-select"
              value={quality}
              onChange={(event) => {
                setReady(false);
                setQuality(event.target.value as Quality);
              }}
            >
              {(Object.keys(QUALITY_LABEL) as Quality[]).map((entry) => (
                <option key={entry} value={entry}>
                  {QUALITY_LABEL[entry]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="rival-picker" role="group" aria-label="Camera stops" style={{ marginTop: 16 }}>
        {EXHIBITION_STOPS.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            className={`filter-button${index === active ? ' is-active' : ''}`}
            aria-pressed={index === active}
            onClick={() => go(index)}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-head">
          <h3>Six authentic plates on the wall</h3>
          <span>Credits</span>
        </div>
        <p className="small">
          The photographs shown in the room are the archive’s rights-cleared plates. No archival image has been
          generated for the exhibition; every plate carries its credit on the{' '}
          <Link href="/archives">Archives page</Link>.
        </p>
        <div className="workbench-actions">
          <button type="button" className="control-button" onClick={() => setShowPlatesNote((value) => !value)} aria-expanded={showPlatesNote}>
            {showPlatesNote ? 'Hide plate credits' : 'Show plate credits'}
          </button>
        </div>
        {showPlatesNote ? (
          <ul className="rules-list" style={{ marginTop: 12 }}>
            {EXHIBITION_PLATES.map((plate) => (
              <li key={plate.id}>
                {plate.alt} — {plate.credit}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="panel" style={{ marginTop: 18 }}>
        <div className="panel-head">
          <h3>The stops, in text</h3>
          <span>Accessible fallback</span>
        </div>
        <ol className="rules-list">
          {EXHIBITION_STOPS.map((entry) => (
            <li key={entry.id}>
              <strong style={{ color: 'var(--ivory)', fontWeight: 500 }}>{entry.label}:</strong> {entry.caption}{' '}
              {entry.link ? <Link href={entry.link.href}>{entry.link.label}</Link> : null}
            </li>
          ))}
        </ol>
        <p className="footnote" style={{ marginTop: 12 }}>
          Drag to orbit the room, scroll or pinch to zoom, and use the stop buttons or the arrow keys to move between
          camera positions. The scene pauses when it scrolls out of view; reduced motion turns off the camera easing.
        </p>
      </div>
    </div>
  );
}
