'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ATLAS_VENUES,
  LAND_OUTLINES,
  RATING_HISTORY,
  RATING_SOURCE,
  projectLonLat,
} from '@/data/atlas';
import { LIFE_TIMELINE } from '@/data/timeline';

const WIDTH = 1000;
const HEIGHT = 500;

const TIMELINE_EXTRAS: Record<string, { href: string; label: string }[]> = {
  '1956': [{ href: '/games/game-of-the-century', label: 'The Game of the Century' }],
  '1970': [{ href: '/games/palma-1970', label: 'Palma 1970' }],
  '1971': [{ href: '/games/petrosian-1971', label: 'The 1971 Candidates final' }],
  '1972': [{ href: '/world-championship', label: 'World Championship 1972' }],
  '1975': [{ href: '/documents#fide-1975-title', label: 'The 1975 title record note' }],
  '1992': [
    { href: '/games/rematch-1992', label: 'The 1992 rematch' },
    { href: '/documents#sanctions-1992-record', label: 'Sanctions record note' },
  ],
};

function polygonPoints(points: Array<[number, number]>): string {
  return points.map(([lon, lat]) => projectLonLat(lon, lat, WIDTH, HEIGHT).map((value) => value.toFixed(1)).join(',')).join(' ');
}

function RatingChart() {
  const width = 520;
  const height = 220;
  const pad = { left: 42, right: 16, top: 18, bottom: 30 };
  const minRating = 2660;
  const maxRating = 2800;
  const innerWidth = width - pad.left - pad.right;
  const innerHeight = height - pad.top - pad.bottom;
  const stepX = RATING_HISTORY.length > 1 ? innerWidth / (RATING_HISTORY.length - 1) : 0;
  const yFor = (rating: number) =>
    pad.top + innerHeight - ((rating - minRating) / (maxRating - minRating)) * innerHeight;
  const points = RATING_HISTORY.map((entry, index) => ({
    ...entry,
    x: pad.left + index * stepX,
    y: yFor(entry.rating),
  }));
  const line = points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
  const peak = points.reduce((best, point) => (point.rating > best.rating ? point : best), points[0]);
  return (
    <div className="rating-chart">
      <div className="panel-head" style={{ padding: 0, marginBottom: 8 }}>
        <h3>FIDE rating record, 1967–1975</h3>
        <span>Peak {peak.rating} · {peak.label}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Line chart of Fischer's FIDE rating from 1967 to 1975, peaking at ${peak.rating} in ${peak.label}.`}>
        {[2700, 2740, 2780].map((grid) => (
          <g key={grid}>
            <line x1={pad.left} x2={width - pad.right} y1={yFor(grid)} y2={yFor(grid)} className="rating-axis" />
            <text x={pad.left - 6} y={yFor(grid) + 3} textAnchor="end" className="rating-label">
              {grid}
            </text>
          </g>
        ))}
        <polyline points={line} className="rating-line" />
        {points.map((point, index) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r={point.rating === peak.rating ? 5 : 3.4} className="rating-point" />
            {index % 2 === 0 || point.rating === peak.rating ? (
              <>
                <text x={point.x} y={point.y - 9} textAnchor="middle" className="rating-label">
                  {point.rating}
                </text>
                <text x={point.x} y={height - 10} textAnchor="middle" className="rating-label">
                  {point.label}
                </text>
              </>
            ) : null}
          </g>
        ))}
        <line x1={pad.left} x2={pad.left} y1={pad.top} y2={height - pad.bottom} className="rating-axis" />
        <line x1={pad.left} x2={width - pad.right} y1={height - pad.bottom} y2={height - pad.bottom} className="rating-axis" />
      </svg>
      <p className="footnote" style={{ marginTop: 8 }}>
        Official FIDE rating-list entries as recorded by OlimpBase. Later lists carry Fischer inactive at 2780; they
        are not plotted as new results.{' '}
        <a href={RATING_SOURCE.url} target="_blank" rel="noreferrer">
          {RATING_SOURCE.name}
        </a>
      </p>
    </div>
  );
}

