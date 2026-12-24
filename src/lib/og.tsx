import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_ALT =
  'Bobby Fischer — The Mind Behind the 64 Squares. An interactive chess archive on a black background with a sourced portrait.';

async function fileToDataUrl(relativePath: string, mime: string): Promise<string> {
  const buffer = await readFile(path.join(process.cwd(), relativePath));
  return `data:${mime};base64,${buffer.toString('base64')}`;
}

/**
 * Build-time social card. It uses the same CC0 1972 Amsterdam portrait that is
 * credited in the archive, plus the self-hosted serif and sans faces.
 */
export async function renderSocialImage(): Promise<ImageResponse> {
  const [photo, serif, sans] = await Promise.all([
    fileToDataUrl('public/archive/bobby-fischer-1972.jpg', 'image/jpeg'),
    readFile(path.join(process.cwd(), 'src/app/fonts/og-newsreader.ttf')),
    readFile(path.join(process.cwd(), 'src/app/fonts/og-plex-sans.ttf')),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          backgroundColor: '#050505',
          color: '#f1ebdf',
        }}
      >
        <img
          src={photo}
          alt=""
          width={520}
          height={630}
          style={{ width: 520, height: 630, objectFit: 'cover', objectPosition: '50% 22%' }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 680,
            height: 630,
            display: 'flex',
            background: 'linear-gradient(90deg, rgba(5,5,5,0.1) 0%, rgba(5,5,5,0.62) 58%, #050505 96%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 500,
            top: 0,
            width: 700,
            height: 630,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '58px 64px 54px 46px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                fontFamily: 'Plex Sans',
                fontSize: 17,
                letterSpacing: 4,
                textTransform: 'uppercase',
                color: '#b99a5c',
              }}
            >
              Robert James Fischer · 1943–2008
            </div>
            <div
              style={{
                width: 64,
                height: 2,
                backgroundColor: '#b99a5c',
                marginTop: 26,
                marginBottom: 30,
              }}
            />
            <div
              style={{
                fontFamily: 'Newsreader',
                fontSize: 118,
                lineHeight: 0.94,
                letterSpacing: -2,
                color: '#f4efe4',
              }}
            >
              Bobby
            </div>
            <div
              style={{
                fontFamily: 'Newsreader',
                fontSize: 118,
                lineHeight: 0.94,
                letterSpacing: -2,
                color: '#f4efe4',
              }}
            >
              Fischer
            </div>
            <div
              style={{
                fontFamily: 'Newsreader',
                fontStyle: 'italic',
                fontSize: 35,
                lineHeight: 1.15,
                marginTop: 26,
                color: '#cfc7b6',
              }}
            >
              The Mind Behind the 64 Squares
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontFamily: 'Plex Sans', fontSize: 21, color: '#a9a293' }}>
              An interactive chess archive · 126 verified games · Reykjavík 1972
            </div>
            <div
              style={{
                fontFamily: 'Plex Sans',
                fontSize: 16,
                letterSpacing: 2,
                textTransform: 'uppercase',
                color: '#8c8577',
                marginTop: 14,
              }}
            >
              bobby-fischer.freemilk.app
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Newsreader', data: serif, style: 'normal', weight: 400 },
        { name: 'Plex Sans', data: sans, style: 'normal', weight: 400 },
      ],
    },
  );
}
