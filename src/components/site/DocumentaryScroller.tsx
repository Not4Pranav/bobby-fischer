'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { pieceImageSrc } from '@/features/chess/pieceImages';
import { positionFromFen } from '@/features/chess/rules';
import { usePrefersReducedMotion } from '@/features/chess/usePrefersReducedMotion';
import { makeSquare } from 'chessops/util';
import type { Square } from 'chessops/types';

export interface FilmStep {
  id: string;
  kicker: string;
  title: string;
  body: string;
  source?: string;
  link?: { href: string; label: string };
  fen?: string;
  arrow?: { from: string; to: string };
}

const DISPLAY_SQUARES: Square[] = Array.from({ length: 64 }, (_, index) => {
  const row = Math.floor(index / 8);
  const col = index % 8;
  const rank = 7 - row;
  const file = col;
  return (file + rank * 8) as Square;
});

function squarePoint(name: string): [number, number] | null {
  if (!/^[a-h][1-8]$/.test(name)) return null;
  const file = name.charCodeAt(0) - 97;
  const rank = Number(name[1]) - 1;
  return [file + 0.5, 7 - rank + 0.5];
}

function FilmBoard({ fen, arrow }: { fen: string; arrow?: { from: string; to: string } }) {
  const position = useMemo(() => positionFromFen(fen), [fen]);
  const from = arrow ? squarePoint(arrow.from) : null;
  const to = arrow ? squarePoint(arrow.to) : null;
  return (
    <div
      className="film-board-frame"
      role="img"
      aria-label={`Chess position from the record: ${fen}`}
    >
      {DISPLAY_SQUARES.map((square, index) => {
        const row = Math.floor(index / 8);
        const col = index % 8;
        const piece = position.board.get(square);
        const isLight = (Math.floor(square / 8) + (square % 8)) % 2 === 1;
        return (
          <div key={square} className={`film-board-square ${isLight ? 'light' : 'dark'}`}>
            {piece ? (
              <img src={pieceImageSrc(piece.color, piece.role)} alt="" aria-hidden="true" draggable={false} />
            ) : null}
            {row === 7 ? (
              <span className="board2d-file" aria-hidden="true">
                {'abcdefgh'[col]}
              </span>
            ) : null}
            {col === 0 ? (
              <span className="board2d-rank" aria-hidden="true">
                {String(8 - row)}
              </span>
            ) : null}
          </div>
        );
      })}
      {from && to ? (
        <svg className="film-board-arrow" viewBox="0 0 8 8" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <marker id="film-arrow-head" markerWidth="3" markerHeight="3" refX="1.6" refY="1.5" orient="auto">
              <polygon points="0,0 3,1.5 0,3" fill="var(--gold)" />
            </marker>
          </defs>
          <line
            x1={from[0]}
            y1={from[1]}
            x2={to[0]}
            y2={to[1]}
            stroke="var(--gold)"
            strokeWidth="0.16"
            strokeLinecap="round"
            markerEnd="url(#film-arrow-head)"
          />
        </svg>
      ) : null}
    </div>
  );
}

export interface DocumentaryScrollerProps {
  steps: FilmStep[];
  label: string;
  intro?: string;
  locale?: 'en' | 'es';
}

const FILM_STRINGS = {
  en: {
    step: 'step',
    of: 'of',
    previous: '← Previous',
    next: 'Next →',
    help: 'Use ← and → to move between steps. Every board position is recomputed from the verified score at build time.',
    noBoard: 'No moves were played in this game; the stage has no board to show.',
    noPosition: 'This step has no board position; the text and the record carry it.',
    region: 'documentary',
    position: 'Chess position from the record',
  },
  es: {
    step: 'paso',
    of: 'de',
    previous: '← Anterior',
    next: 'Siguiente →',
    help: 'Usa ← y → para moverte entre pasos. Cada posición se recalcula desde la partida verificada al compilar.',
    noBoard: 'En esta partida no se jugaron movimientos; el escenario no tiene tablero que mostrar.',
    noPosition: 'Este paso no tiene posición de tablero; el texto y el registro lo sostienen.',
    region: 'documental',
    position: 'Posición de ajedrez del registro',
  },
} as const;

/**
 * A declarative documentary: the stage sticks while the step cards scroll past,
 * and GSAP ScrollTrigger reports which card is in focus so the stage follows.
 * On small screens or with reduced motion the stage sits in normal flow and
 * every step is a plain button that selects it.
 */
