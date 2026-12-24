import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SiteShell } from '@/components/site/Shell';
import RuntimeServices from '@/components/site/RuntimeServices';
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';
import { newsreader, plexMono, plexSans } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: '%s — Bobby Fischer',
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  authors: [{ name: 'Independent editorial archive' }],
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  alternates: {
    canonical: '/',
    languages: { en: '/', es: '/es/' },
  },
  openGraph: {
    title: SITE_NAME,
    description:
      'A premium interactive chess archive built around verified scores, a real 3D board and sourced history.',
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description:
      'Verified Fischer games on a real 3D board, the 1972 World Championship and sourced history.',
  },
};

export const viewport: Viewport = {
  themeColor: '#050505',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: 'en',
      about: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Robert James Fischer',
      alternateName: 'Bobby Fischer',
      description:
        'American chess grandmaster and World Chess Champion from 1972 until FIDE declared his title forfeited in 1975.',
      birthDate: '1943-03-09',
      deathDate: '2008-01-17',
      birthPlace: { '@type': 'Place', name: 'Chicago, Illinois, United States' },
      deathPlace: { '@type': 'Place', name: 'Reykjavík, Iceland' },
      nationality: 'American',
      jobTitle: 'Chess grandmaster',
      sameAs: ['https://en.wikipedia.org/wiki/Bobby_Fischer'],
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${newsreader.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
        <SiteShell>{children}</SiteShell>
        <RuntimeServices />
      </body>
    </html>
  );
}
