import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import GamePageClient from '@/components/chess/GamePageClient';
import DocumentaryScroller from '@/components/site/DocumentaryScroller';
import { FEATURED_GAMES, GAME_ROUTE_SLUGS, featuredGameBySlug } from '@/data/catalog';
import { filmGameOfTheCentury } from '@/lib/films';

export const dynamicParams = false;

export function generateStaticParams() {
  return GAME_ROUTE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const game = featuredGameBySlug(slug);
  if (!game) return { title: 'Game not found' };
  return {
    title: game.title,
    description: game.context,
  };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = featuredGameBySlug(slug);
  if (!game) notFound();
  const film = slug === 'game-of-the-century' ? filmGameOfTheCentury() : [];

  return (
    <div className="page-shell">
      <p className="eyebrow">
        <Link href="/games">← Games</Link> / {game.kind === 'match' ? 'Candidates match' : 'Complete game'}
      </p>
      <section className="page-hero">
        <div>
          <p className="page-kicker">
            {game.date} · {game.site}
          </p>
          <h1 className="page-title wide">{game.title}</h1>
          <p className="page-lede">{game.context}</p>
        </div>
        <div className="page-aside">
          <p>
            <strong style={{ color: 'var(--ivory)', fontWeight: 500 }}>{game.white}</strong> vs{' '}
            <strong style={{ color: 'var(--ivory)', fontWeight: 500 }}>{game.black}</strong>
          </p>
          <p>
            {game.event} · {game.result}
            {game.eco ? ` · ${game.eco}` : ''}
          </p>
          <p>{game.whyItMatters}</p>
          <p className="source-line">
            <a href={game.sourceUrl} target="_blank" rel="noreferrer">
              {game.sourceName}
            </a>
            {game.secondarySourceUrl ? (
              <a href={game.secondarySourceUrl} target="_blank" rel="noreferrer">
                {game.secondarySourceName}
              </a>
            ) : null}
          </p>
        </div>
      </section>

      <section className="section">
        <GamePageClient slug={slug} />
      </section>

      {film.length > 0 ? (
        <section className="section" id="film">
          <div className="section-head">
            <div>
              <p className="eyebrow">The game as a film</p>
              <h2 className="section-title">Seventeen moves, read in order.</h2>
            </div>
            <p className="section-copy">
              Each step is a verified annotation of the 1956 score with the position recomputed from the moves. The
              labels mark what is documented and what is this archive’s interpretation.
            </p>
          </div>
          <DocumentaryScroller steps={film} label="The Game of the Century film" />
        </section>
      ) : null}

      <p className="source-line">
        <span>
          The move record is shaped by evidence, not by the drama around it. {FEATURED_GAMES.length} featured records
          sit alongside the wider corpus in the Games ledger.
        </span>
        <Link href="/games">All games</Link>
      </p>
    </div>
  );
}
