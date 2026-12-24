import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EventBrowser from '@/components/chess/EventBrowser';
import { crosstableFor } from '@/data/crosstables';
import { formatArchiveDate, resultForArchive } from '@/features/archive/replay';
import { readArchiveEvent, readArchiveEvents } from '@/lib/archiveServer';

export const dynamicParams = false;

export function generateStaticParams() {
  return readArchiveEvents().map((event) => ({ eventId: event.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ eventId: string }> }): Promise<Metadata> {
  const { eventId } = await params;
  const file = readArchiveEvent(eventId);
  if (!file) return { title: 'Event not found' };
  const event = file.event;
  return {
    title: `${event.name} (${event.year})`,
    description: `${event.name}, ${event.year}${event.site ? `, ${event.site}` : ''}: ${event.games} archived games, Fischer scoring ${event.wins} wins, ${event.draws} draws and ${event.losses} losses.`,
    alternates: { canonical: `/events/${event.id}/` },
  };
}

function pointsLabel(points: number): string {
  const rounded = Math.round(points * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : `${Math.floor(rounded)}½`;
}

export default async function EventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const file = readArchiveEvent(eventId);
  if (!file) notFound();
  const event = file.event;
  const crosstable = crosstableFor(event.id);
  const withRounds = file.games.filter((game) => game.round !== null).sort((a, b) => (a.round ?? 0) - (b.round ?? 0));
  const sources = Array.from(
    new Map(file.games.flatMap((game) => game.sources.map((source) => [source.url, source] as const))).values(),
  );
  const firstDate = file.games[0]?.date;
  const lastDate = file.games[file.games.length - 1]?.date;

  return (
    <div className="page-shell">
      <p className="eyebrow">
        <Link href="/events">← Events</Link> / {event.year}
      </p>
      <section className="page-hero">
        <div>
          <p className="page-kicker">
            {event.year}
            {event.site ? ` · ${event.site}` : ''}
            {event.unofficial ? ' · Unofficial' : ''}
          </p>
          <h1 className="page-title wide">{event.name}</h1>
          <p className="page-lede">
            {event.games} archived game{event.games === 1 ? '' : 's'} from this event. Fischer scored {event.wins} wins,{' '}
            {event.draws} draws and {event.losses} losses ({pointsLabel(event.points)} points).
            {event.unofficial
              ? ' The 1992 rematch was played while UN sanctions were in force and is labelled unofficial throughout; it is excluded from career totals.'
              : ''}
          </p>
        </div>
        <div className="page-aside">
          {firstDate && lastDate ? (
            <p>
              Dates in the record: {formatArchiveDate(firstDate)}
              {lastDate !== firstDate ? ` – ${formatArchiveDate(lastDate)}` : ''}.
            </p>
          ) : null}
          <p>
            {event.multiSource > 0
              ? `${event.multiSource} game${event.multiSource === 1 ? '' : 's'} in this event are cross-checked against a curated archive source.`
              : 'This event comes from the PGN Mentor career collection; its moves are replayed through chessops before display.'}
          </p>
          <p className="source-line">
            <Link href="/games">Career ledger</Link>
            {event.year === 1992 ? <Link href="/documents#sanctions-1992-record">Sanctions record note</Link> : null}
            {event.year === 1970 ? <Link href="/games/palma-1970">Palma 1970 chapter</Link> : null}
            {event.year === 1972 ? <Link href="/world-championship">1972 World Championship</Link> : null}
          </p>
        </div>
      </section>

      <section className="section" id="board">
        <div className="section-head">
          <div>
            <p className="eyebrow">On the board</p>
            <h2 className="section-title">Play through the event.</h2>
          </div>
          <p className="section-copy">
            Pick any game to load it into the shared board. Making a move creates a local variation; the recorded score
            is never rewritten, and Stockfish stays in its own labelled dock.
          </p>
        </div>
        <EventBrowser eventId={event.id} />
      </section>

      <section className="section" id="games">
        <div className="section-head">
          <div>
            <p className="eyebrow">Games</p>
            <h2 className="section-title small-title">Every record in this event.</h2>
          </div>
          <p className="section-copy">
            Each game has its own page with a static score, provenance and a shareable link.
          </p>
        </div>
        <div className="record-table-wrap">
          <table className="record-table archive-table">
            <caption className="sr-only">Games in {event.name}</caption>
            <thead>
              <tr>
                <th scope="col">Round</th>
                <th scope="col">Date</th>
                <th scope="col">White</th>
                <th scope="col">Black</th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              {file.games.map((game) => (
                <tr key={game.id}>
                  <td className="mono">{game.round ?? '—'}</td>
                  <td className="mono archive-date">{formatArchiveDate(game.date)}</td>
                  <td>
                    <Link href={`/games/g/${game.slug}`}>{game.white}</Link>
                  </td>
                  <td>
                    <Link href={`/games/g/${game.slug}`}>{game.black}</Link>
                  </td>
                  <td className="mono">
                    {resultForArchive(game.result)}
                    {game.plies === 0 ? ' (forfeit)' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {withRounds.length > 1 && withRounds.length === file.games.length ? (
        <section className="section">
          <div className="panel">
            <div className="panel-head">
              <h3>Round-by-round record</h3>
              <span>{withRounds.length} rounds</span>
            </div>
            <div className="record-table-wrap">
              <table className="record-table">
                <caption className="sr-only">Round-by-round results for Fischer</caption>
                <thead>
                  <tr>
                    <th scope="col">Round</th>
                    <th scope="col">Opponent</th>
                    <th scope="col">Colour</th>
                    <th scope="col">Result</th>
                    <th scope="col">Fischer</th>
                  </tr>
                </thead>
                <tbody>
                  {withRounds.map((game) => (
                    <tr key={game.id}>
                      <th scope="row">{game.round}</th>
                      <td>{game.fischerColor === 'white' ? game.black : game.white}</td>
                      <td>{game.fischerColor === 'white' ? 'White' : 'Black'}</td>
                      <td className="mono">{resultForArchive(game.result)}</td>
                      <td className="mono">{game.outcome === 'win' ? 'Win' : game.outcome === 'loss' ? 'Loss' : 'Draw'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      {crosstable ? (
        <section className="section" id="crosstable">
          <div className="panel">
            <div className="panel-head">
              <h3>{crosstable.title}</h3>
              <span>Checked source</span>
            </div>
            <p className="small">{crosstable.note}</p>
            <div className="record-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Position</th>
                    <th>Player</th>
                    <th>Points</th>
                  </tr>
                </thead>
                <tbody>
                  {crosstable.rows.map((row) => (
                    <tr key={`${row.position}-${row.name}`}>
                      <td className="mono">{row.position}</td>
                      <td>{row.name}</td>
                      <td className="mono">{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="source-line">
              <a href={crosstable.sourceUrl} target="_blank" rel="noreferrer">
                {crosstable.sourceName}
              </a>
            </p>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="panel">
          <div className="panel-head">
            <h3>Sources for this event</h3>
            <span>Provenance</span>
          </div>
          <ul className="rules-list">
            {sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.name}
                </a>
              </li>
            ))}
          </ul>
          <p className="footnote" style={{ marginTop: 14 }}>
            Event pages are generated from the archive data at build time. Scores are derived from the games; nothing is
            invented to fill a gap, and a game that failed replay validation is listed in the archive manifest as
            dropped rather than patched.
          </p>
        </div>
      </section>
    </div>
  );
}
