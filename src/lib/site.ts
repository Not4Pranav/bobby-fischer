/**
 * Single place for the site origin, used by metadata, sitemap, robots and
 * structured data. Set NEXT_PUBLIC_SITE_URL when the final domain is known;
 * the fallback is a placeholder on the FreeMilk domain.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bobby-fischer.freemilk.app'
).replace(/\/$/, '');

export const SITE_NAME = 'Bobby Fischer — The Mind Behind the 64 Squares';
export const SITE_SHORT_NAME = 'Bobby Fischer Archive';
export const SITE_DESCRIPTION =
  'An interactive chess archive: replay verified Fischer games on a real 3D board, study the 1972 World Championship, explore his openings and Chess960, and read sourced history.';
export const SITE_KEYWORDS = [
  'Bobby Fischer',
  'Robert James Fischer',
  'chess',
  'chess archive',
  '1972',
  'Reykjavik',
  'Spassky',
  'Chess960',
  'World Championship',
  'Game of the Century',
];

export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
