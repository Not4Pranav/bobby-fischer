import type { Metadata } from 'next';
import Link from 'next/link';
import ExhibitionRoom from '@/components/site/ExhibitionRoom';
import { INITIAL_FEN } from '@/features/chess/rules';
import { finalPositionFen } from '@/lib/films';

export const metadata: Metadata = {
  title: 'Exhibition',
  description:
    'One interpretive exhibition room: six authentic archive plates on the wall, a plinth with the 3D board set to the final position of Game 6, 1972, and six camera stops with sourced captions.',
};

export default function ExhibitionPage() {
  const fen = finalPositionFen('1972-world-championship-reykjavik-1972', 6) ?? INITIAL_FEN;
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Exhibition / One room</p>
          <h1 className="page-title wide">The archive as a room.</h1>
          <p className="page-lede">
            An exhibition kept separate from the gameplay pages: plaster walls, an oak floor, six framed archive plates
            and one plinth with the 3D board set to the final position of Game 6 from the 1972 World Championship. Six
            camera stops tell the story with sourced captions.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The room is an interpretive setting designed for this archive, not a reconstruction of a historical venue.
            The photographs are authentic and credited; the pieces are the MIT-licensed Staunton models.
          </p>
          <p className="source-line">
            <Link href="/archives">Archive plates and credits</Link>
            <Link href="/world-championship">The 1972 chapter</Link>
            <Link href="/games/rematch-1992">The 1992 rematch</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <ExhibitionRoom fen={fen} />
      </section>
    </div>
  );
}
