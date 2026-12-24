import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type {
  ArchiveEventFile,
  ArchiveEventGame,
  ArchiveEventSummary,
  ArchiveGameSummary,
  ArchiveManifest,
  ArchiveStats,
} from '@/features/archive/types';

const ARCHIVE_DIR = path.join(process.cwd(), 'public', 'data', 'archive');

function readJson<T>(file: string, fallback: T): T {
  try {
    const target = path.join(ARCHIVE_DIR, file);
    if (!existsSync(target)) return fallback;
    return JSON.parse(readFileSync(target, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

let indexCache: ArchiveGameSummary[] | null = null;
let eventsCache: ArchiveEventSummary[] | null = null;

export function archiveAvailable(): boolean {
  return existsSync(path.join(ARCHIVE_DIR, 'games-index.json'));
}

export function readArchiveIndex(): ArchiveGameSummary[] {
  if (!indexCache) indexCache = readJson<ArchiveGameSummary[]>('games-index.json', []);
  return indexCache;
}

export function readArchiveEvents(): ArchiveEventSummary[] {
  if (!eventsCache) eventsCache = readJson<ArchiveEventSummary[]>('events.json', []);
  return eventsCache;
}

export function readArchiveStats(): ArchiveStats | null {
  try {
    const target = path.join(ARCHIVE_DIR, 'stats.json');
    if (!existsSync(target)) return null;
    return JSON.parse(readFileSync(target, 'utf8')) as ArchiveStats;
  } catch {
    return null;
  }
}

export function readArchiveManifest(): ArchiveManifest | null {
  try {
    const target = path.join(ARCHIVE_DIR, 'manifest.json');
    if (!existsSync(target)) return null;
    return JSON.parse(readFileSync(target, 'utf8')) as ArchiveManifest;
  } catch {
    return null;
  }
}

export function readArchiveEvent(eventId: string): ArchiveEventFile | null {
  if (!/^[a-z0-9-]+$/.test(eventId)) return null;
  try {
    const target = path.join(ARCHIVE_DIR, 'events', `${eventId}.json`);
    if (!existsSync(target)) return null;
    return JSON.parse(readFileSync(target, 'utf8')) as ArchiveEventFile;
  } catch {
    return null;
  }
}

export function readArchiveGameBySlug(
  slug: string,
): { summary: ArchiveGameSummary; game: ArchiveEventGame } | null {
  const summary = readArchiveIndex().find((game) => game.slug === slug);
  if (!summary) return null;
  const event = readArchiveEvent(summary.eventId);
  const game = event?.games.find((entry) => entry.id === summary.id);
  if (!game) return null;
  return { summary, game };
}

export function readArchiveGameById(
  id: string,
): { summary: ArchiveGameSummary; game: ArchiveEventGame } | null {
  const summary = readArchiveIndex().find((game) => game.id === id);
  if (!summary) return null;
  const event = readArchiveEvent(summary.eventId);
  const game = event?.games.find((entry) => entry.id === summary.id);
  if (!game) return null;
  return { summary, game };
}