export default function DocumentaryScroller({ steps, label, intro, locale = 'en' }: DocumentaryScrollerProps) {
  const t = FILM_STRINGS[locale];
  const [active, setActive] = useState(0);
  const reducedMotion = usePrefersReducedMotion();
  const filmRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const goTo = useCallback(
    (index: number, scroll = false) => {
      if (steps.length === 0) return;
      const next = Math.max(0, Math.min(steps.length - 1, index));
      setActive(next);
      if (!scroll) return;
      const card = stepRefs.current[next];
      if (!card) return;
      const compact = typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches;
      const target = compact ? stageRef.current : card;
      target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: compact ? 'start' : 'center' });
    },
    [reducedMotion, steps.length],
  );

  useEffect(() => {
    if (reducedMotion || steps.length < 2) return;
    let cancelled = false;
    let triggers: { kill?: () => void; revert?: () => void }[] = [];
    (async () => {
      try {
        const gsapModule = await import('gsap');
        const scrollModule = await import('gsap/ScrollTrigger');
        if (cancelled) return;
        const gsap = gsapModule.gsap;
        const ScrollTrigger = scrollModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);
        const elements = stepRefs.current.filter((element): element is HTMLButtonElement => element !== null);
        const batch = ScrollTrigger.batch(elements, {
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: (entries) => {
            const first: unknown = entries[0];
            const trigger = first instanceof Element ? first : (first as { trigger?: Element } | undefined)?.trigger;
            const index = stepRefs.current.findIndex((element) => element === trigger);
            if (index >= 0) setActive(index);
          },
          onEnterBack: (entries) => {
            const last: unknown = entries[entries.length - 1];
            const trigger = last instanceof Element ? last : (last as { trigger?: Element } | undefined)?.trigger;
            const index = stepRefs.current.findIndex((element) => element === trigger);
            if (index >= 0) setActive(index);
          },
        });
        triggers = Array.isArray(batch) ? batch : [batch];
      } catch {
        // ScrollTrigger is an enhancement; the buttons still work.
      }
    })();
    return () => {
      cancelled = true;
      for (const trigger of triggers) {
        trigger.revert?.();
        trigger.kill?.();
      }
    };
  }, [reducedMotion, steps.length]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      goTo(active + 1, true);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      goTo(active - 1, true);
    } else if (event.key === 'Home') {
      event.preventDefault();
      goTo(0, true);
    } else if (event.key === 'End') {
      event.preventDefault();
      goTo(steps.length - 1, true);
    }
  };

  if (steps.length === 0) return null;
  const step = steps[Math.min(active, steps.length - 1)];

  return (
    <div
      ref={filmRef}
      className="film"
      role="region"
      aria-roledescription={t.region}
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      {intro ? <p className="small" style={{ marginBottom: 14 }}>{intro}</p> : null}
      <div ref={stageRef} className="film-stage" aria-live="polite">
        <div className="film-stage-copy">
          <span className="film-step-count">
            {label} · {t.step} {active + 1} {t.of} {steps.length}
          </span>
          <p className="eyebrow" style={{ margin: 0 }}>
            {step.kicker}
          </p>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
          {step.source ? <p className="footnote">{step.source}</p> : null}
          {step.link ? (
            <p className="source-line">
              <Link href={step.link.href}>{step.link.label}</Link>
            </p>
          ) : null}
          <div className="film-controls">
            <button type="button" className="control-button" onClick={() => goTo(active - 1, true)} disabled={active === 0}>
              {t.previous}
            </button>
            <button
              type="button"
              className="control-button is-primary"
              onClick={() => goTo(active + 1, true)}
              disabled={active >= steps.length - 1}
            >
              {t.next}
            </button>
            <span className="film-progress" aria-hidden="true">
              {String(active + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
            </span>
          </div>
        </div>
        <div className="film-stage-board">
          {step.fen ? (
            <FilmBoard fen={step.fen} arrow={step.arrow} />
          ) : (
            <p className="footnote" style={{ maxWidth: '34ch', margin: 0 }}>
              {step.kicker.toLowerCase().includes('forfeit') || step.kicker.toLowerCase().includes('sin jugar')
                ? t.noBoard
                : t.noPosition}
            </p>
          )}
          <p className="footnote" style={{ margin: 0 }}>
            {t.help}
          </p>
        </div>
      </div>
      <ol className="film-steps">
        {steps.map((entry, index) => (
          <li key={entry.id}>
            <button
              ref={(node) => {
                stepRefs.current[index] = node;
              }}
              type="button"
              className="film-step-card"
              aria-current={index === active ? 'step' : undefined}
              onClick={() => goTo(index)}
            >
              <span className="film-step-count">
                {String(index + 1).padStart(2, '0')} · {entry.kicker}
              </span>
              <h3>{entry.title}</h3>
              <p className="small">{entry.body}</p>
              {entry.source ? <span className="footnote">{entry.source}</span> : null}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
