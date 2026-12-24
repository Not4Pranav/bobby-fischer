import RecordDashboard from '@/components/chess/RecordDashboard';

export const metadata = {
  title: 'The record',
  description:
    'Fischer’s record in the verified archive corpus by year, colour and first move, computed from the included games and honestly labelled.',
};

export default function RecordPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 09 / The record</p>
          <h1 className="page-title wide">What the games say.</h1>
          <p className="page-lede">
            A record computed from the verified corpus, not from memory: wins, draws and losses by year and colour, and
            the first moves Fischer chose as White, all derived from the same scores that power the board.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The archive holds a curated corpus — My 60 Memorable Games, the 1956 Game of the Century, the 1970 Palma
            Interzonal, the 1971 Candidates matches and the 1972 World Championship — not an all-time database.
          </p>
          <p>
            The 1992 rematch is unofficial and sits outside these totals; its 30 games are replayed in the 1992 chapter.
          </p>
        </div>
      </section>

      <section className="section">
        <RecordDashboard />
      </section>
    </div>
  );
}
