'use client';

import { useEffect, useState } from 'react';
import { ENVIRONMENTS } from '@/data/environments';
import { loadPalma1970 } from '@/features/chess/loadGames';
import type { ReplayGame } from '@/features/chess/types';
import ChessWorkspace from './ChessWorkspace';

export default function PalmaBrowser() {
  const [games, setGames] = useState<ReplayGame[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadPalma1970()
      .then((loaded) => {
        if (cancelled) return;
        setGames(loaded);
        setSelectedId(loaded[0]?.id ?? null);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The 1970 Interzonal records could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The games are not shown rather than using an invented score.
      </div>
    );
  }

  if (!games) {
    return (
      <div className="center-state" role="status">
        Loading the 23 Palma 1970 records
      </div>
    );
  }

  const selected = games.find((game) => game.id === selectedId) ?? null;

  return (
    <div>
      <ul className="collection-list" aria-label="Fischer’s games at the 1970 Palma de Mallorca Interzonal">
        {games.map((game, index) => (
          <li key={game.id}>
            <button
              type="button"
              aria-pressed={game.id === selectedId}
              className={`collection-item${game.id === selectedId ? ' is-active' : ''}`}
              onClick={() => setSelectedId(game.id)}
            >
              <span className="mono">{String(index + 1).padStart(2, '0')}</span>
              <span>
                <span style={{ display: 'block', color: 'var(--ivory)', fontSize: 13 }}>
                  {game.white} vs {game.black}
                </span>
                <span style={{ display: 'block', color: 'var(--silver)', fontSize: 11 }}>
                  Round {game.round} · {game.date}
                </span>
              </span>
              <span className="mono collection-result">{game.forfeit ? 'Forfeit' : game.result}</span>
            </button>
          </li>
        ))}
      </ul>

      {selected ? (
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="section-head">
            <div>
              <p className="eyebrow">Palma 1970 · Round {selected.round}</p>
              <h2 className="section-title small-title">
                {selected.white} vs {selected.black}
              </h2>
            </div>
            <p className="section-copy">{selected.context}</p>
          </div>
          <ChessWorkspace key={selected.id} game={selected} environment={ENVIRONMENTS.hall.id} />
        </section>
      ) : null}
    </div>
  );
}
