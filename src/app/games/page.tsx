import type { Metadata } from 'next';
import Link from 'next/link';
import ArchiveLedger from '@/components/chess/ArchiveLedger';
import { readArchiveManifest, readArchiveStats } from '@/lib/archiveServer';

export const metadata: Metadata = {
  title: 'Games',
  description:
    'The career archive: every verified Fischer game with filters, provenance and a shareable board page, from the PGN Mentor career collection and the curated archive sets.',
};

export default function GamesPage() {
  const stats = readArchiveStats();
  const manifest = readArchiveManifest();

  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 02 / Games</p>
          <h1 className="page-title wide">The scores come first.</h1>
          <p className="page-lede">
            The career archive holds {stats ? stats.totals.all.games : 'hundreds of'} game records. Each one is a move
            record before it is a story: replay it, step through it, rotate the board, select a piece, branch into a
            variation, or compare it with Stockfish without confusing the engine for the history.
          </p>
        </div>
        <div className="page-aside">
          <p>
            {stats
              ? `Official record in the archive: ${stats.totals.official.games} games, ${stats.totals.official.wins} wins, ${stats.totals.official.draws} draws and ${stats.totals.official.losses} losses. The unofficial 1992 rematch adds ${stats.totals.unofficial.games} games (${stats.totals.unofficial.wins}–${stats.totals.unofficial.draws}–${stats.totals.unofficial.losses}) and is labelled throughout.`
              : 'The curated sets — My 60 Memorable Games, Byrne–Fischer 1956, the 1970 Palma Interzonal and the 1971 and 1972 matches — remain available in the curated corpus browser.'}
          </p>
          <p>
            {manifest
              ? `${manifest.multiSource} records are cross-checked move for move against the curated sets; ${manifest.singleSource} rest on the single PGN Mentor source. ${manifest.skipped.total} PGN entries were dropped as invalid, duplicate or incomplete and never patched.`
              : 'Every move is checked by chessops when loaded.'}
          </p>
          <p className="source-line">
            <Link href="/events">All events</Link>
            <Link href="/games/corpus">Curated 126-game corpus</Link>
            <Link href="/record">The record</Link>
          </p>
        </div>
      </section>

      <section className="section" id="ledger">
        <div className="section-head">
          <div>
            <p className="eyebrow">The career ledger</p>
            <h2 className="section-title">Verified score records.</h2>
          </div>
          <p className="section-copy">
            Filter by year, opponent, colour, result or source. Every record opens its own page with a static score,
            provenance, a citation and the shared rules-driven board.
          </p>
        </div>
        <ArchiveLedger />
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
              <h3>Curated chapters</h3>
              <span>Sources</span>
            </div>
            <p className="small">
              The curated sets remain the reference where they overlap with the career archive: 60 games from My 60
              Memorable Games (ChessPGN transcription), Byrne–Fischer 1956 (chess.rodeo), the 1970 Palma Interzonal
              (OlimpBase), the 1971 Candidates matches and the 1972 World Championship (chess.rodeo), and the 1992
              rematch (Mark Weeks archive). The wider career collection comes from PGN Mentor.
            </p>
            <p className="source-line">
              <Link href="/world-championship">The 1972 match</Link>
              <Link href="/games/palma-1970">Palma 1970</Link>
              <Link href="/games/rematch-1992">The 1992 rematch</Link>
              <Link href="/games/collection">My 60 Memorable Games</Link>
              <a href="https://pgnmentor.com/players/Fischer.zip" target="_blank" rel="noreferrer">
                PGN Mentor: Fischer.zip
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
