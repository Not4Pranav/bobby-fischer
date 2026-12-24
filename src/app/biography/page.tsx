import Link from 'next/link';
import DocumentaryScroller from '@/components/site/DocumentaryScroller';
import { LIFE_TIMELINE } from '@/data/timeline';
import { filmBiography } from '@/lib/films';

export const metadata = {
  title: 'Biography',
  description:
    'An interactive, sourced timeline of Bobby Fischer’s life, from learning chess in 1949 to Reykjavík in 2008.',
};

export default function BiographyPage() {
  const film = filmBiography();
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 01 / Biography</p>
          <h1 className="page-title wide">A life that became a chess argument.</h1>
          <p className="page-lede">
            The outline is stark: a child in Brooklyn, a prodigy, a world champion, a withdrawal, a return, an exile,
            a death in Iceland. Each milestone opens into a sourced exhibit.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The timeline corrects the loose language of the brief: in 1949 Fischer learned the game; the 1958
            achievements belong together; the 1975 title passed without a match; the 1992 match was unofficial.
          </p>
          <p>
            Nothing in the exhibits is generated as a historical document. Where a photograph is shown, its creator,
            date, licence and source travel with it.
          </p>
        </div>
      </section>

      <section className="section" id="film">
        <div className="section-head">
          <div>
            <p className="eyebrow">The life in one scroll</p>
            <h2 className="section-title">Thirteen steps through the record.</h2>
          </div>
          <p className="section-copy">
            The same sourced milestones as a documentary scroller. Each step links to its full exhibit; nothing is
            added that the exhibit does not carry.
          </p>
        </div>
        <DocumentaryScroller steps={film} label="Biography film" />
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Life / thirteen exhibits</p>
            <h2 className="section-title">Select a year. The archive opens that chapter.</h2>
          </div>
          <p className="section-copy">
            The timeline is a set of links into dedicated exhibits, not a static list. Each exhibit carries its sources
            and its caveats.
          </p>
        </div>
        <ol className="life-timeline">
          {LIFE_TIMELINE.map((milestone) => (
            <li key={milestone.id}>
              <Link href={`/biography/${milestone.id}`} className="life-item">
                <span className="life-year">{milestone.year}</span>
                <span className="life-copy">
                  <h2>{milestone.title}</h2>
                  <p>{milestone.summary}</p>
                </span>
                <span className="life-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <p className="source-line">
        <span>Principal biography source: Frank Brady, Endgame (2011), cross-checked against the public record.</span>
        <a href="https://en.wikipedia.org/wiki/Bobby_Fischer" target="_blank" rel="noreferrer">
          Wikipedia: Bobby Fischer
        </a>
      </p>
    </div>
  );
}
