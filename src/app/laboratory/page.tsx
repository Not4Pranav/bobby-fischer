import LaboratoryTabs from '@/components/chess/LaboratoryTabs';

export const metadata = {
  title: 'Chess Laboratory',
  description:
    'Eight positions from Fischer’s games: choose a move, reveal the record, and compare it with Stockfish’s alternatives.',
};

export default function LaboratoryPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 04 / Chess Laboratory</p>
          <h1 className="page-title wide">Inside the move.</h1>
          <p className="page-lede">
            The laboratory asks you to choose before the archive answers. Each experiment is anchored to a real position
            from a verified Fischer score. After your move, the historical choice, the engine review and the distinction
            between them are shown together.
          </p>
        </div>
        <div className="page-aside">
          <p>
            These are not invented studies. Every position comes from a PGN in the archive; the target move is the move
            in the score. Stockfish analyses the position after you answer, not before.
          </p>
          <p>
            The concepts are lenses for reading the record: opening preparation, tactics, positional play, endgames,
            calculation, strategy, precision and the pressure of match play.
          </p>
        </div>
      </section>

      <section className="section">
        <LaboratoryTabs />
      </section>

      <section className="section">
        <div className="split-grid">
          <div>
            <p className="eyebrow">The three kinds of statement</p>
            <h2 className="section-title small-title">Documented. Interpretive. Engine.</h2>
            <p className="section-copy" style={{ marginTop: 16 }}>
              The archive keeps these separate because they answer different questions. “Documented” means the move or
              fact is in the score or a cited record. “Interpretation” means this archive is offering a historical
              reading. “Engine” means Stockfish has evaluated the position at a stated depth.
            </p>
          </div>
          <aside className="aside-stack">
            <div className="panel">
              <div className="panel-head">
                <h3>What this laboratory does not claim</h3>
                <span>Method</span>
              </div>
              <p className="small">
                It does not claim to know what Fischer was thinking. Where no documented explanation is known, the page
                says so. The experiment is a way to test your own reading against the record, not a window into a private
                mind.
              </p>
              <p className="source-line">
                <a href="https://chess.rodeo/library/players/fischer" target="_blank" rel="noreferrer">
                  chess.rodeo library
                </a>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
