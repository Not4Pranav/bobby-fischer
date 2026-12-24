'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ARCHIVE_ITEMS } from '@/data/archive';
import { CORPUS_SIZE } from '@/data/catalog';
import { LIFE_TIMELINE } from '@/data/timeline';
import { MATCH_1972 } from '@/data/worldChampionship';
import { MIND_EXPERIMENTS, PUZZLES } from '@/data/lab';
import { OPENING_FAMILIES } from '@/data/openings';
import { loadArchiveSearchIndex } from '@/features/archive/loadArchive';
import type { ArchiveSearchEntry } from '@/features/archive/types';

interface SearchResult {
  id: string;
  title: string;
  meta: string;
  href: string;
}

const CHAPTER_RESULTS: SearchResult[] = [
  { id: 'home', title: 'Home', meta: 'The opening and chapter index', href: '/' },
  { id: 'biography', title: 'Biography', meta: 'Life in moves — thirteen sourced exhibits', href: '/biography' },
  { id: 'games', title: 'Games', meta: 'The career archive ledger', href: '/games' },
  { id: 'events', title: 'Events', meta: 'Every tournament and match in the archive', href: '/events' },
  { id: 'corpus', title: 'The curated corpus', meta: `${CORPUS_SIZE} curated verified records`, href: '/games/corpus' },
  { id: 'collection', title: 'My 60 Memorable Games', meta: 'Sixty games, 1957–1969', href: '/games/collection' },
  { id: 'palma', title: 'Palma de Mallorca 1970', meta: 'The 23 Interzonal games', href: '/games/palma-1970' },
  { id: 'rematch', title: 'The 1992 rematch', meta: 'Unofficial Fischer–Spassky rematch, 30 games', href: '/games/rematch-1992' },
  { id: 'world-championship', title: 'World Championship 1972', meta: 'Reykjavík, 21 entries, the forfeit in Game 2', href: '/world-championship' },
  { id: 'laboratory', title: 'Chess Laboratory', meta: 'Experiments, puzzles and workbench', href: '/laboratory' },
  { id: 'masterclass', title: 'Masterclass', meta: 'Four sourced courses with progress and review', href: '/masterclass' },
  { id: 'train', title: 'Guess the Move', meta: 'Training over every game in the archive', href: '/train' },
  { id: 'ask', title: 'Ask the archive', meta: 'Grounded answers with citations', href: '/ask' },
  { id: 'documents', title: 'Documents', meta: 'Verified transcriptions and record notes', href: '/documents' },
  { id: 'openings', title: 'Openings', meta: 'Opening tree computed from the archive', href: '/openings' },
  { id: 'chess960', title: 'Chess960', meta: 'All 960 Scharnagl positions and local play', href: '/chess960' },
  { id: 'archives', title: 'Archives', meta: 'Rights-cleared photographs and provenance', href: '/archives' },
  { id: 'atlas', title: 'Atlas', meta: 'Venues, timeline and the rating record', href: '/atlas' },
  { id: 'exhibition', title: 'Exhibition', meta: 'One room, six plates, the board', href: '/exhibition' },
  { id: 'record', title: 'The record', meta: 'Record and repertoire by year', href: '/record' },
  { id: 'legacy', title: 'Legacy', meta: 'Rivalries, controversies and sources', href: '/legacy' },
];

function includesQuery(haystack: string, query: string): boolean {
  return haystack.toLowerCase().includes(query);
}

