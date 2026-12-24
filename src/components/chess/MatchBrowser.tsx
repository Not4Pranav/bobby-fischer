'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { MATCHES, type MatchId } from '@/data/catalog';
import { ENVIRONMENTS } from '@/data/environments';
import { gameKeyForMatch, notesForGame } from '@/data/gameNotes';
import {
  championshipEntryFor,
  WORLD_CHAMPIONSHIP_SOURCES,
  type ChampionshipAnnotation,
} from '@/data/worldChampionship';
import { loadMatch } from '@/features/chess/loadGames';
import { readDeepLink } from '@/features/chess/deepLink';
import type { ReplayGame } from '@/features/chess/types';
import ChessWorkspace from './ChessWorkspace';
import MatchChronology from './MatchChronology';

interface MatchBrowserProps {
  matchId: MatchId;
}

function AnnotationBlock({
  label,
  text,
  kind,
}: {
  label: string;
  text: string;
  kind: ChampionshipAnnotation;
}) {
  return (
    <div className="annotation-block">
      <p className="annotation-head">
        <span className="eyebrow">{label}</span>
        <span className={`note-tag ${kind}`}>
          {kind === 'documented' ? 'Documented' : 'Interpretation'}
        </span>
      </p>
      <p className="small">{text}</p>
    </div>
  );
}

