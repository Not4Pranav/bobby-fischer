'use client';

import { useEffect, useRef, useState } from 'react';
import { ARCHIVE_COLLECTIONS, ARCHIVE_ITEMS, type ArchiveCollection, type ArchiveItem } from '@/data/archive';
import { ENVIRONMENTS } from '@/data/environments';
import { readDeepLink } from '@/features/chess/deepLink';
import { findPlyBySan } from '@/features/chess/rules';
import { loadGameOfTheCentury } from '@/features/chess/loadGames';
import type { ReplayGame } from '@/features/chess/types';
import ChessWorkspace from './ChessWorkspace';

const PHOTOGRAPHS = ARCHIVE_ITEMS.filter((item) => item.kind === 'photograph');
const DOCUMENTS = ARCHIVE_ITEMS.filter((item) => item.kind === 'document');

export default function ArchiveExperience() {
  const [openItem, setOpenItem] = useState<ArchiveItem | null>(null);
  const [collection, setCollection] = useState<'All' | ArchiveCollection>('All');
  const [game, setGame] = useState<ReplayGame | null>(null);
  const [error, setError] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const visiblePhotographs =
    collection === 'All'
      ? PHOTOGRAPHS
      : PHOTOGRAPHS.filter((item) => item.collection === collection);

  useEffect(() => {
    let cancelled = false;
    loadGameOfTheCentury()
      .then((loaded) => {
        if (!cancelled) setGame(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The 1956 score could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const plate = readDeepLink().plate;
    if (plate) {
      const match = ARCHIVE_ITEMS.find((item) => item.id === plate);
      if (match) setOpenItem(match);
    }
  }, []);

  useEffect(() => {
    if (!openItem) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenItem(null);
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !dialogRef.current.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [openItem]);

  const targetIndex = game ? findPlyBySan(game.moves, 'Be6') : -1;

  return (
    <div>
      <p className="archive-intro">
        The archive holds only photographs with a clear rights status. Each plate carries its creator, date, licence
        and source, and is grouped into a collection. No archival image has been generated, and no invented document
        has been created to fill a gap.
      </p>

      <div className="archive-filters" role="group" aria-label="Archive collections">
        <button
          type="button"
          className={`archive-filter${collection === 'All' ? ' is-active' : ''}`}
          aria-pressed={collection === 'All'}
          onClick={() => setCollection('All')}
        >
          All plates <span>{PHOTOGRAPHS.length}</span>
        </button>
        {ARCHIVE_COLLECTIONS.map((name) => {
          const count = PHOTOGRAPHS.filter((item) => item.collection === name).length;
          return (
            <button
              key={name}
              type="button"
              className={`archive-filter${collection === name ? ' is-active' : ''}`}
              aria-pressed={collection === name}
              onClick={() => setCollection(name)}
            >
              {name} <span>{count}</span>
            </button>
          );
        })}
      </div>
      <p className="footnote" role="status" style={{ marginTop: 0, marginBottom: 18 }}>
        Showing {visiblePhotographs.length} of {PHOTOGRAPHS.length} plates
        {collection === 'All' ? '' : ` · ${collection}`}. Licence and source metadata open with each plate.
      </p>

      <div className="archive-grid">
        {visiblePhotographs.map((item) => (
          <button key={item.id} type="button" className="archive-plate" onClick={() => setOpenItem(item)}>
            <img src={item.image} alt={item.alt ?? item.title} loading="lazy" />
            <span className="archive-plate-caption">
              <span>
                <span className="archive-plate-title">{item.title}</span>
                <span className="archive-plate-meta">
                  {item.date} · {item.licence}
                </span>
                <span className="archive-plate-meta">{item.collection}</span>
              </span>
              <span className="archive-plate-open">View plate →</span>
            </span>
          </button>
        ))}
      </div>

      <div className="archive-doc-grid">
        {DOCUMENTS.map((item) => (
          <article key={item.id} className="archive-document">
            <p className="eyebrow">{item.date} · {item.kind}</p>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', marginBottom: 12 }}>{item.title}</h2>
            <p className="small">{item.caption}</p>
            {item.note ? (
              <p className="archive-document-score" aria-label="Typeset score transcription">
                {item.note}
              </p>
            ) : null}
            <p className="source-line">
              <span>{item.credit}</span>
              <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                {item.sourceName}
              </a>
            </p>
            <p className="footnote">{item.licence}</p>
          </article>
        ))}

        <div className="panel">
          <div className="panel-head">
            <h3>The Fischer Archive</h3>
            <span>Interpretive environment</span>
          </div>
          <p className="small">{ENVIRONMENTS.archive.intro}</p>
          <p className="small">{ENVIRONMENTS.archive.disclaimer}</p>
          <p className="source-line">
            {ENVIRONMENTS.archive.sources.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                {source.label}
              </a>
            ))}
          </p>
        </div>
      </div>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">The reading room</p>
            <h2 className="section-title small-title">The 1956 board in the archive.</h2>
          </div>
          <p className="section-copy">
            The board opens before 17...Be6, the move with which the Game of the Century is identified. The environment
            is an interpretive frame; the 3D stage shows the board alone, and the score is the verified record.
          </p>
        </div>
        {error ? (
          <div className="error-state" role="alert">
            {error} The board is not shown rather than using an invented score.
          </div>
        ) : game ? (
          <ChessWorkspace
            game={game}
            startPly={targetIndex >= 0 ? targetIndex : 0}
            compact
            environment={ENVIRONMENTS.archive.id}
            hotspots={ENVIRONMENTS.archive.hotspots}
          />
        ) : (
          <div className="center-state" role="status">
            Loading the 1956 score
          </div>
        )}
      </section>

      {openItem ? (
        <div ref={dialogRef} className="lightbox" role="dialog" aria-modal="true" aria-labelledby="lightbox-title">
          <div className="lightbox-top">
            <span className="eyebrow" style={{ margin: 0 }}>Archive plate · {openItem.date}</span>
            <button ref={closeRef} type="button" className="lightbox-close" onClick={() => setOpenItem(null)}>
              Close plate
            </button>
          </div>
          <div className="lightbox-body">
            <div className="lightbox-image">
              <img src={openItem.image} alt={openItem.alt ?? openItem.title} />
            </div>
            <div className="lightbox-caption">
              <span className="note-tag documented">Authentic photograph · {openItem.collection}</span>
              <h2 id="lightbox-title">{openItem.title}</h2>
              <p>{openItem.caption}</p>
              {openItem.note ? <p className="footnote">{openItem.note}</p> : null}
              <div className="lightbox-meta">
                <p style={{ margin: 0 }}><strong>Date:</strong> {openItem.date}</p>
                <p style={{ margin: '6px 0 0' }}><strong>Credit:</strong> {openItem.credit}</p>
                <p style={{ margin: '6px 0 0' }}><strong>Collection:</strong> {openItem.collection}</p>
                <p style={{ margin: '6px 0 0' }}>
                  <strong>Licence:</strong>{' '}
                  {openItem.licenceUrl ? (
                    <a href={openItem.licenceUrl} target="_blank" rel="noreferrer">
                      {openItem.licence}
                    </a>
                  ) : (
                    openItem.licence
                  )}
                </p>
                <p style={{ margin: '6px 0 0' }}>
                  <strong>Source:</strong>{' '}
                  <a href={openItem.sourceUrl} target="_blank" rel="noreferrer">
                    {openItem.sourceName}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
