import Link from 'next/link';
import MatchBrowser from '@/components/chess/MatchBrowser';
import ScoreProgress from '@/components/chess/ScoreProgress';
import DocumentaryScroller from '@/components/site/DocumentaryScroller';
import PrintButton from '@/components/site/PrintButton';
import { MATCH_1972_SUMMARY } from '@/data/worldChampionship';
import { build1972Film } from '@/lib/films';

export const metadata = {
  title: 'World Championship 1972',
  description:
    'The complete Reykjavík match record: 21 sourced game narratives, the Game 2 forfeit, the running score and an interactive 3D game timeline.',
  alternates: {
    canonical: '/world-championship/',
    languages: {
      en: '/world-championship/',
      es: '/es/world-championship/',
    },
  },
};

const CHAPTERS = [
  {
    kicker: 'Chapter 1 · Game 1',
    title: 'A bishop left on h2.',
    body:
      'Spassky won the opening game with White. Fischer arrived about nine minutes late, and the game reached an endgame that looked drawn until 29...Bxh2. Spassky answered 30.g3 and the bishop was trapped; Fischer resigned on move 56. About 2,300 spectators watched the first game.',
    source: 'Source: chess.rodeo score; Wikipedia match record.',
  },
  {
    kicker: 'Chapter 2 · Game 2',
    title: 'The game that was never played.',
    body:
      'Fischer did not appear for Game 2 after the dispute over the film and television cameras. Chief arbiter Lothar Schmid started Fischer’s clock and, after an hour, declared the game forfeited to Spassky under the match rules. The record shows 0–1 with no moves.',
    source: 'Source: chess.rodeo score; Wikipedia match record.',
  },
  {
    kicker: 'Chapter 3 · Games 3–5',
    title: 'Two points behind, then level.',
    body:
      'Fischer won Game 3 as Black in a backstage room, his first win against Spassky, and followed it with a win in Game 5. The score was 2½–2½. Both games were Nimzo-Indian or Benoni positions; the narratives below mark which move turned each one and which judgments are annotation.',
    source: 'Source: chess.rodeo scores; Wikipedia match record.',
  },
  {
    kicker: 'Chapter 4 · Game 6',
    title: 'The Queen’s Gambit surprise.',
    body:
      'Fischer played 1.c4, only the third time he had done so in a serious game, and transposed into the Queen’s Gambit Declined. His 20.e4 was the key move, and Spassky resigned after 41.Qf4. Fischer led for the first time, 3½–2½; Spassky joined the audience in applauding.',
    source: 'Source: chess.rodeo score; Wikipedia match record.',
  },
  {
    kicker: 'Chapter 5 · Game 13',
    title: 'The longest game.',
    body:
      'The game was adjourned at move 42 and Fischer analysed through the night. Spassky missed a drawing line on move 69, and Fischer won the pawns-versus-rook ending on move 74. Botvinnik and Bronstein later called it one of the finest games of the match; their opinions are commentary.',
    source: 'Source: chess.rodeo score; Wikipedia match record.',
  },
  {
    kicker: 'Chapter 6 · Game 21 and after',
    title: 'The sealed move and the title.',
    body:
      'Spassky sealed 41.Bd7 after the adjournment, and on 1 September the arbiter announced his resignation without resumption. Fischer won 12½–8½ and became the eleventh undisputed World Chess Champion. He did not defend the title in 1975; the 1992 rematch is treated separately as an unofficial match.',
    source: 'Source: chess.rodeo score; Wikipedia match record.',
  },
];

