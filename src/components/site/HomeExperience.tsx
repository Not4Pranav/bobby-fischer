'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import IntroExperience from '@/components/site/IntroExperience';
import ChessWorkspace from '@/components/chess/ChessWorkspace';
import { TOUR_STOPS, startTour } from '@/data/tour';
import { findPlyBySan } from '@/features/chess/rules';
import { loadGameOfTheCentury } from '@/features/chess/loadGames';
import { STORAGE_KEYS, readSession, writeSession } from '@/features/chess/storage';
import { usePrefersReducedMotion } from '@/features/chess/usePrefersReducedMotion';
import type { ReplayGame } from '@/features/chess/types';

const CHAPTERS = [
  {
    href: '/biography',
    label: 'Biography',
    title: 'Life in moves',
    description: 'A sourced timeline from Chicago and Brooklyn to Reykjavík, with a dedicated exhibit for each milestone.',
  },
  {
    href: '/games',
    label: 'Games',
    title: 'The career archive',
    description: 'Every verified Fischer game in the career collection and the curated sets, filterable by year, opponent, result and source.',
  },
  {
    href: '/events',
    label: 'Events',
    title: 'Every event, in order',
    description: 'Tournaments and matches grouped by decade, each with its games, score and checked crosstable where one exists.',
  },
  {
    href: '/world-championship',
    label: 'World Championship',
    title: 'Reykjavik, 1972',
    description: 'Twenty-one match entries, including the forfeit in Game 2, with the Cold War context kept in proportion.',
  },
  {
    href: '/laboratory',
    label: 'Chess Laboratory',
    title: 'Inside the move',
    description: 'Documented positions for testing the recorded choices against your own and against Stockfish’s alternatives.',
  },
  {
    href: '/masterclass',
    label: 'Masterclass',
    title: 'Four courses, one record',
    description: 'Sourced lessons drawn from the laboratory and the archive, with progress and spaced review kept on your device.',
  },
  {
    href: '/train',
    label: 'Guess the Move',
    title: 'Find the move that was played',
    description: 'A random position from every official game, a Stockfish review, a daily position and a review queue for misses.',
  },
  {
    href: '/ask',
    label: 'Ask the archive',
    title: 'A question, answered from the record',
    description: 'Answers grounded only in archive passages, each tied to numbered citations you can open.',
  },
  {
    href: '/documents',
    label: 'Documents',
    title: 'The documents behind the record',
    description: 'Verified transcriptions and sourced record notes: Resolution 757, the 1975 title, the 1992 sanctions note and the 1956 score.',
  },
  {
    href: '/openings',
    label: 'Openings',
    title: 'The repertoire in the record',
    description: 'Move frequencies computed from the included games: Ruy Lopez, Sicilian, King’s Indian and Nimzo-Indian.',
  },
  {
    href: '/chess960',
    label: 'Chess960',
    title: 'Fischer Random Chess',
    description: 'All 960 Scharnagl positions, correct Chess960 castling and a local two-player game.',
  },
  {
    href: '/archives',
    label: 'Archives',
    title: 'Photographs and record',
    description: 'Authentic photographs with creator, date, licence and source; no archival image has been generated.',
  },
  {
    href: '/legacy',
    label: 'Legacy',
    title: 'The record and the contradictions',
    description: 'Comparisons with Spassky, Petrosian, Taimanov and Larsen, plus a sourced reading of the controversies.',
  },
  {
    href: '/record',
    label: 'Record',
    title: 'The record, year by year',
    description: 'Wins, draws, losses, opponents and opening choices computed from the official games in the career archive.',
  },
  {
    href: '/atlas',
    label: 'Atlas',
    title: 'Where the record happened',
    description: 'A schematic map of venues, the FIDE rating record of 1967–1975 and a timeline into exhibits and documents.',
  },
  {
    href: '/exhibition',
    label: 'Exhibition',
    title: 'The archive as a room',
    description: 'One interpretive room with six credited plates and the 3D board set to the final position of Game 6, 1972.',
  },
];

