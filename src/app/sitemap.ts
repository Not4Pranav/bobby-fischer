import type { MetadataRoute } from 'next';
import { GAME_ROUTE_SLUGS } from '@/data/catalog';
import { LIFE_TIMELINE } from '@/data/timeline';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

const STATIC_ROUTES: Array<{ path: string; priority: number }> = [
  { path: '/', priority: 1 },
  { path: '/biography', priority: 0.9 },
  { path: '/games', priority: 0.9 },
  { path: '/world-championship', priority: 0.9 },
  { path: '/games/collection', priority: 0.7 },
  { path: '/games/corpus', priority: 0.8 },
  { path: '/games/palma-1970', priority: 0.7 },
  { path: '/games/rematch-1992', priority: 0.7 },
  { path: '/laboratory', priority: 0.7 },
  { path: '/openings', priority: 0.7 },
  { path: '/chess960', priority: 0.7 },
  { path: '/archives', priority: 0.7 },
  { path: '/legacy', priority: 0.6 },
  { path: '/record', priority: 0.7 },
];

function routeUrl(path: string): string {
  if (path === '/') return absoluteUrl('/');
  return absoluteUrl(`${path}/`);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ path, priority }) => ({
    url: routeUrl(path),
    lastModified,
    changeFrequency: 'monthly',
    priority,
  }));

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

  return [...staticEntries, ...gameEntries, ...milestoneEntries];
}
