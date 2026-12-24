'use client';

import { useEffect, useMemo, useState } from 'react';
import { loadMemorableSixty } from '@/features/chess/loadGames';
import type { ReplayGame } from '@/features/chess/types';
import ChessWorkspace from './ChessWorkspace';

export default function CollectionBrowser() {
  const [games, setGames] = useState<ReplayGame[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadMemorableSixty()
      .then((loaded) => {
        if (cancelled) return;
        setGames(loaded);
        setSelectedId(loaded[0]?.id ?? null);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The 60-game PGN could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!games) return [];
    const q = query.trim().toLowerCase();
    if (!q) return games;
    return games.filter((game) =>
      [game.title, game.white, game.black, game.event, game.site, game.date, game.result]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [games, query]);

  const selectedGame = games?.find((game) => game.id === selectedId) ?? null;

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The collection is not shown rather than using an invented game list.
      </div>
    );
  }

  if (!games) {
    return (
      <div className="center-state" role="status">
        Reading the 60-game PGN transcription
      </div>
    );
  }

  return (
    <div>
      <div className="controls-row" style={{ marginTop: 0, marginBottom: 14 }}>
        <label htmlFor="collection-search" className="eyebrow" style={{ margin: 0 }}>
          Search the 60
        </label>
        <input
          id="collection-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Player, event, year or result"
          style={{
            flex: 1,
            minWidth: 220,
            background: 'var(--ink-soft)',
            border: '1px solid var(--line-strong)',
            color: 'var(--ivory)',
            padding: '10px 12px',
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
          }}
        />
        <span className="small" role="status">
          {filtered.length} of {games.length} shown
        </span>
      </div>

      <ul className="collection-list" aria-label="Games from My 60 Memorable Games">
        {filtered.length === 0 ? (
          <li>
            <p className="empty-state">No game in the 60 matches this search.</p>
          </li>
        ) : (
          filtered.map((game) => (
            <li key={game.id}>
              <button
                type="button"
                aria-pressed={game.id === selectedId}
                className={`collection-item${game.id === selectedId ? ' is-active' : ''}`}
                onClick={() => setSelectedId(game.id)}
              >
                <span className="mono">{String(games.indexOf(game) + 1).padStart(2, '0')}</span>
                <span>
                  <span style={{ display: 'block', color: 'var(--ivory)', fontSize: 13 }}>
                    {game.white} vs {game.black}
                  </span>
                  <span style={{ display: 'block', color: 'var(--silver)', fontSize: 11 }}>
                    {game.event}
                    {game.date ? ` · ${game.date}` : ''}
                  </span>
                </span>
                <span className="mono collection-result">{game.result}</span>
              </button>
            </li>
          ))
        )}
      </ul>

      {selectedGame ? (
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="section-head">
            <div>
              <p className="eyebrow">Selected score · {games.indexOf(selectedGame) + 1} / {games.length}</p>
              <h2 className="section-title small-title">
                {selectedGame.white} vs {selectedGame.black}
              </h2>
            </div>
            <p className="section-copy">
              {selectedGame.event}
              {selectedGame.date ? ` · ${selectedGame.date}` : ''}. The moves come from the ChessPGN transcription
              of Fischer’s 1969 collection; the book’s copyrighted commentary is not reproduced.
            </p>
          </div>
          <ChessWorkspace
            key={selectedGame.id}
            game={selectedGame}
            environment="room"
          />
        </section>
      ) : null}
    </div>
  );
}