export default function HomeExperience() {
  const router = useRouter();
  const [phase, setPhase] = useState<'checking' | 'intro' | 'home'>('checking');
  const [posterGame, setPosterGame] = useState<ReplayGame | null>(null);
  const [posterError, setPosterError] = useState<string | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const replay = params.get('intro') === '1';
    const seen = readSession(STORAGE_KEYS.introSeen) === '1';
    setPhase(replay || !seen ? 'intro' : 'home');
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadGameOfTheCentury()
      .then((game) => {
        if (!cancelled) setPosterGame(game);
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setPosterError(reason instanceof Error ? reason.message : 'The featured score could not be loaded.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const enterHome = () => {
    writeSession(STORAGE_KEYS.introSeen, '1');
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    setPhase('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (phase === 'checking') {
    return (
      <div className="intro-root" aria-live="polite">
        <div className="intro-loading">Preparing the archive</div>
      </div>
    );
  }

  if (phase === 'intro') {
    return <IntroExperience onEnter={enterHome} />;
  }

  const targetIndex = posterGame ? findPlyBySan(posterGame.moves, 'Be6') : -1;

  return (
    <motion.div
      className="page-shell home-page"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <section className="page-hero">
        <div>
          <p className="page-kicker">Robert James Fischer · Chicago 1943 — Reykjavík 2008</p>
          <h1 className="page-title wide">The mind behind the 64 squares.</h1>
          <p className="page-lede">
            A chess archive built around the record: verified scores, a functional 3D board, the 1972 World
            Championship, and the historical arguments that surround Fischer’s career.
          </p>
        </div>
        <div className="page-aside">
          <p>
            Nothing here is generated as a historical document. The moves come from PGN records; annotations carry
            their sources; Stockfish output sits in its own labelled panel.
          </p>
          <p>
            The archive combines the PGN Mentor career collection with the curated sets. Where the record is disputed or
            incomplete, the page says so; nothing is filled in from guesswork.
          </p>
          <p>
            <button
              type="button"
              className="control-button is-primary"
              onClick={() => {
                startTour();
                router.push(TOUR_STOPS[0].href);
              }}
            >
              Take the guided tour →
            </button>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="home-stage">
          <div>
            <p className="eyebrow">The opening position</p>
            <h2 className="section-title" style={{ marginBottom: 18 }}>
              The move the game is remembered for.
            </h2>
            <p className="section-copy" style={{ marginBottom: 22 }}>
              The Game of the Century: Donald Byrne and thirteen-year-old Bobby Fischer, Marshall Chess Club, 17
              October 1956. The board below opens before 17...Be6. Drag a piece, step through the score, or open the
              complete game.
            </p>
            <div className="home-side" style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }}>
              <p className="eyebrow">From the record</p>
              <p>
                17...Be6 leaves Fischer’s queen on b6 to be taken. After 18.Bxb6 Bxc4+ the attack continues with
                checks and ends in mate on move 41. That reading is historical interpretation; the moves themselves
                are in the verified score.
              </p>
              <div className="challenge-actions">
                <Link className="control-button is-primary" href="/games/game-of-the-century">
                  Open the complete game
                </Link>
                <Link className="control-button" href="/games/collection">
                  The 60-game collection
                </Link>
              </div>
            </div>
          </div>
          <div className="home-stage-box">
            {posterGame ? (
              <ChessWorkspace
                game={posterGame}
                startPly={targetIndex >= 0 ? targetIndex : 0}
                compact
                environment="void"
              />
            ) : posterError ? (
              <div className="error-state" role="alert">
                {posterError} The board is not shown rather than using an invented score.
              </div>
            ) : (
              <div className="center-state" role="status">
                Loading the Game of the Century
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Contents / {CHAPTERS.length} chapters</p>
            <h2 className="section-title">Enter the archive through a specific door.</h2>
          </div>
          <p className="section-copy">
            Each chapter uses the same record and the same board, but asks a different question: who was Fischer, how
            did he play, and what can we actually verify?
          </p>
        </div>
        <ol className="chapter-list">
          <li>
            <Link className="chapter-row" href="/">
              <span className="chapter-num">00</span>
              <span className="chapter-title">Home</span>
              <span className="chapter-desc">The opening, the chapter index and the featured position.</span>
              <span className="chapter-arrow" aria-hidden="true">→</span>
            </Link>
          </li>
          {CHAPTERS.map((chapter, index) => (
            <li key={chapter.href}>
              <Link className="chapter-row" href={chapter.href}>
                <span className="chapter-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="chapter-title">{chapter.title}</span>
                <span className="chapter-desc">{chapter.description}</span>
                <span className="chapter-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="source-line">
          <span>Primary score sources: chess.rodeo library; ChessPGN transcription of My 60 Memorable Games.</span>
          <Link href="/legacy#sources">Sources and method</Link>
        </p>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">A note on certainty</p>
            <h2 className="section-title small-title">The record is not the same thing as the legend.</h2>
          </div>
        </div>
        <div className="panel">
          <p style={{ color: 'var(--ivory-soft)' }}>
            Fischer’s games can be replayed move by move because their scores survive. His private thoughts do not
            survive in the same way. This archive therefore separates three kinds of statement: the documented
            record, historical interpretation, and engine analysis. The distinction is not decoration; it is the
            reason the archive can be trusted on the details.
          </p>
          <p className="small">
            The timeline corrects the vague “gained attention in 1949” to learning the game; the Game of the Century is
            correctly attributed to Donald Byrne and Fischer, not the reverse; the 1971 entries are complete matches;
            the 1972 match includes the Game 2 forfeit; and the 1992 match is labelled unofficial.
          </p>
        </div>
      </section>
    </motion.div>
  );
}
