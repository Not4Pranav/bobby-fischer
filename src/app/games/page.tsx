import Link from 'next/link';
import GameLedger from '@/components/chess/GameLedger';

export const metadata = {
  title: 'Games',
  description:
    'Replay verified Fischer games on a real 3D chessboard, including the Game of the Century and the 1971 Candidates matches.',
};

export default function GamesPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 02 / Games</p>
          <h1 className="page-title wide">The scores come first.</h1>
          <p className="page-lede">
            Each game here is a move record before it is a story. Replay it, step through it, rotate the board, select a
            piece, branch into a variation, or compare it with Stockfish without confusing the engine for the history.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The Game of the Century is correctly listed as Donald Byrne vs Bobby Fischer, 1956. The 1971 entries are
            complete Candidates matches. The 1972 match is in the World Championship chapter.
          </p>
          <p>
            The history is selective, not exhaustive: the corpus combines the sixty games of My 60 Memorable
            Games, Byrne–Fischer 1956, the 1970 Palma Interzonal and the 1971 and 1972 match records. The 1992 rematch
            sits outside the corpus and is labelled unofficial. Opening frequencies elsewhere are drawn from this same
            corpus.
          </p>
          <p className="source-line">
            <Link href="/games/corpus">Browse all 126 verified records</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">The ledger</p>
            <h2 className="section-title">Verified score records.</h2>
          </div>
          <p className="section-copy">
            Click a record to open its board. The board is not a video or a decorative animation; it applies the same
            rules engine used by the laboratory and the Chess960 game.
          </p>
        </div>
        <GameLedger />
      </section>

      <section className="section">
        <div className="split-grid">
          <div>
            <p className="eyebrow">How to read a game here</p>
            <h2 className="section-title small-title">Playback, study and the engine are different things.</h2>
            <p className="section-copy" style={{ marginTop: 16 }}>
              The record starts as a read-only score. Making a legal move from any position creates a variation; it does
              not rewrite history. Return to the mainline before opening Stockfish if you want the engine to evaluate
              the recorded position.
            </p>
          </div>
          <div className="panel">
            <div className="panel-head">
              <h3>Score sources</h3>
              <span>Curated</span>
            </div>
            <p className="small">
              Match scores come from the chess.rodeo library; the 60 games come from the ChessPGN transcription of My
              60 Memorable Games; the 1970 Palma Interzonal comes from OlimpBase; the 1992 rematch from the Mark Weeks
              archive. Every move is checked by chessops when loaded.
            </p>
            <p className="source-line">
              <Link href="/world-championship">The 1972 match</Link>
              <Link href="/games/palma-1970">Palma 1970</Link>
              <Link href="/games/rematch-1992">The 1992 rematch</Link>
              <a href="https://github.com/brianerdelyi/ChessPGN" target="_blank" rel="noreferrer">
                ChessPGN
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
