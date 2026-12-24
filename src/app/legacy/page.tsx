import Link from 'next/link';
import RematchPostscript from '@/components/chess/RematchPostscript';
import RivalryCompare from '@/components/chess/RivalryCompare';

export const metadata = {
  title: 'Legacy',
  description:
    'Compare Fischer’s verified games with Spassky, Petrosian, Taimanov, Larsen and others, and read the controversies with sourced nuance.',
};

export default function LegacyPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 08 / Legacy and rivalries</p>
          <h1 className="page-title wide">The record and the contradictions.</h1>
          <p className="page-lede">
            Fischer’s legacy is not a single message. It includes a body of relentlessly precise chess, a refusal of
            much of the professional world, and public statements that belong in the record rather than being smoothed
            away.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The comparison tool counts only the verified games in this archive; it does not claim all-time head-to-head
            totals.
          </p>
          <p>
            The historical notes below are sourced. They distinguish what the record shows from what this archive
            interprets.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Rivalries / comparison</p>
            <h2 className="section-title">The opponent changes the question.</h2>
          </div>
          <p className="section-copy">
            Compare the actual games, results and openings in the archive. The style notes are sourced descriptions;
            the numerical record is computed from the included corpus.
          </p>
        </div>
        <RivalryCompare />
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Controversies / the record</p>
            <h2 className="section-title small-title">Do not turn a biography into a verdict.</h2>
          </div>
        </div>
        <div className="split-grid">
          <div>
            <p style={{ color: 'var(--ivory-soft)' }}>
              Fischer’s later public life included antisemitic and conspiracy-theory statements. They are part of the
              historical record. They should neither be omitted to protect the chess nor used to turn the chess into a
              simple morality play; this archive does not offer a clinical diagnosis of a public figure.
            </p>
            <p style={{ color: 'var(--ivory-soft)' }}>
              The disputes around the 1975 title defence, the 1992 rematch, his conditions for playing and his public
              statements are historically specific. They are not identical complaints, and the archive does not merge
              them into a single “refusal” narrative.
            </p>
            <p style={{ color: 'var(--ivory-soft)' }}>
              The 1962 Candidates accusation is a controversy in the record: Fischer publicly alleged that the Soviet
              players had agreed draws among themselves. The archive reports the allegation and the context; it does
              not present every game as proven collusion.
            </p>
            <p className="source-line">
              <a href="https://en.wikipedia.org/wiki/Bobby_Fischer" target="_blank" rel="noreferrer">
                Wikipedia: Bobby Fischer
              </a>
              <a href="https://en.wikipedia.org/wiki/World_Chess_Championship_1972" target="_blank" rel="noreferrer">
                Wikipedia: World Chess Championship 1972
              </a>
            </p>
          </div>
          <aside className="aside-stack">
            <div className="panel">
              <div className="panel-head">
                <h3>What this archive will not do</h3>
                <span>Method</span>
              </div>
              <ul className="rules-list">
                <li>Invent Fischer’s private thoughts or turn engine evaluations into his intentions.</li>
                <li>Generate archival photographs or fictional documents.</li>
                <li>Copy copyrighted annotations; original notes are sourced or labelled interpretation.</li>
                <li>Fill a missing game or opening with a fabricated record.</li>
                <li>Pretend that a curated corpus is an all-time database.</li>
              </ul>
            </div>
            <div className="panel">
              <div className="panel-head">
                <h3>What survives</h3>
                <span>Chess</span>
              </div>
              <p className="small">
                The scores survive because they were published and copied. The games can be replayed, checked and
                argued over. The archive is built so that the argument stays attached to the evidence.
              </p>
              <p className="source-line">
                <Link href="/games/collection">My 60 Memorable Games</Link>
                <Link href="/world-championship">Reykjavík 1972</Link>
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section" id="rematch-1992">
        <div className="section-head">
          <div>
            <p className="eyebrow">Postscript</p>
            <h2 className="section-title small-title">The 1992 rematch belongs to the record, not to the title list.</h2>
          </div>
          <p className="section-copy">
            The 1975 title defence and the 1992 rematch are different events. The rematch is labelled unofficial
            and kept outside the 126-game World Championship corpus.
          </p>
        </div>
        <RematchPostscript />
      </section>

      <section className="section" id="sources">
        <div className="section-head">
          <div>
            <p className="eyebrow">Sources and method</p>
            <h2 className="section-title small-title">Every claim has a route back.</h2>
          </div>
          <p className="section-copy">
            A source is not a decoration. It is the difference between a museum and a rumour. The archive records the
            source of its scores, photographs, historical claims and engine output separately.
          </p>
        </div>
        <div className="split-grid">
          <div className="panel" id="method">
            <div className="panel-head">
              <h3>Method</h3>
              <span>Version 1</span>
            </div>
            <ul className="rules-list">
              <li>
                Scores are taken from the chess.rodeo library for the 1956, 1971 and 1972 games, from the ChessPGN
                transcription of My 60 Memorable Games for the sixty-game collection, from the OlimpBase PGN collection
                for the 1970 Palma Interzonal, and from the Mark Weeks archive for the 1992 rematch.
              </li>
              <li>
                Every move is parsed and played through chessops at load. A game is not displayed with a move the legal
                rules engine cannot reproduce.
              </li>
              <li>
                Results and openings are cross-checked against 365Chess where a match record is available. Any
                discrepancy is recorded rather than silently resolved.
              </li>
              <li>
                Game 2 of the 1972 match is represented as a forfeit with no moves. It is counted in the match
                result, not in the opening tree.
              </li>
              <li>
                The 1971 entries are complete Candidates matches, not single “famous games” presented as if a match had
                only one game.
              </li>
              <li>
                Stockfish 16 is a local, browser-side WebAssembly analysis. It is loaded only on request and its output
                is labelled with engine, depth and MultiPV. It is never presented as a historical fact.
              </li>
              <li>
                Archival photographs ship only with a clear licence, credit, date and source. No image has been
                generated by AI. Typeset scores are labelled transcriptions, not facsimiles.
              </li>
              <li>
                The corpus is curated: it is large enough to compare real games, but not an all-time database. Opening
                frequencies are disclosed as frequencies within this corpus.
              </li>
            </ul>
          </div>
          <aside className="aside-stack">
            <div className="panel">
              <div className="panel-head">
                <h3>Record sources</h3>
                <span>Selected</span>
              </div>
              <ul className="rules-list">
                <li><a href="https://chess.rodeo/library/players/fischer" target="_blank" rel="noreferrer">chess.rodeo library: Robert James Fischer</a></li>
                <li><a href="https://www.365chess.com/tournaments/World_Championship_28th_1972" target="_blank" rel="noreferrer">365Chess: World Championship 28th, 1972</a></li>
                <li><a href="https://olimpbase.org/ind-wcc/wc1972-iz.html" target="_blank" rel="noreferrer">OlimpBase: Interzonal, Palma de Mallorca 1970</a></li>
                <li><a href="https://www.mark-weeks.com/aboutcom/pal4/z92irfbs/blz92iix.htm" target="_blank" rel="noreferrer">Mark Weeks: 1992 Fischer–Spassky match</a></li>
                <li><a href="https://github.com/brianerdelyi/ChessPGN" target="_blank" rel="noreferrer">ChessPGN: My 60 Memorable Games transcription</a></li>
                <li><a href="https://en.wikipedia.org/wiki/Bobby_Fischer" target="_blank" rel="noreferrer">Wikipedia: Bobby Fischer</a></li>
                <li><a href="https://en.wikipedia.org/wiki/World_Chess_Championship_1972" target="_blank" rel="noreferrer">Wikipedia: World Chess Championship 1972</a></li>
              </ul>
            </div>
            <div className="panel">
              <div className="panel-head">
                <h3>Archive and rules sources</h3>
                <span>Selected</span>
              </div>
              <ul className="rules-list">
                <li><a href="https://commons.wikimedia.org/wiki/Category:Bobby_Fischer" target="_blank" rel="noreferrer">Wikimedia Commons: Bobby Fischer photographs</a></li>
                <li><a href="https://www.nationaalarchief.nl/" target="_blank" rel="noreferrer">Dutch National Archives / Anefo</a></li>
                <li><a href="https://handbook.fide.com/chapter/GuidelinesII" target="_blank" rel="noreferrer">FIDE: Guidelines II — Chess960 Rules</a></li>
                <li><a href="https://github.com/niklasf/chessops" target="_blank" rel="noreferrer">chessops: rules, PGN and Chess960</a></li>
                <li><a href="https://github.com/official-stockfish/Stockfish" target="_blank" rel="noreferrer">Stockfish: engine source and GPL licence</a></li>
              </ul>
            </div>
            <div className="panel">
              <div className="panel-head">
                <h3>Third-party assets and licences</h3>
                <span>Credits</span>
              </div>
              <ul className="rules-list">
                <li>chessops — MIT licence; rules, PGN parsing and Chess960 castling.</li>
                <li>Stockfish 16 — GPL-3.0-or-later; WebAssembly engine at public/engine/COPYING.txt.</li>
                <li>Staunton piece models — MIT licence, clarkerubber/Staunton-Pieces; see public/models/staunton/.</li>
                <li>
                  2D piece images — Chess.com “Neo” set, credited at public/pieces/chesscom/README.md. Not CC0;
                  replace before commercial redistribution.
                </li>
                <li>Newsreader and IBM Plex — SIL Open Font License; licence texts in src/app/fonts/.</li>
                <li>Archive photographs — licences recorded per plate in public/archive/CREDITS.md.</li>
              </ul>
            </div>
            <div className="panel">
              <div className="panel-head">
                <h3>Book sources</h3>
                <span>Not reproduced</span>
              </div>
              <p className="small">
                Bobby Fischer, My 60 Memorable Games (Simon & Schuster, 1969). Frank Brady, Endgame (2011).
              </p>
              <p className="footnote">
                The archive uses these works for reference and moves. It does not reproduce their copyrighted
                commentary or extended passages.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