export default function WorldChampionshipPage() {
  const summary = MATCH_1972_SUMMARY;
  const film = build1972Film(CHAPTERS);
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 03 / World Championship · Reykjavík 1972</p>
          <h1 className="page-title wide">The match that made the world watch.</h1>
          <p className="page-lede">
            Bobby Fischer challenged Boris Spassky at Laugardalshöll in Reykjavík. The match ended on 1
            September 1972 with Fischer ahead 12½–8½: seven wins, three losses and eleven draws,
            including the Game 2 forfeit.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The chess is here in full: twenty-one entries, each with its own board. Game 2 has no moves
            because it was awarded to Spassky as a forfeit; the archive says so rather than inventing a
            score.
          </p>
          <p>
            Contemporary coverage treated the match as a Cold War contest. That framing is part of the
            history, but it is not a substitute for reading the games.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="exhibit-grid">
          <figure className="exhibit-image" style={{ margin: 0 }}>
            <img
              src="/archive/bobby-fischer-1972-cropped.jpg"
              alt="Bobby Fischer photographed in Amsterdam on 31 January 1972."
            />
            <figcaption className="exhibit-caption">
              Bobby Fischer in Amsterdam on 31 January 1972, before the Reykjavík match. Cropped from
              the full photograph by Bert Verhoeff for Anefo / Dutch National Archives. CC0.
            </figcaption>
          </figure>
          <div className="exhibit-copy">
            <p className="eyebrow">Before Reykjavík</p>
            <h2 className="section-title small-title">The challenger arrived with a record.</h2>
            <p>
              Fischer earned the match by winning the Palma de Mallorca Interzonal in 1970 and then
              defeating Mark Taimanov, Bent Larsen and Tigran Petrosian in the 1971 Candidates matches.
              The scores of all three matches are in this archive.
            </p>
            <p>
              Spassky was the defending World Champion. Their final was not the first time they had met,
              but it was the first time the world title was at stake; their unofficial 1992 rematch is
              treated separately.
            </p>
            <p className="source-line">
              <Link href="/games/petrosian-1971">1971 Candidates final</Link>
              <a href="https://en.wikipedia.org/wiki/World_Chess_Championship_1972" target="_blank" rel="noreferrer">
                Wikipedia: World Chess Championship 1972
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="section" id="documentary">
        <div className="section-head">
          <div>
            <p className="eyebrow">The match in six chapters</p>
            <h2 className="section-title">What the record shows.</h2>
          </div>
          <p className="section-copy">
            Each chapter is drawn from the verified scores and the sourced match history. Every entry
            in the timeline below is labelled <strong>Documented</strong> or{' '}
            <strong>Interpretation</strong>: the first is what the score and record show, the second is
            argument or annotation.
          </p>
        </div>
        <DocumentaryScroller
          steps={film}
          label="The 1972 film"
          intro="Scroll or use the arrow keys to move through six chapters. The stage follows the chapter in focus and shows a position from the verified score for each one — Game 2, the forfeit, has no board."
        />
            <p className="source-line">
              <Link href="/ask">Ask the archive about the match</Link>
              <Link href="/documents#unscr-757">Documents: UN Security Council Resolution 757 (1992)</Link>
              <Link href="/es/world-championship">Leer esta película en español</Link>
            </p>
      </section>

      <section className="section" id="context">
        <div className="split-grid">
          <div>
            <p className="eyebrow">History and the Cold War frame</p>
            <h2 className="section-title small-title">The match was more than a proxy.</h2>
            <p style={{ color: 'var(--ivory-soft)' }}>
              The 1972 match was widely presented as a contest between the United States and the Soviet
              Union. That framing shaped the press coverage and the political attention around the event.
              It did not determine the moves, and the archive does not reduce the chess to a Cold War
              allegory.
            </p>
            <p style={{ color: 'var(--silver)', fontSize: 13 }}>
              The historical record supports a narrower statement: the match attracted extraordinary
              public attention in a Cold War context, and its result became part of that political
              culture. The game scores remain the primary evidence.
            </p>
            <p className="source-line">
              <a href="https://en.wikipedia.org/wiki/World_Chess_Championship_1972" target="_blank" rel="noreferrer">
                Wikipedia: World Chess Championship 1972
              </a>
              <Link href="/archives">Archives: authentic photographs</Link>
            </p>
          </div>
          <aside className="aside-stack">
            <div className="panel">
              <div className="panel-head">
                <h3>The final result</h3>
                <span>
                  {summary.fischerPoints === 12.5 ? '12½–8½' : `${summary.fischerPoints}–${summary.spasskyPoints}`}
                </span>
              </div>
              <p className="small">
                Fischer won {summary.fischerWins} games; Spassky won {summary.spasskyWins}, including the
                Game 2 forfeit; {summary.draws} were drawn. Fischer became the eleventh undisputed World
                Chess Champion.
              </p>
              <p className="small">
                The 1992 rematch, played while UN sanctions were in force, is labelled unofficial. It is
                not folded into the 1972 record.
              </p>
              <p className="source-line">
                <Link href="/legacy">Rivalries and the wider record</Link>
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section" id="score-progress">
        <ScoreProgress />
      </section>

      <section className="section" id="match-timeline">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive match timeline</p>
            <h2 className="section-title">Game by game, on the board.</h2>
          </div>
          <p className="section-copy">
            Select any of the 21 entries in the chronology or the strip. Game 2 is the forfeit; the
            other twenty carry their complete move records. Every game has the same controls: rotate,
            zoom, select, drag, step, branch, and request Stockfish.
          </p>
        </div>
        <MatchBrowser matchId="1972" />
      </section>

      <section className="section">
        <div className="panel">
          <div className="panel-head">
            <h3>Sources for the 1972 chapter</h3>
            <span>Method</span>
          </div>
          <ul className="rules-list">
            <li>
              <a href="https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972" target="_blank" rel="noreferrer">
                chess.rodeo library: Fischer vs Spassky, 1972
              </a>{' '}
              — game scores and results.
            </li>
            <li>
              <a href="https://www.365chess.com/tournaments/World_Championship_28th_1972" target="_blank" rel="noreferrer">
                365Chess: World Championship 28th, 1972
              </a>{' '}
              — round dates, openings and result cross-check.
            </li>
            <li>
              <a href="https://en.wikipedia.org/wiki/World_Chess_Championship_1972" target="_blank" rel="noreferrer">
                Wikipedia: World Chess Championship 1972
              </a>{' '}
              — historical context, game summaries and the published annotations cited in the entries.
            </li>
          </ul>
          <p className="footnote" style={{ marginTop: 14 }}>
            No archival photograph or newspaper page has been invented. The photograph above is a CC0
            image from the Dutch National Archives and is labelled as an Amsterdam portrait before the
            match. Annotators’ opinions are marked as interpretation; the score and the result are the
            record.
          </p>
          <div className="workbench-actions">
            <PrintButton label="Print or save the 1972 chapter" />
          </div>
        </div>
      </section>
    </div>
  );
}