export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [archiveEntries, setArchiveEntries] = useState<ArchiveSearchEntry[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input'),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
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
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    loadArchiveSearchIndex()
      .then((loaded) => {
        if (!cancelled) setArchiveEntries(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setLoadError(reason instanceof Error ? reason.message : 'The archive index could not be loaded.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length === 0) return [] as { group: string; items: SearchResult[] }[];
    const groups: { group: string; items: SearchResult[] }[] = [];

    const chapters = CHAPTER_RESULTS.filter((item) => includesQuery(`${item.title} ${item.meta}`, q)).slice(0, 5);
    if (chapters.length) groups.push({ group: 'Chapters', items: chapters });

    const match1972 = MATCH_1972.filter((entry) =>
      includesQuery(
        `${entry.headline} ${entry.opening} ${entry.white} ${entry.black} ${entry.record} ${entry.context} ${entry.turningPoint}`,
        q,
      ),
    )
      .slice(0, 4)
      .map<SearchResult>((entry) => ({
        id: `1972-${entry.round}`,
        title: entry.headline,
        meta: `Game ${entry.round} · ${entry.date} · ${entry.white} vs ${entry.black}`,
        href: `/world-championship#round=${entry.round}`,
      }));
    if (match1972.length) groups.push({ group: '1972 World Championship', items: match1972 });

    const milestones = LIFE_TIMELINE.filter((milestone) =>
      includesQuery(`${milestone.year} ${milestone.title} ${milestone.summary} ${milestone.date}`, q),
    )
      .slice(0, 4)
      .map<SearchResult>((milestone) => ({
        id: milestone.id,
        title: `${milestone.year} — ${milestone.title}`,
        meta: milestone.date,
        href: `/biography/${milestone.id}`,
      }));
    if (milestones.length) groups.push({ group: 'Biography exhibits', items: milestones });

    const plates = ARCHIVE_ITEMS.filter((item) =>
      includesQuery(`${item.title} ${item.credit} ${item.date} ${item.collection} ${item.licence}`, q),
    )
      .slice(0, 4)
      .map<SearchResult>((item) => ({
        id: item.id,
        title: item.title,
        meta: `${item.date} · ${item.collection}`,
        href: `/archives#plate=${encodeURIComponent(item.id)}`,
      }));
    if (plates.length) groups.push({ group: 'Archive plates', items: plates });

    const labItems: SearchResult[] = [
      ...MIND_EXPERIMENTS.map<SearchResult>((entry) => ({
        id: entry.id,
        title: entry.title,
        meta: `Experiment · ${entry.concept}`,
        href: `/laboratory#tab=experiment&experiment=${encodeURIComponent(entry.id)}`,
      })),
      ...PUZZLES.map<SearchResult>((entry) => ({
        id: entry.id,
        title: entry.title,
        meta: `Puzzle · ${entry.difficulty}`,
        href: `/laboratory#tab=puzzle&puzzle=${encodeURIComponent(entry.id)}`,
      })),
    ].filter((item) => includesQuery(`${item.title} ${item.meta}`, q));
    if (labItems.length) groups.push({ group: 'Laboratory', items: labItems.slice(0, 4) });

    const openings = OPENING_FAMILIES.filter((family) => includesQuery(`${family.label} ${family.description}`, q))
      .slice(0, 3)
      .map<SearchResult>((family) => ({
        id: family.id,
        title: family.label,
        meta: family.shortLabel,
        href: '/openings',
      }));
    if (openings.length) groups.push({ group: 'Openings', items: openings });

    if (archiveEntries) {
      const tokens = q.split(/\s+/).filter(Boolean);
      const matches = archiveEntries
        .filter((entry) => {
          const haystack = `${entry.title} ${entry.meta} ${entry.text}`.toLowerCase();
          return tokens.every((token) => haystack.includes(token));
        })
        .slice(0, 10)
        .map<SearchResult>((entry) => ({
          id: entry.id,
          title: entry.title,
          meta: entry.meta,
          href: entry.href,
        }));
      if (matches.length) groups.push({ group: 'Career archive', items: matches });
    }

    return groups;
  }, [archiveEntries, query]);

  return (
    <div
      className="search-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className="search-dialog" role="dialog" aria-modal="true" aria-label="Search the archive">
        <div className="search-head">
          <label className="sr-only" htmlFor="archive-search-input">
            Search the archive
          </label>
          <input
            ref={inputRef}
            id="archive-search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search games, players, events, openings, documents…"
            autoComplete="off"
          />
          <button type="button" className="control-button" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="search-results" aria-live="polite">
          {query.trim().length === 0 ? (
            <p className="small">
              Search the career archive — every game and event — plus the 1972 chapters, biography exhibits, documents,
              archive plates, laboratory puzzles and opening families.
            </p>
          ) : (
            <>
              {loadError ? (
                <p className="error-state">{loadError} Archive results are not shown; chapters and exhibits still are.</p>
              ) : null}
              {archiveEntries === null && !loadError ? <p className="small">Loading the archive index…</p> : null}
              {groups.length === 0 && archiveEntries !== null ? (
                <p className="small">No result matches “{query.trim()}”. Try a player, event, year or opening.</p>
              ) : null}
              {groups.map((group) => (
                <section key={group.group} className="search-group" aria-label={group.group}>
                  <h2 className="eyebrow">{group.group}</h2>
                  <ul>
                    {group.items.map((item) => (
                      <li key={`${group.group}-${item.id}`}>
                        <Link href={item.href} onClick={onClose}>
                          <span className="search-item-title">{item.title}</span>
                          <span className="search-item-meta">{item.meta}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