export default function AtlasExplorer() {
  const [activeId, setActiveId] = useState(ATLAS_VENUES.find((venue) => venue.id === 'reykjavik')?.id ?? ATLAS_VENUES[0].id);
  const active = ATLAS_VENUES.find((venue) => venue.id === activeId) ?? ATLAS_VENUES[0];
  const outlinePaths = useMemo(() => LAND_OUTLINES.map((outline) => polygonPoints(outline)), []);
  const graticule = useMemo(() => {
    const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let lon = -150; lon <= 150; lon += 30) {
      const [x] = projectLonLat(lon, 0, WIDTH, HEIGHT);
      lines.push({ x1: x, y1: 0, x2: x, y2: HEIGHT });
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const [, y] = projectLonLat(0, lat, WIDTH, HEIGHT);
      lines.push({ x1: 0, y1: y, x2: WIDTH, y2: y });
    }
    return lines;
  }, []);

  return (
    <div>
      <div className="atlas-layout" style={{ marginBottom: 28 }}>
        <div className="atlas-map">
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label="Schematic world map of archive venues. Use the venue list below the map to open each place.">
            <g aria-hidden="true">
              {graticule.map((line, index) => (
                <line key={`g-${index}`} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} className="atlas-graticule" />
              ))}
              {outlinePaths.map((points, index) => (
                <polygon key={`land-${index}`} points={points} className="atlas-land" />
              ))}
              {ATLAS_VENUES.map((venue) => {
                const [x, y] = projectLonLat(venue.lon, venue.lat, WIDTH, HEIGHT);
                return (
                  <g key={venue.id} className={`atlas-venue${venue.id === active.id ? ' is-active' : ''}`} onClick={() => setActiveId(venue.id)}>
                    <circle cx={x} cy={y} r={venue.id === active.id ? 7 : 4.5} />
                    {venue.id === active.id ? (
                      <text x={x + 10} y={y + 3}>
                        {venue.name}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>
          </svg>
          <p className="footnote" style={{ marginTop: 8 }}>
            Schematic equirectangular map: the outlines are drawn for orientation only, not as a political or precision
            map. Markers show the archive’s places; select a place from the list.
          </p>
        </div>

        <aside className="aside-stack">
          <div className="panel">
            <div className="panel-head">
              <h3>{active.name}</h3>
              <span>{active.years}</span>
            </div>
            <p className="small">
              {active.country}. {active.note}
            </p>
            <p className="source-line">
              {active.links.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
              {active.sourceUrl ? (
                <a href={active.sourceUrl} target="_blank" rel="noreferrer">
                  {active.sourceName ?? 'Source'}
                </a>
              ) : null}
            </p>
          </div>
          <div className="panel">
            <div className="panel-head">
              <h3>Places in the archive</h3>
              <span>{ATLAS_VENUES.length}</span>
            </div>
            <div className="rival-picker" role="group" aria-label="Choose a venue">
              {ATLAS_VENUES.map((venue) => (
                <button
                  key={venue.id}
                  type="button"
                  className={`filter-button${venue.id === active.id ? ' is-active' : ''}`}
                  aria-pressed={venue.id === active.id}
                  onClick={() => setActiveId(venue.id)}
                >
                  {venue.name}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="atlas-layout">
        <RatingChart />
        <div className="panel">
          <div className="panel-head">
            <h3>Timeline into the record</h3>
            <span>Exhibits and documents</span>
          </div>
          <ol className="timeline-track">
            {LIFE_TIMELINE.map((milestone) => (
              <li key={milestone.id}>
                <span className="mono">{milestone.year}</span>
                <span>
                  <Link href={`/biography/${milestone.id}`}>{milestone.title}</Link>
                  {TIMELINE_EXTRAS[milestone.year]?.map((extra) => (
                    <span key={extra.href}>
                      {' · '}
                      <Link href={extra.href}>{extra.label}</Link>
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ol>
          <p className="source-line" style={{ marginTop: 12 }}>
            <Link href="/documents">All documents</Link>
            <Link href="/events">All events</Link>
            <Link href="/legacy#sources">Sources and method</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
