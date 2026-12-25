import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArchiveGameBoard from '@/components/chess/ArchiveGameBoard';
import CopyCitation from '@/components/chess/CopyCitation';
import PrintButton from '@/components/site/PrintButton';
import {
  formatArchiveDateLong,
  outcomeLabelForFischer,
  pgnScoreText,
  resultForArchive,
} from '@/features/archive/replay';
import { readArchiveGameBySlug, readArchiveIndex } from '@/lib/archiveServer';
import { absoluteUrl } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return readArchiveIndex().map((game) => ({ slug: game.slug }));
}

function isoDate(date: string): string | undefined {
  const match = date.match(/^(\d{4})(?:\.(\d{2}))?(?:\.(\d{2}))?$/);
  if (!match) return undefined;
  if (match[3] && match[3] !== '??') return `${match[1]}-${match[2]}-${match[3]}`;
  if (match[2] && match[2] !== '??') return `${match[1]}-${match[2]}`;
  return match[1];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const entry = readArchiveGameBySlug(slug);
  if (!entry) return { title: 'Game not found' };
  const { summary } = entry;
  const title = `${summary.white} vs ${summary.black} — ${summary.event}, ${summary.year}`;
  const description = `${summary.white} (White) vs ${summary.black} (Black), ${summary.event}${summary.site ? `, ${summary.site}` : ''}, ${formatArchiveDateLong(summary.date)}. Result ${resultForArchive(summary.result)}. ${summary.eco ? `ECO ${summary.eco}. ` : ''}Replay the verified score on the archive board.`;
  return {
    title,
    description,
    alternates: { canonical: `/games/g/${summary.slug}/` },
    openGraph: {
      title,
      description,
      type: 'article',
      url: absoluteUrl(`/games/g/${summary.slug}/`),
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function ArchiveGamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = readArchiveGameBySlug(slug);
  if (!entry) notFound();
  const { summary, game } = entry;
  const score = pgnScoreText(summary, game.moves);
  const citation = `${summary.white} vs ${summary.black}, ${summary.event}${summary.round ? `, round ${summary.round}` : ''} (${summary.site || 'site unknown'}, ${formatArchiveDateLong(summary.date)}). Result: ${resultForArchive(summary.result)}. Archived at ${absoluteUrl(`/games/g/${summary.slug}/`)}.`;
  const source = summary.sources[0];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: `${summary.white} vs ${summary.black} — ${summary.event}`,
    description: `Chess game from ${summary.event}${summary.site ? `, ${summary.site}` : ''}: ${summary.white} vs ${summary.black}, ${resultForArchive(summary.result)}.`,
    startDate: isoDate(summary.date),
    url: absoluteUrl(`/games/g/${summary.slug}/`),
    location: summary.site ? { '@type': 'Place', name: summary.site } : undefined,
    competitor: [
      { '@type': 'Person', name: summary.white },
      { '@type': 'Person', name: summary.black },
    ],
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    isAccessibleForFree: true,
  };

  return (
    <div className="page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="eyebrow">
        <Link href="/games">← Career ledger</Link> / <Link href={`/events/${summary.eventId}`}>{summary.event}</Link>
      </p>
      <section className="page-hero">
        <div>
          <p className="page-kicker">
            {formatArchiveDateLong(summary.date)} · {summary.site || summary.event}
            {summary.round ? ` · Round ${summary.round}` : ''}
          </p>
          <h1 className="page-title wide">
            {summary.white} vs {summary.black}
          </h1>
          <p className="page-lede">
            {summary.white} had White and {summary.black} had Black at {summary.event}
            {summary.site ? ` in ${summary.site}` : ''}. The recorded result is {resultForArchive(summary.result)} —{' '}
            {outcomeLabelForFischer(summary.outcome).toLowerCase()}
            {summary.unofficial ? '. The 1992 rematch is unofficial and kept outside career totals.' : '.'}
          </p>
        </div>
        <div className="page-aside">
          <p>
            <strong style={{ color: 'var(--ivory)', fontWeight: 500 }}>{summary.event}</strong> · {summary.year}
            {summary.eco ? ` · ${summary.eco}` : ''}
            {summary.opening ? ` · ${summary.opening}` : ''}
          </p>
          <p>
            {summary.provenance === 'multi-source'
              ? 'Cross-checked: this record appears in the PGN Mentor career collection and in a curated archive source.'
              : summary.provenance === 'curated-only'
                ? 'Curated source: this record comes from one of the archive’s curated sets.'
                : 'Single source: this record comes from the PGN Mentor career collection and passed full replay validation.'}
          </p>
          <p className="source-line">
            {summary.sources.map((item) => (
              <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
                {item.name}
              </a>
            ))}
          </p>
        </div>
      </section>

      <section className="section" id="board">
        <ArchiveGameBoard gameId={summary.id} slug={summary.slug} curatedKey={summary.curatedKey} />
      </section>

      <section className="section" id="score">
        <div className="panel">
          <div className="panel-head">
            <h3>The recorded score</h3>
            <span>{summary.plies === 0 ? 'Forfeit' : `${summary.plies} plies`}</span>
          </div>
          <p className="archive-score mono">{score}</p>
          <p className="footnote" style={{ marginTop: 12 }}>
            Shown in algebraic notation. Every move is replayed by chessops before the page is generated, so an illegal
            move cannot appear in the board; records that failed validation are reported as dropped in the archive
            manifest.
          </p>
        </div>
      </section>

      <section className="section" id="provenance">
        <div className="split-grid">
          <div className="panel">
            <div className="panel-head">
              <h3>Provenance</h3>
              <span>
                {summary.provenance === 'multi-source'
                  ? 'Cross-checked'
                  : summary.provenance === 'curated-only'
                    ? 'Curated'
                    : 'Single source'}
              </span>
            </div>
            <ul className="rules-list">
              {summary.sources.map((item) => (
                <li key={item.url}>
                  <a href={item.url} target="_blank" rel="noreferrer">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
            <p className="footnote" style={{ marginTop: 14 }}>
              Source sets: {summary.sourceSets.join(', ')}. {summary.curatedKey ? `Curated key: ${summary.curatedKey}.` : ''}{' '}
              Archive id: {summary.id}.
            </p>
            {source ? (
              <p className="source-line">
                <Link href={`/events/${summary.eventId}`}>All games in {summary.event}</Link>
              </p>
            ) : null}
          </div>

          <div className="panel">
            <div className="panel-head">
              <h3>Cite this game</h3>
              <span>Reference</span>
            </div>
            <p className="small" style={{ overflowWrap: 'anywhere' }}>
              {citation}
            </p>
            <div className="workbench-actions">
              <CopyCitation text={citation} />
              <PrintButton label="Print or save this page" />
            </div>
            <p className="footnote" style={{ marginTop: 12 }}>
              The canonical address is{' '}
              <code style={{ overflowWrap: 'anywhere' }}>{absoluteUrl(`/games/g/${summary.slug}/`)}</code>. Links to a
              position use the hash form <code>#ply=N</code>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
