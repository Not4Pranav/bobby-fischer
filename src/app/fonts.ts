import localFont from 'next/font/local';

/**
 * Self-hosted Latin subsets, bundled at build time. No network request is made
 * to Google Fonts when the site is built or served.
 */
export const newsreader = localFont({
  src: [
    { path: './fonts/newsreader-latin.woff2', weight: '400 500', style: 'normal' },
    { path: './fonts/newsreader-italic-latin.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-newsreader',
  display: 'swap',
});

export const plexSans = localFont({
  src: [{ path: './fonts/plex-sans-latin.woff2', weight: '300 600', style: 'normal' }],
  variable: '--font-plex-sans',
  display: 'swap',
});

export const plexMono = localFont({
  src: [
    { path: './fonts/plex-mono-400-latin.woff2', weight: '400', style: 'normal' },
    { path: './fonts/plex-mono-500-latin.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-plex-mono',
  display: 'swap',
});
