import CollectionBrowser from '@/components/chess/CollectionBrowser';

export const metadata = {
  title: 'My 60 Memorable Games',
  description:
    'Replay the chess-only game scores from Bobby Fischer’s My 60 Memorable Games in a curated browser.',
};

export default function CollectionPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">The 60 / Chess-only transcription</p>
          <h1 className="page-title wide">Sixty scores. One evidence base.</h1>
          <p className="page-lede">
            The games from Bobby Fischer’s My 60 Memorable Games, read from the ChessPGN transcription. The moves are
            here; the book’s copyrighted commentary is not reproduced.
          </p>
        </div>
        <div className="page-aside">
          <p>
            This is a chess-only companion to the book. Use the search to find an opponent, event or year, select a
            score, and replay it on the same board used throughout the archive.
          </p>
          <p>
            It is a curated corpus, not a claim to have reconstructed the book’s complete apparatus or its commentary.
          </p>
        </div>
      </section>

      <section className="section">
        <CollectionBrowser />
      </section>

      <p className="source-line">
        <span>
          Fischer, My 60 Memorable Games (Simon & Schuster, 1969), as transcribed by ChessPGN.
        </span>
        <a href="https://github.com/brianerdelyi/ChessPGN" target="_blank" rel="noreferrer">
          ChessPGN
        </a>
      </p>
    </div>
  );
}
