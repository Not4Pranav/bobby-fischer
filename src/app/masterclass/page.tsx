import Link from 'next/link';
import MasterclassPlayer from '@/components/chess/MasterclassPlayer';

export const metadata = {
  title: 'Masterclass',
  description:
    'Four sourced courses on Fischer’s chess: the 1972 match in six lessons, attacking play, endgame precision and a guess-the-move archive tour. Progress is stored on your device.',
};

export default function MasterclassPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Study / Masterclass</p>
          <h1 className="page-title wide">Four courses, one record.</h1>
          <p className="page-lede">
            Every lesson is a verified position from the archive or the laboratory: find the recorded move on the board,
            see the score’s answer, then let Stockfish give a separate modern assessment. Progress and spaced review
            live on this device only.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The courses draw on the{' '}
            <Link href="/laboratory">Chess Laboratory</Link> experiments and puzzles and on archive games from
            1956 to 1972. Historical notes are labelled documented or interpretation wherever they argue.
          </p>
          <p>
            Corrections and review scheduling follow a simple rule: a missed position comes back immediately, then
            after 1, 3, 7, 14 and 30 days of correct answers. No account is needed.
          </p>
        </div>
      </section>

      <section className="section">
        <MasterclassPlayer />
      </section>
    </div>
  );
}
