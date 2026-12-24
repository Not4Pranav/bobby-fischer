'use client';

import type { ReplayGame } from '@/features/chess/types';
import { archiveGameToReplay } from './replay';
import {
  ARCHIVE_BASE,
  type ArchiveEventFile,
  type ArchiveEventGame,
  type ArchiveEventSummary,
  type ArchiveGameSummary,
  type ArchiveManifest,
  type ArchiveOpeningGame,
  type ArchiveSearchEntry,
  type ArchiveStats,
} from './types';

const cache = new Map<string, Promise<unknown>>();

function fetchJson<T>(path: string): Promise<T> {
  let pending = cache.get(path) as Promise<T> | undefined;
  if (!pending) {
    pending = fetch(path)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
        return (await response.json()) as T;
      })
      .catch((error: unknown) => {
        cache.delete(path);
        throw error;
      });
    cache.set(path, pending);
  }
  return pending;
}

export function loadArchiveIndex(): Promise<ArchiveGameSummary[]> {
  return fetchJson<ArchiveGameSummary[]>(`${ARCHIVE_BASE}/games-index.json`);
}

export function loadArchiveEvents(): Promise<ArchiveEventSummary[]> {
  return fetchJson<ArchiveEventSummary[]>(`${ARCHIVE_BASE}/events.json`);
}

export function loadArchiveStats(): Promise<ArchiveStats> {
  return fetchJson<ArchiveStats>(`${ARCHIVE_BASE}/stats.json`);
}

export function loadArchiveManifest(): Promise<ArchiveManifest> {
  return fetchJson<ArchiveManifest>(`${ARCHIVE_BASE}/manifest.json`);
}

export function loadArchiveEvent(eventId: string): Promise<ArchiveEventFile> {
  return fetchJson<ArchiveEventFile>(`${ARCHIVE_BASE}/events/${eventId}.json`);
}

export function loadArchiveSearchIndex(): Promise<ArchiveSearchEntry[]> {
  return fetchJson<ArchiveSearchEntry[]>(`${ARCHIVE_BASE}/search-index.json`);
}

export function loadArchiveOpeningGames(): Promise<ArchiveOpeningGame[]> {
  return fetchJson<ArchiveOpeningGame[]>(`${ARCHIVE_BASE}/openings.json`);
}

export interface LoadedArchiveGame {
  summary: ArchiveGameSummary;
  game: ArchiveEventGame;
  replay: ReplayGame;
}

export async function loadArchiveGameById(id: string): Promise<LoadedArchiveGame | null> {
  const index = await loadArchiveIndex();
  const summary = index.find((entry) => entry.id === id);
  if (!summary) return null;
  const event = await loadArchiveEvent(summary.eventId);
  const game = event.games.find((entry) => entry.id === id);
  if (!game) return null;
  return { summary, game, replay: archiveGameToReplay(game, game.moves) };
}

export async function loadArchiveGameBySlug(slug: string): Promise<LoadedArchiveGame | null> {
  const index = await loadArchiveIndex();
  const summary = index.find((entry) => entry.slug === slug);
  if (!summary) return null;
  const event = await loadArchiveEvent(summary.eventId);
  const game = event.games.find((entry) => entry.id === summary.id);
  if (!game) return null;
  return { summary, game, replay: archiveGameToReplay(game, game.moves) };
}

/** Loads every game of an event (used by the trainer and the event player). */
export async function loadArchiveEventGames(eventId: string): Promise<{ summary: ArchiveEventSummary; games: ArchiveEventGame[] }> {
  const file = await loadArchiveEvent(eventId);
  return { summary: file.event, games: file.games };
}
