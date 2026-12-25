'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

const GamePageClient = dynamic(() => import('./GamePageClient'), {
  ssr: false,
  loading: () => (
    <div className="center-state" role="status">
      Loading the game board
    </div>
  ),
});

/**
 * Defers the interactive game workspace (chessops, the 3D board, Stockfish on
 * request) until its section approaches the viewport. Featured game pages stay
 * fast on first load; the workspace still loads automatically as the reader
 * scrolls to it, and its loading state holds the layout height.
 */
export default function LazyGameBoard({ slug }: { slug: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    let started = false;
    let observer: IntersectionObserver | null = null;
    const stop = () => {
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
    const start = () => {
      if (started) return;
      started = true;
      setVisible(true);
      stop();
    };
    const onScroll = () => {
      if (window.scrollY > 16) start();
    };
    const wideScreen = typeof window.matchMedia === 'function' && window.matchMedia('(min-width: 900px)').matches;
    if (typeof IntersectionObserver === 'undefined' || wideScreen) {
      start();
      return stop;
    }
    // On a phone the hero fills the first viewport, so the board loads as soon
    // as the reader scrolls toward it. The button below loads it immediately.
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.9)) start();
      },
      { threshold: [0.25, 0.6, 0.9, 1] },
    );
    observer.observe(node);
    window.addEventListener('scroll', onScroll, { passive: true });
    return stop;
  }, []);

  return (
    <div ref={hostRef} style={{ minHeight: 360 }}>
      {visible ? (
        <GamePageClient slug={slug} />
      ) : (
        <div className="center-state" role="status" style={{ gap: 12, padding: '32px 0' }}>
          <span>The board loads as you reach this section</span>
          <button type="button" className="control-button" onClick={() => setVisible(true)}>
            Load the board now
          </button>
        </div>
      )}
    </div>
  );
}
