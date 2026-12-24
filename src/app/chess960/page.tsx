import Chess960Lab from '@/components/chess/Chess960Lab';

export const metadata = {
  title: 'Chess960',
  description:
    'Generate any of the 960 Chess960 positions, play a local two-player game with correct castling, and explore the numbering.',
};

export default function Chess960Page() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 06 / Fischer Random Chess</p>
          <h1 className="page-title wide">The board was never the point.</h1>
          <p className="page-lede">
            Fischer Random Chess, now codified by FIDE as Chess960, randomizes the back rank while preserving the
            bishops-on-opposite-colours and king-between-rooks conditions. This laboratory generates any of the 960
            positions and lets two players share the game locally.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The numbering is the Scharnagl scheme, 0–959; the traditional starting position RNBQKBNR is 518. The
            castling rules are the Chess960 rules, not a simplified approximation.
          </p>
          <p>
            Fischer announced his version of randomized chess in Buenos Aires in 1996. FIDE later codified the format
            as Chess960.
          </p>
        </div>
      </section>

      <section className="section">
        <Chess960Lab />
      </section>
    </div>
  );
}
