import Link from 'next/link';
import PalmaBrowser from '@/components/chess/PalmaBrowser';

export const metadata = {
  title: 'Palma de Mallorca 1970',
  description:
    'Fischer’s 23 games at the 1970 Palma de Mallorca Interzonal, where he scored 18½/23 on the way to the 1971 Candidates.',
};

export default function Palma1970Page() {
  return (
    <div className="page-shell">
      <p className="eyebrow">
        <Link href="/games">← Games</Link> / Palma 1970
      </p>
      <section className="page-hero">
        <div>
          <p className="page-kicker">Interzonal · Palma de Mallorca · 9 November – 13 December 1970</p>
          <h1 className="page-title wide">Eighteen and a half out of twenty-three.</h1>
          <p className="page-lede">
            Fischer won the Palma de Mallorca Interzonal with 18½ points from 23 games — fifteen wins, seven draws and
            one loss — and advanced to the 1971 Candidates matches. The 23 games belong to the archive corpus and are
            replayed here on the same board.
          </p>
        </div>
        <div className="page-aside">
          <p>
            Round 23 against Oscar Panno was awarded to Fischer without play; the record shows the point with no moves.
            Every other score is replayed move by move through chessops.
          </p>
          <p className="source-line">
            <a href="https://olimpbase.org/ind-wcc/wc1972-iz.html" target="_blank" rel="noreferrer">
              OlimpBase: Interzonal, Palma de Mallorca 1970
            </a>
            <a href="https://en.wikipedia.org/wiki/Bobby_Fischer" target="_blank" rel="noreferrer">
              Wikipedia: Bobby Fischer
            </a>
          </p>
        </div>
      </section>

      <section className="section">
        <PalmaBrowser />
      </section>
    </div>
  );
}
