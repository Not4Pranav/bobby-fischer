import Link from 'next/link';
import MatchBrowser from '@/components/chess/MatchBrowser';
import DocumentaryScroller from '@/components/site/DocumentaryScroller';
import { REMATCH_1992 } from '@/data/rematch1992';
import { filmRematch1992 } from '@/lib/films';

export const metadata = {
  title: 'The 1992 rematch',
  description:
    'The unofficial 1992 Fischer–Spassky rematch: all 30 games on a rules-driven board, with sourced context on the match in Yugoslavia under UN sanctions.',
};

export default function Rematch1992Page() {
  const film = filmRematch1992();
  return (
    <div className="page-shell">
      <p className="eyebrow">
        <Link href="/games">← Games</Link> / Unofficial rematch
      </p>
      <section className="page-hero">
        <div>
          <p className="page-kicker">1992 · Sveti Stefan and Belgrade · Unofficial</p>
          <h1 className="page-title wide">Seventeen years later.</h1>
          <p className="page-lede">{REMATCH_1992.summary}</p>
        </div>
        <div className="page-aside">
          <span className="note-tag interpretation">{REMATCH_1992.status}</span>
          <p style={{ marginTop: 14 }}>{REMATCH_1992.context}</p>
          <p className="source-line">
            {REMATCH_1992.sources.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                {source.label}
              </a>
            ))}
          </p>
        </div>
      </section>

      {film.length > 0 ? (
        <section className="section" id="film">
          <div className="section-head">
            <div>
              <p className="eyebrow">The match in one scroll</p>
              <h2 className="section-title">How the score moved.</h2>
            </div>
            <p className="section-copy">
              Six checkpoints in the 30-game match, derived from the archived results, each shown with the final
              position of that round. The rematch is unofficial and outside career totals.
            </p>
          </div>
          <DocumentaryScroller steps={film} label="The 1992 film" />
          <p className="source-line" style={{ marginTop: 16 }}>
            <Link href="/documents#sanctions-1992-record">Documents: the 1992 sanctions record note</Link>
          </p>
        </section>
      ) : null}

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">The match, game by game</p>
            <h2 className="section-title">Thirty games from the record.</h2>
          </div>
          <p className="section-copy">
            {REMATCH_1992.format}. {REMATCH_1992.result}. {REMATCH_1992.corpusNote}
          </p>
        </div>
        <MatchBrowser matchId="1992" />
      </section>
    </div>
  );
}