export default function MatchBrowser({ matchId }: MatchBrowserProps) {
  const match = MATCHES[matchId];
  const [games, setGames] = useState<ReplayGame[] | null>(null);
  const [failures, setFailures] = useState<{ round: number; message: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedRound, setSelectedRound] = useState(1);
  const [linkPly, setLinkPly] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const deep = readDeepLink();
    setLinkPly(deep.ply);
    loadMatch(matchId)
      .then((result) => {
        if (cancelled) return;
        setGames(result.games);
        setFailures(result.failures);
        const first = result.games[0];
        const wanted = deep.round && result.games.some((game) => game.round === deep.round) ? deep.round : null;
        if (wanted) setSelectedRound(wanted);
        else if (first?.round) setSelectedRound(first.round);
      })
      .catch((reason: unknown) => {
        if (cancelled) return;
        setError(reason instanceof Error ? reason.message : 'The match records could not be loaded.');
      });
    return () => {
      cancelled = true;
    };
  }, [matchId]);

  const selectedGame = games?.find((game) => game.round === selectedRound) ?? games?.[0] ?? null;
  const environment =
    matchId === '1972' ? ENVIRONMENTS.reykjavik : matchId === '1992' ? ENVIRONMENTS.void : ENVIRONMENTS.hall;
  const notes = useMemo(
    () => (selectedGame ? notesForGame(gameKeyForMatch(matchId, selectedGame.round ?? selectedRound)) : []),
    [matchId, selectedRound, selectedGame],
  );
  const championshipEntry =
    matchId === '1972' && selectedGame
      ? championshipEntryFor(selectedGame.round ?? selectedRound)
      : undefined;

  if (error) {
    return (
      <div className="error-state" role="alert">
        {error} The match is not shown rather than falling back to invented scores.
      </div>
    );
  }

  if (!games) {
    return (
      <div className="center-state" role="status">
        Loading the {match.rounds} verified match entries
      </div>
    );
  }

  if (!selectedGame) {
    return (
      <div className="error-state" role="alert">
        No game records could be loaded for this match.
      </div>
    );
  }

  const currentIndex = games.findIndex((game) => game.id === selectedGame.id);
  const selectRound = (round: number) => {
    setSelectedRound(round);
    setLinkPly(null);
  };
  const goToPrevious = () => {
    if (currentIndex > 0) selectRound(games[currentIndex - 1].round ?? selectedRound - 1);
  };
  const goToNext = () => {
    if (currentIndex < games.length - 1) selectRound(games[currentIndex + 1].round ?? selectedRound + 1);
  };

  return (
    <div>
      {matchId === '1972' ? (
        <MatchChronology selectedRound={selectedRound} onSelect={selectRound} />
      ) : (
        <div className="match-grid" role="group" aria-label="Match timeline">
          {Array.from({ length: match.rounds }, (_, index) => index + 1).map((round) => {
            const entry = games.find((game) => game.round === round);
            const isCurrent = selectedRound === round;
            const isForfeit = match.forfeitRounds?.includes(round);
            return (
              <button
                key={round}
                type="button"
                className={`match-cell${isCurrent ? ' is-active' : ''}${isForfeit ? ' is-forfeit' : ''}`}
                aria-pressed={isCurrent}
                aria-label={`Game ${round}${entry ? `, ${entry.result}` : ', unavailable'}${isForfeit ? ', forfeit' : ''}`}
                disabled={!entry}
                onClick={() => selectRound(round)}
              >
                <span>{round}</span>
                <strong>{isForfeit ? 'Forfeit' : entry?.result ?? '—'}</strong>
              </button>
            );
          })}
        </div>
      )}

      <div className="status-line" style={{ marginTop: 24, marginBottom: 24 }}>
        <span>
          <strong>{selectedGame.title}</strong>
        </span>
        <span>
          {selectedGame.result} · {selectedGame.resultText}
        </span>
        {match.forfeitRounds?.includes(selectedRound) ? (
          <span className="note-tag documented">Point awarded; no moves</span>
        ) : (
          <span className="note-tag documented">Verified score</span>
        )}
        <span style={{ marginLeft: 'auto' }}>
          <button type="button" className="text-button" onClick={goToPrevious} disabled={currentIndex <= 0}>
            Previous game
          </button>{' '}
          <button type="button" className="text-button" onClick={goToNext} disabled={currentIndex >= games.length - 1}>
            Next game
          </button>
        </span>
      </div>

      {failures.length > 0 ? (
        <div className="error-state" role="status" style={{ marginBottom: 20 }}>
          {failures.length} match {failures.length === 1 ? 'entry' : 'entries'} could not be loaded:{' '}
          {failures.map((entry) => `Game ${entry.round}`).join(', ')}. No missing score is filled with a placeholder.
        </div>
      ) : null}

      <ChessWorkspace
        key={`${matchId}-${selectedRound}`}
        game={selectedGame}
        notes={notes}
        environment={environment.id}
        hotspots={environment.hotspots}
        linkPly={linkPly}
        linkTarget={{
          path:
            matchId === '1972'
              ? '/world-championship'
              : matchId === '1992'
                ? '/games/rematch-1992'
                : `/games/${matchId}`,
          round: selectedRound,
        }}
        cta={
          <div className="panel-stack">
            {championshipEntry ? (
              <div className="panel">
                <div className="panel-head">
                  <h3>{championshipEntry.headline}</h3>
                  <span>
                    Game {championshipEntry.round} · {championshipEntry.date}
                  </span>
                </div>
                <p className="small">
                  {championshipEntry.white} vs {championshipEntry.black} · {championshipEntry.site} ·{' '}
                  {championshipEntry.opening} ({championshipEntry.eco})
                </p>
                <AnnotationBlock
                  label="In the score"
                  text={championshipEntry.record}
                  kind="documented"
                />
                <AnnotationBlock
                  label="Turning point"
                  text={championshipEntry.turningPoint}
                  kind="documented"
                />
                <AnnotationBlock
                  label="Context"
                  text={championshipEntry.context}
                  kind="documented"
                />
                <AnnotationBlock
                  label="Reading"
                  text={championshipEntry.reading}
                  kind={championshipEntry.kind}
                />
                <p className="source-line">
                  {championshipEntry.sources.map((source, index) => (
                    <span key={source.url}>
                      {index > 0 ? ' · ' : null}
                      <a href={source.url} target="_blank" rel="noreferrer">
                        {source.label}
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            ) : null}
            <div className="panel">
              <div className="panel-head">
                <h3>Match record</h3>
                <span>{match.shortLabel}</span>
              </div>
              <p className="small">{match.summary}</p>
              <p className="source-line">
                <a href={match.sourceUrl} target="_blank" rel="noreferrer">
                  {match.sourceName}
                </a>
              </p>
              <p className="small" style={{ marginTop: 12 }}>
                {matchId === '1972'
                  ? 'Game 2 of the 1972 match has no moves; its point is recorded, not reconstructed.'
                  : 'Every game in this match is in the archive; the board and engine are tools for reading the scores.'}
              </p>
              {matchId === '1972' ? (
                <p className="small">
                  Every narrative above is marked Documented or Interpretation. The archive does not
                  quote private conversation as fact.
                </p>
              ) : null}
            </div>
          </div>
        }
      />

      <p className="source-line" style={{ marginTop: 24 }}>
        <span>
          Scores: {match.sourceName}. All games are checked against the move-generation rules at load.
        </span>
        {matchId === '1972' ? (
          <>
            <Link href="/world-championship#context">Read the 1972 context</Link>
            <a
              href={WORLD_CHAMPIONSHIP_SOURCES[0].url}
              target="_blank"
              rel="noreferrer"
            >
              Wikipedia: World Chess Championship 1972
            </a>
          </>
        ) : null}
      </p>
    </div>
  );
}
