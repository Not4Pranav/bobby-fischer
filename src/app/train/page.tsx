import Link from 'next/link';
import Trainer from '@/components/chess/Trainer';

export const metadata = {
  title: 'Guess the Move',
  description:
    'Train with every official game in the Fischer archive: guess the recorded move, get a Stockfish review, and let missed positions return through a spaced review queue and a daily position.',
};

export default function TrainPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Study / Guess the Move</p>
          <h1 className="page-title wide">Find the move that was played.</h1>
          <p className="page-lede">
            A random position from the career archive, a board, and one question: what did Fischer play? Your answer
            is compared with the recorded move; Stockfish reviews the position afterwards, labelled as engine output.
          </p>
        </div>
        <div className="page-aside">
          <p>
            Positions come from official games in the <Link href="/games">career archive</Link>; the 1992 rematch is
            left out of the draw. Each wrong answer joins a spaced review queue kept in this browser, and a daily
            position is chosen deterministically from the date.
          </p>
          <p className="source-line">
            <Link href="/masterclass">Masterclass courses</Link>
            <Link href="/laboratory">Chess Laboratory</Link>
            <Link href="/record">The record</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <Trainer />
      </section>
    </div>
  );
}
