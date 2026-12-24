'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { OPENING_FAMILIES, openingFamilyById } from '@/data/openings';
import { loadArchiveOpeningGames } from '@/features/archive/loadArchive';
import {
  buildOpeningTree,
  corpusOpeningNote,
  fenForSanPath,
  findOpeningNode,
  type OpeningNode,
} from '@/features/chess/openingsTree';
import type { ReplayGame } from '@/features/chess/types';
import EngineDock from './EngineDock';

export default function OpeningExplorer() {
  const [games, setGames] = useState<ReplayGame[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [familyId, setFamilyId] = useState('ruy-lopez');
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    loadArchiveOpeningGames()
      .then((entries) => {
        if (cancelled) return;
        const mapped: ReplayGame[] = entries.map((entry) => ({
          id: entry.slug,
          title: entry.title,
          white: entry.white,
          black: entry.black,
          result: entry.result,
          resultText: '',
          event: '',
          site: '',
          date: '',
          eco: '',
          opening: '',
          initialFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          moves: entry.moves.map((san) => ({
            san,
            uci: '',
            from: null,
            to: null,
            displayTo: null,
            capture: false,
            lastMove: null,
          })),
          pgn: '',
          sourceName: '',
          sourceUrl: entry.sourceUrl,
        }));
        if (mapped.length > 0) setGames(mapped);
        else setError('The opening index is empty.');
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'The archive index could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const trees = useMemo(() => {
    if (!games) return null;
    const result: Record<string, OpeningNode> = {};
    for (const family of OPENING_FAMILIES) {
      result[family.id] = buildOpeningTree(games, family.path, family.fischerColor);
    }
    return result;
  }, [games]);

  const family = openingFamilyById(familyId) ?? OPENING_FAMILIES[0];
  const tree = trees?.[family.id] ?? null;
  const node = tree ? (findOpeningNode(tree, selectedKeys) ?? tree) : null;
  const fen = useMemo(() => (node ? fenForSanPath(node.path) : null), [node]);

  useEffect(() => {
    setSelectedKeys([]);
  }, [familyId]);

  const chooseMove = (child: OpeningNode) => {
    setSelectedKeys((keys) => [...keys, child.key]);
  };

  const goUp = () => setSelectedKeys((keys) => keys.slice(0, -1));
  const resetLine = () => setSelectedKeys([]);

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The opening index is not yet loaded, so no frequency is shown rather than inventing a tree.
      </div>
    );
  }

  if (!games || !trees || !tree || !node) {
    return (
      <div className="center-state" role="status">
        Building the opening tree from the career archive
      </div>
    );
  }

  const children = node.children;
  const total = Math.max(1, node.count);
  const corpusNote = corpusOpeningNote(games, games.some((game) => game.forfeit));

  return (
    <div>
      <div className="opening-families" role="tablist" aria-label="Opening families">
        {OPENING_FAMILIES.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={familyId === entry.id}
            className={`filter-button${familyId === entry.id ? ' is-active' : ''}`}
            onClick={() => setFamilyId(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="opening-layout">
        <div>
          <p className="eyebrow">Line in the career archive</p>
          <div className="opening-path" aria-live="polite">
            {node.path.length === 0 ? (
              <span>Root position</span>
            ) : (
              node.path.map((san, index) => (
                <span key={`${san}-${index}`}>
                  {san}
                  {index < node.path.length - 1 ? ' · ' : ''}
                </span>
              ))
            )}
          </div>
          <div className="controls-row" style={{ marginTop: 10 }}>
            <button type="button" className="control-button" onClick={goUp} disabled={selectedKeys.length === 0}>
              Back
            </button>
            <button type="button" className="control-button" onClick={resetLine} disabled={selectedKeys.length === 0}>
              Reset line
            </button>
          </div>

          <div className="panel-head" style={{ marginTop: 24 }}>
            <h3>Next moves</h3>
            <span>{node.count} {node.count === 1 ? 'game' : 'games'} reach this line</span>
          </div>
          {children.length === 0 ? (
            <p className="empty-state">No further moves in the archive corpus at this node.</p>
          ) : (
            <ul className="opening-moves">
              {children.map((child) => {
                const percent = (child.count / total) * 100;
                return (
                  <li key={child.id}>
                    <button type="button" className="opening-move" onClick={() => chooseMove(child)}>
                      <span className="san">{child.san}</span>
                      <span>
                        <span className="freq-bar" aria-hidden="true">
                          <span style={{ width: `${percent}%` }} />
                        </span>
                        <span className="small" style={{ display: 'block', marginTop: 6 }}>
                          {percent.toFixed(0)}% of the games in this line
                        </span>
                      </span>
                      <span className="count">
                        {child.count} {child.count === 1 ? 'game' : 'games'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <aside className="opening-side">
          <div className="panel">
            <div className="panel-head">
              <h3>{family.label}</h3>
              <span>
                {family.fischerColor === 'both'
                  ? 'Both colours'
                  : family.fischerColor === 'white'
                    ? 'Fischer as White'
                    : 'Fischer as Black'}
              </span>
            </div>
            <p className="small">{family.description}</p>
            <p className="small">{family.note}</p>
            <p className="source-line">
              <a href={family.source.url} target="_blank" rel="noreferrer">
                {family.source.label}
              </a>
            </p>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h3>What the numbers mean</h3>
              <span>Not all-time totals</span>
            </div>
            <p className="small">{corpusNote}</p>
            <p className="small">
              At this node: {node.count} {node.count === 1 ? 'game' : 'games'} · Fischer{' '}
              <span className="mono">{node.fischerWins}</span> wins, <span className="mono">{node.draws}</span>{' '}
              draws, <span className="mono">{node.fischerLosses}</span> losses.
            </p>
            <p className="small">
              Frequencies are recomputed from the PGNs in this archive. They are a window into the included games, not
              a claim about every game Fischer ever played.
            </p>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h3>Games reaching this line</h3>
              <span>{node.games.length} total</span>
            </div>
            {node.games.length === 0 ? (
              <p className="small">No included game reaches this line.</p>
            ) : (
              <ul className="opening-moves">
                {node.games.slice(0, 6).map((game) => (
                  <li key={game.id}>
                    <Link
                      className="opening-move"
                      href={`/games/g/${encodeURIComponent(game.id)}`}
                      style={{ gridTemplateColumns: '1fr 90px' }}
                    >
                      <span className="san" style={{ fontFamily: 'var(--font-body)', fontSize: 13 }}>
                        {game.title}
                      </span>
                      <span className="count">Open replay</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {node.games.length > 6 ? (
              <p className="footnote" style={{ marginTop: 12 }}>
                Showing the first six of {node.games.length} games in this line. The frequencies are computed from the
                official games in the career archive, not an all-time database.
              </p>
            ) : null}
          </div>

          {fen ? (
            <EngineDock
              fen={fen}
              title="Stockfish alternatives"
              note="The engine evaluates the position at this node. Its lines are separate from the historical moves above; no engine move is added to the tree."
            />
          ) : (
            <div className="error-state">This line could not be converted to a legal position.</div>
          )}
        </aside>
      </div>
    </div>
  );
}
