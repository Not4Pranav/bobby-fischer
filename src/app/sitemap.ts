import type { MetadataRoute } from 'next';
import { GAME_ROUTE_SLUGS } from '@/data/catalog';
import { LIFE_TIMELINE } from '@/data/timeline';
import { readArchiveEvents, readArchiveIndex } from '@/lib/archiveServer';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

const STATIC_ROUTES: Array<{ path: string; priority: number }> = [
  { path: '/', priority: 1 },
  { path: '/es', priority: 0.7 },
  { path: '/es/world-championship', priority: 0.6 },
  { path: '/biography', priority: 0.9 },
  { path: '/games', priority: 0.9 },
  { path: '/events', priority: 0.8 },
  { path: '/world-championship', priority: 0.9 },
  { path: '/games/collection', priority: 0.7 },
  { path: '/games/corpus', priority: 0.8 },
  { path: '/games/palma-1970', priority: 0.7 },
  { path: '/games/rematch-1992', priority: 0.7 },
  { path: '/laboratory', priority: 0.7 },
  { path: '/masterclass', priority: 0.7 },
  { path: '/train', priority: 0.7 },
  { path: '/openings', priority: 0.7 },
  { path: '/chess960', priority: 0.7 },
  { path: '/archives', priority: 0.7 },
  { path: '/documents', priority: 0.7 },
  { path: '/ask', priority: 0.7 },
  { path: '/atlas', priority: 0.7 },
  { path: '/exhibition', priority: 0.6 },
  { path: '/styleguide', priority: 0.3 },
  { path: '/legacy', priority: 0.6 },
  { path: '/record', priority: 0.7 },
];

const LANG_ALTERNATES: Record<string, Record<string, string>> = {
  '/': { en: '/', es: '/es/' },
  '/es': { en: '/', es: '/es/' },
  '/world-championship': { en: '/world-championship/', es: '/es/world-championship/' },
  '/es/world-championship': { en: '/world-championship/', es: '/es/world-championship/' },
};

function routeUrl(path: string): string {
  if (path === '/') return absoluteUrl('/');
  const withSlash = path.endsWith('/') ? path : `${path}/`;
  return absoluteUrl(withSlash);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ path, priority }) => {
    const languages = LANG_ALTERNATES[path];
    return {
      url: routeUrl(path),
      lastModified,
      changeFrequency: 'monthly',
      priority,
      ...(languages
        ? {
            alternates: {
              languages: Object.fromEntries(
                Object.entries(languages).map(([lang, target]) => [lang, routeUrl(target)]),
              ),
            },
          }
        : {}),
    };
  });

  const gameEntries: MetadataRoute.Sitemap = GAME_ROUTE_SLUGS.map((slug) => ({
    url: routeUrl(`/games/${slug}`),
    lastModified,
    changeFrequency: 'yearly',
    priority: 0.8,
  }));

  const milestoneEntries: MetadataRoute.Sitemap = LIFE_TIMELINE.map((milestone) => ({
    url: routeUrl(`/biography/${milestone.id}`),
    lastModified,
    changeFrequency: 'yearly',
    priority: 0.5,
  }));

  const archiveGameEntries: MetadataRoute.Sitemap = readArchiveIndex().map((game) => ({
    url: routeUrl(`/games/g/${game.slug}`),
    lastModified,
    changeFrequency: 'yearly',
    priority: game.curatedKey ? 0.6 : 0.4,
  }));

  const eventEntries: MetadataRoute.Sitemap = readArchiveEvents().map((event) => ({
    url: routeUrl(`/events/${event.id}`),
    lastModified,
    changeFrequency: 'yearly',
    priority: event.curated ? 0.6 : 0.4,
  }));

  return [...staticEntries, ...gameEntries, ...milestoneEntries, ...eventEntries, ...archiveGameEntries];
}
