'use client';

import { useEffect, useState } from 'react';
import { notesForGame } from '@/data/gameNotes';
import { ENVIRONMENTS } from '@/data/environments';
import { loadArchiveGameById } from '@/features/archive/loadArchive';
import { readDeepLink } from '@/features/chess/deepLink';
import type { ReplayGame } from '@/features/chess/types';
import ChessWorkspace from './ChessWorkspace';

export interface ArchiveGameBoardProps {
  gameId: string;
  slug: string;
  curatedKey?: string | null;
}

export default function ArchiveGameBoard({ gameId, slug, curatedKey }: ArchiveGameBoardProps) {
  const [replay, setReplay] = useState<ReplayGame | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [linkPly, setLinkPly] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLinkPly(readDeepLink().ply);
    loadArchiveGameById(gameId)
      .then((loaded) => {
        if (cancelled) return;
        if (!loaded) {
          setError('This game could not be found in the archive data.');
          return;
        }
        setReplay(loaded.replay);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The game record could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, [gameId]);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The board is not shown rather than falling back to an invented score.
      </div>
    );
  }

  if (!replay) {
    return (
      <div className="center-state" role="status">
        Loading the game record into the board
      </div>
    );
  }

  const notesKey = curatedKey
    ? (() => {
        const match = curatedKey.match(/^(taimanov|larsen|petrosian)-1971:(\d+)$/);
        return match ? `1971:${match[1]}:${match[2]}` : curatedKey;
      })()
    : null;

  return (
    <ChessWorkspace
      game={replay}
      notes={notesKey ? notesForGame(notesKey) : undefined}
      environment={ENVIRONMENTS.void.id}
      linkPly={linkPly}
      linkTarget={{ path: `/games/g/${slug}` }}
      cta={
        <div className="panel">
          <div className="panel-head">
            <h3>About this record</h3>
            <span>{replay.forfeit ? 'Forfeit' : 'Verified score'}</span>
          </div>
          <p className="small">
            {replay.forfeit
              ? 'The point was awarded without play; the record has no moves and the board stays at the starting position.'
              : 'The moves are replayed through the same chessops rules engine as the rest of the archive. Making a move creates a local variation; reset returns to the recorded score.'}
          </p>
          <p className="source-line">
            {replay.sourceUrl ? (
              <a href={replay.sourceUrl} target="_blank" rel="noreferrer">
                {replay.sourceName}
              </a>
            ) : null}
          </p>
        </div>
      }
    />
  );
}
