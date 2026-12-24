import RecordDashboard from '@/components/chess/RecordDashboard';

export const metadata = {
  title: 'The record',
  description:
    'Fischer’s career record in the archive by year, colour, opponent and opening, computed from the verified games and honestly labelled.',
};

export default function RecordPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 09 / The record</p>
          <h1 className="page-title wide">What the games say.</h1>
          <p className="page-lede">
            A record computed from the verified career archive, not from memory: wins, draws and losses by year, colour
            and opponent, and the first moves Fischer chose as White, all derived from the same scores that power the
            board.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The archive combines the PGN Mentor career collection with the curated sets — My 60 Memorable Games, the
            1956 Game of the Century, the 1970 Palma Interzonal, the 1971 Candidates matches and the 1972 World
            Championship. Each game is replayed through chessops before it is counted.
          </p>
          <p>
            The 1992 rematch is unofficial and sits outside the career totals; its 30 games are replayed in the 1992
            chapter and listed in the <a href="/games?source=unofficial">career ledger</a> as unofficial.
          </p>
        </div>
      </section>

      <section className="section">
        <RecordDashboard />
      </section>
    </div>
  );
}
