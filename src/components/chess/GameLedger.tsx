'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { FEATURED_GAMES } from '@/data/catalog';

interface LedgerEntry {
  key: string;
  year: string;
  title: string;
  meta: string;
  result: string;
  href: string;
  bucket: '1956' | '1970' | '1971' | '1972' | '1992' | 'collection';
  source: string;
}

const ENTRIES: LedgerEntry[] = [
  ...FEATURED_GAMES.map((game) => {
    const bucket: LedgerEntry['bucket'] =
      game.slug === 'game-of-the-century'
        ? '1956'
        : game.slug === 'spassky-1972'
          ? '1972'
          : '1971';
    return {
      key: game.slug,
      year: bucket,
      title: game.ledgerTitle,
      meta: `${game.event}${game.site ? ` · ${game.site}` : ''}${game.date ? ` · ${game.date}` : ''}`,
      result: game.result,
      href: game.href,
      bucket,
      source: game.sourceName,
    };
  }),
  {
    key: 'memorable-60',
    year: '1957–69',
    title: 'My 60 Memorable Games',
    meta: 'Sixty complete scores from Fischer’s 1969 collection, with a browser, board, and month-by-month record',
    result: '60 games',
    href: '/games/collection',
    bucket: 'collection',
    source: 'ChessPGN transcription',
  },
  {
    key: 'palma-1970',
    year: '1970',
    title: 'Palma de Mallorca Interzonal',
    meta: 'Fischer 18½/23 · Palma de Mallorca · 9 November – 13 December 1970',
    result: '1st · 23 games',
    href: '/games/palma-1970',
    bucket: '1970',
    source: 'OlimpBase PGN',
  },
  {
    key: 'rematch-1992',
    year: '1992',
    title: 'Fischer vs Boris Spassky — unofficial rematch',
    meta: 'Unofficial match · Sveti Stefan and Belgrade · September – November 1992',
    result: 'Fischer 17½–12½',
    href: '/games/rematch-1992',
    bucket: '1992',
    source: 'Mark Weeks archive',
  },
];

const FILTERS = [
  { id: 'all', label: 'All records' },
  { id: '1956', label: '1956' },
  { id: '1970', label: '1970 Interzonal' },
  { id: '1971', label: '1971 Candidates' },
  { id: '1972', label: '1972 World Championship' },
  { id: '1992', label: '1992 Rematch' },
  { id: 'collection', label: 'The 60' },
] as const;

export default function GameLedger() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const entries = useMemo(
    () => (filter === 'all' ? ENTRIES : ENTRIES.filter((entry) => entry.bucket === filter)),
    [filter],
  );

  return (
    <div>
      <div className="ledger-filters" role="group" aria-label="Filter the games ledger">
        {FILTERS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`filter-button${filter === entry.id ? ' is-active' : ''}`}
            aria-pressed={filter === entry.id}
            onClick={() => setFilter(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <div className="ledger">
        {entries.map((entry) => (
          <Link key={entry.key} href={entry.href} className="ledger-row">
            <span className="ledger-year">{entry.year}</span>
            <span>
              <span className="ledger-title">{entry.title}</span>
              <span className="ledger-meta">{entry.meta}</span>
            </span>
            <span className="ledger-meta">{entry.source}</span>
            <span className="ledger-result">{entry.result}</span>
          </Link>
        ))}
      </div>
      <p className="footnote" style={{ marginTop: 18 }}>
        The ledger is a curated index of the verified scores in this archive. The 60-game collection is the
        chess-only transcription of My 60 Memorable Games; it is not the full published book and does not reproduce
        copyrighted commentary.
      </p>
    </div>
  );
}
