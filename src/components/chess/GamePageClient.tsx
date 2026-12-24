'use client';

import { useEffect, useState } from 'react';
import type { MatchId } from '@/data/catalog';
import { ENVIRONMENTS } from '@/data/environments';
import { notesForGame } from '@/data/gameNotes';
import { loadGameOfTheCentury } from '@/features/chess/loadGames';
import { readDeepLink } from '@/features/chess/deepLink';
import type { ReplayGame } from '@/features/chess/types';
import ChessWorkspace from './ChessWorkspace';
import MatchBrowser from './MatchBrowser';

function isMatchId(value: string): value is MatchId {
  return value === '1972' || value === 'taimanov-1971' || value === 'larsen-1971' || value === 'petrosian-1971';
}

export default function GamePageClient({ slug }: { slug: string }) {
  const [game, setGame] = useState<ReplayGame | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [linkPly, setLinkPly] = useState<number | null>(null);

  useEffect(() => {
    if (slug !== 'game-of-the-century') return;
    setLinkPly(readDeepLink().ply);
    let cancelled = false;
    loadGameOfTheCentury()
      .then((loaded) => {
        if (!cancelled) setGame(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The 1956 score could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (isMatchId(slug) && slug !== '1972') {
    return <MatchBrowser matchId={slug} />;
  }

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The board is not shown rather than falling back to an invented score.
      </div>
    );
  }

  if (!game) {
    return (
      <div className="center-state" role="status">
        Loading the verified Game of the Century
      </div>
    );
  }

  return (
    <ChessWorkspace
      game={game}
      notes={notesForGame('byrne-1956')}
      environment={ENVIRONMENTS.archive.id}
      hotspots={ENVIRONMENTS.archive.hotspots}
      linkPly={linkPly}
      linkTarget={{ path: '/games/game-of-the-century' }}
      cta={
        <div className="panel">
          <div className="panel-head">
            <h3>Why this game</h3>
            <span>1956</span>
          </div>
          <p className="small">
            Fischer was thirteen when he met Donald Byrne at the Marshall Chess Club. The score in this archive is the
            complete game; the move 17...Be6 is marked in the record and explained in the annotation panel.
          </p>
          <p className="source-line">
            <a href={game.sourceUrl ?? 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956'} target="_blank" rel="noreferrer">
              chess.rodeo record
            </a>
          </p>
        </div>
      }
    />
  );
}
