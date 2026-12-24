import type { Metadata } from 'next';
import Link from 'next/link';
import { readArchiveEvents, readArchiveManifest, readArchiveStats } from '@/lib/archiveServer';

export const metadata: Metadata = {
  title: 'Events',
  description:
    'Every tournament, match and event in the career archive, with Fischer’s score derived from the verified game records and cross-checked sources where available.',
};

function pointsLabel(points: number): string {
  const rounded = Math.round(points * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : `${Math.floor(rounded)}½`;
}

export default function EventsPage() {
  const events = readArchiveEvents();
  const stats = readArchiveStats();
  const manifest = readArchiveManifest();
  const sorted = [...events].sort((a, b) => b.year - a.year || a.site.localeCompare(b.site));
  const decades = new Map<number, typeof sorted>();
  for (const event of sorted) {
    const decade = Math.floor(event.year / 10) * 10;
    const list = decades.get(decade) ?? [];
    list.push(event);
    decades.set(decade, list);
  }
  const decadeKeys = Array.from(decades.keys()).sort((a, b) => b - a);

  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 02 / Games · Events</p>
          <h1 className="page-title wide">Every event, in order.</h1>
          <p className="page-lede">
            The career archive groups its {events.length} events chronologically. Each entry opens a page with its
            games, the board, Fischer’s score computed from those games, and a checked crosstable where one has been
            verified.
          </p>
        </div>
        <div className="page-aside">
          {stats ? (
            <p>
              The official archive holds {stats.totals.official.games} games: {stats.totals.official.wins} wins,{' '}
              {stats.totals.official.draws} draws and {stats.totals.official.losses} losses. The unofficial 1992 rematch
              adds {stats.totals.unofficial.games} games and is kept out of career totals.
            </p>
          ) : (
            <p>The event index is built from the career archive. Run the build to generate it, or browse the curated sets.</p>
          )}
          {manifest ? (
            <p>
              {manifest.multiSource} records are cross-checked move for move against the curated sets; {manifest.skipped.total}{' '}
              PGN entries were dropped in validation and never patched.
            </p>
          ) : null}
          <p className="source-line">
            <Link href="/games">Career ledger</Link>
            <Link href="/games/corpus">Curated corpus</Link>
            <Link href="/record">The record</Link>
          </p>
        </div>
      </section>

      <section className="section">
        {events.length === 0 ? (
          <p className="empty-state">
            The event index has not been built yet. The curated corpus is still available in the{' '}
            <Link href="/games/corpus">games browser</Link>.
          </p>
        ) : (
          decadeKeys.map((decade) => (
            <div key={decade} className="event-decade">
              <h2 className="section-title small-title">{decade}s</h2>
              <ul className="event-list">
                {decades.get(decade)?.map((event) => (
                  <li key={event.id} className="event-row">
                    <div className="event-row-main">
                      <Link href={`/events/${event.id}`} className="event-row-title">
                        {event.name}
                      </Link>
                      <span className="event-row-meta">
                        {event.year}
                        {event.site ? ` · ${event.site}` : ''} · {event.games} game{event.games === 1 ? '' : 's'}
                      </span>
                    </div>
                    <div className="event-row-side">
                      <span className="mono">
                        {event.wins}–{event.draws}–{event.losses}
                      </span>
                      <span className="mono">{pointsLabel(event.points)} pts</span>
                      {event.unofficial ? <span className="archive-chip is-unofficial">Unofficial</span> : null}
                      {!event.unofficial && event.multiSource > 0 ? (
                        <span className="archive-chip is-verified">Cross-checked</span>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
