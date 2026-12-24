import OpeningExplorer from '@/components/chess/OpeningExplorer';

export const metadata = {
  title: 'Openings',
  description:
    'Explore opening trees computed from the verified Fischer corpus: Ruy Lopez, Sicilian, King’s Indian, Nimzo-Indian and more.',
};

export default function OpeningsPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 05 / Openings</p>
          <h1 className="page-title wide">A repertoire is a record of choices.</h1>
          <p className="page-lede">
            The opening explorer is computed from the verified games in this archive. Navigate move by move, see how many
            included games reached the line, and ask Stockfish for alternatives without letting engine lines enter the
            historical tree.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The corpus includes Ruy Lopez, Sicilian, King’s Indian and Nimzo-Indian games, among others. Frequencies
            are shown over the included games; the page says how many that is.
          </p>
          <p>
            The book of Fischer’s openings is not a single book he published; it is the pattern made by his recorded
            choices. The archive does not fill gaps with engine suggestions.
          </p>
        </div>
      </section>

      <section className="section">
        <OpeningExplorer />
      </section>
    </div>
  );
}
