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
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.4)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: [0, 0.25, 0.4, 0.75] },
    );
    observer.observe(node);
    return () => observer.disconnect();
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
