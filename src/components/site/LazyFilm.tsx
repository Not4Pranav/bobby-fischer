'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { DocumentaryScrollerProps } from './DocumentaryScroller';

const DocumentaryScroller = dynamic(() => import('./DocumentaryScroller'), {
  ssr: false,
  loading: () => (
    <div className="center-state" role="status">
      Loading the film
    </div>
  ),
});

/**
 * Mounts the documentary scroller only when it approaches the viewport. The
 * film is a heavy client island (GSAP ScrollTrigger and board positions), so a
 * page that carries it below the fold should not pay for it on first load.
 */
export default function LazyFilm(props: DocumentaryScrollerProps) {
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
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef}>
      {visible ? (
        <DocumentaryScroller {...props} />
      ) : (
        <div className="center-state" role="status">
          The film loads as you reach this section
        </div>
      )}
    </div>
  );
}
