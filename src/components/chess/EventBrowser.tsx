'use client';

import { useEffect, useMemo, useState } from 'react';
import { ENVIRONMENTS } from '@/data/environments';
import { archiveGameToReplay, formatArchiveDate, resultForArchive } from '@/features/archive/replay';
import { loadArchiveEvent } from '@/features/archive/loadArchive';
import type { ArchiveEventFile, ArchiveEventGame } from '@/features/archive/types';
import { readDeepLink } from '@/features/chess/deepLink';
import ChessWorkspace from './ChessWorkspace';

export default function EventBrowser({ eventId }: { eventId: string }) {
  const [file, setFile] = useState<ArchiveEventFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [linkPly, setLinkPly] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const link = readDeepLink();
    setLinkPly(link.ply);
    loadArchiveEvent(eventId)
      .then((loaded) => {
        if (cancelled) return;
        setFile(loaded);
        const fromLink = link.game ? loaded.games.find((game) => game.id === link.game || game.slug === link.game) : undefined;
        setSelectedId(fromLink?.id ?? loaded.games[0]?.id ?? null);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The event file could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  const selected: ArchiveEventGame | null = useMemo(() => {
    if (!file) return null;
    return file.games.find((game) => game.id === selectedId) ?? file.games[0] ?? null;
  }, [file, selectedId]);

  const replay = useMemo(() => (selected ? archiveGameToReplay(selected, selected.moves) : null), [selected]);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The board is not shown rather than loading a guessed score.
      </div>
    );
  }

  if (!file || !selected || !replay) {
    return (
      <div className="center-state" role="status">
        Loading the event games
      </div>
    );
  }

  const index = file.games.findIndex((game) => game.id === selected.id);
  const previous = index > 0 ? file.games[index - 1] : null;
  const next = index < file.games.length - 1 ? file.games[index + 1] : null;

  return (
    <div className="event-browser">
      <div className="event-browser-controls">
        <label className="archive-filter">
          <span>Game</span>
          <select value={selected.id} onChange={(event) => setSelectedId(event.target.value)}>
            {file.games.map((game) => (
              <option key={game.id} value={game.id}>
                {game.round ? `Round ${game.round} — ` : ''}
                {game.white} vs {game.black} · {resultForArchive(game.result)}
              </option>
            ))}
          </select>
        </label>
        <div className="study-actions">
          <button
            type="button"
            className="control-button"
            disabled={!previous}
            onClick={() => previous && setSelectedId(previous.id)}
          >
            ← Previous game
          </button>
          <button
            type="button"
            className="control-button"
            disabled={!next}
            onClick={() => next && setSelectedId(next.id)}
          >
            Next game →
          </button>
        </div>
      </div>
      <p className="small" style={{ margin: '10px 0 18px' }}>
        {formatArchiveDate(selected.date)}
        {selected.eco ? ` · ${selected.eco}` : ''}
        {selected.opening ? ` · ${selected.opening}` : ''}
        {selected.unofficial ? ' · Unofficial game' : ''}
      </p>
      <ChessWorkspace
        key={selected.id}
        game={replay}
        environment={ENVIRONMENTS.void.id}
        linkPly={linkPly}
        linkTarget={{ path: `/events/${eventId}` }}
      />
    </div>
  );
}
