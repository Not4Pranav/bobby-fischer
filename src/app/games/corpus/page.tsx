import { Suspense } from 'react';
import Link from 'next/link';
import CorpusBrowser from '@/components/chess/CorpusBrowser';
import RematchPostscript from '@/components/chess/RematchPostscript';

export const metadata = {
  title: 'The Full Corpus',
  description:
    'Browse all 126 games in the curated corpus: the 60 games from My 60 Memorable Games, Byrne–Fischer 1956, the 1970 Palma Interzonal, the three 1971 Candidates matches and the 21 entries of the 1972 World Championship.',
};

export default function CorpusPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 02 / Games · The full corpus</p>
          <h1 className="page-title wide">Every verified record, in one place.</h1>
          <p className="page-lede">
            126 games, filterable by year, opponent, colour and outcome. Each record opens in the same
            rules-driven board: replay the moves, branch into variations, and ask Stockfish only when
            you want a modern assessment. The wider career archive is in the <Link href="/games">career ledger</Link>.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The corpus is the 60 games from <em>My 60 Memorable Games</em>, Donald Byrne vs Bobby
            Fischer (1956), the 23 games of the 1970 Palma de Mallorca Interzonal, the three 1971
            Candidates matches against Taimanov, Larsen and Petrosian, and the 21 entries of the 1972
            World Championship.
          </p>
          <p>
            It is a curated archive, not an all-time database. Every move is checked through chessops
            when the record loads, and Game 2 of 1972 is shown as a forfeit with no moves.
          </p>
          <p className="source-line">
            <Link href="/games">Games ledger</Link>
            <Link href="/openings">Opening explorer</Link>
            <Link href="/world-championship">World Championship 1972</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <Suspense
          fallback={
            <div className="center-state" role="status">
              Reading the verified corpus index
            </div>
          }
        >
          <CorpusBrowser />
        </Suspense>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Postscript</p>
            <h2 className="section-title small-title">After the title.</h2>
          </div>
          <p className="section-copy">
            The 1992 rematch is part of Fischer’s record but not part of the World Championship. It is
            kept outside the 126-game corpus and labelled unofficial.
          </p>
        </div>
        <RematchPostscript />
      </section>

      <section className="section">
        <div className="panel">
          <div className="panel-head">
            <h3>What the corpus contains</h3>
            <span>Method</span>
          </div>
          <ul className="rules-list">
            <li>
              <strong>60 games</strong> from the ChessPGN transcription of Fischer’s{' '}
              <em>My 60 Memorable Games</em> (1969). The book commentary is not reproduced; only the
              moves and factual citations are used.
            </li>
            <li>
              <strong>Byrne–Fischer, 1956</strong>, the Game of the Century, from the chess.rodeo
              library record.
            </li>
            <li>
              <strong>21 games</strong> from the three 1971 Candidates matches (Taimanov 6, Larsen 6,
              Petrosian 9) and the <strong>21 entries</strong> of the 1972 World Championship.
            </li>
            <li>
              <strong>23 games</strong> from the 1970 Palma de Mallorca Interzonal, including the
              round-23 forfeit against Oscar Panno, from the OlimpBase PGN collection.
            </li>
            <li>
              <strong>1992</strong>, the unofficial rematch, is replayed in its own chapter and is not
              counted in the 126.
            </li>
          </ul>
          <p className="footnote" style={{ marginTop: 14 }}>
            Totals are computed at load from the records that actually parsed; the archive does not
            fill a missing record with a placeholder.
          </p>
        </div>
      </section>
    </div>
  );
}
