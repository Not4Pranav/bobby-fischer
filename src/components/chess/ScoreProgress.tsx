import { MATCH_1972 } from '@/data/worldChampionship';

interface ChartGeometry {
  width: number;
  height: number;
  pad: { top: number; right: number; bottom: number; left: number };
  roundTicks: number[];
  pointTicks: number[];
  markerRadius: number;
  compact: boolean;
}

const WIDE_CHART: ChartGeometry = {
  width: 760,
  height: 330,
  pad: { top: 34, right: 26, bottom: 52, left: 46 },
  roundTicks: [1, 5, 9, 13, 17, 21],
  pointTicks: [0, 2, 4, 6, 8, 10, 12],
  markerRadius: 4.2,
  compact: false,
};

const COMPACT_CHART: ChartGeometry = {
  width: 360,
  height: 250,
  pad: { top: 30, right: 16, bottom: 40, left: 28 },
  roundTicks: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21],
  pointTicks: [0, 3, 6, 9, 12],
  markerRadius: 3,
  compact: true,
};

const MAX_POINTS = 12.5;

function formatPoints(value: number): string {
  return Number.isInteger(value) ? String(value) : `${Math.floor(value)}½`;
}

function xFor(round: number, geometry: ChartGeometry): number {
  const innerWidth = geometry.width - geometry.pad.left - geometry.pad.right;
  return geometry.pad.left + ((round - 1) / (MATCH_1972.length - 1)) * innerWidth;
}

function yFor(points: number, geometry: ChartGeometry): number {
  const innerHeight = geometry.height - geometry.pad.top - geometry.pad.bottom;
  return geometry.pad.top + (1 - points / MAX_POINTS) * innerHeight;
}

function pathFor(values: number[], geometry: ChartGeometry): string {
  return values
    .map((value, index) => {
      const command = index === 0 ? 'M' : 'L';
      return `${command}${xFor(index + 1, geometry).toFixed(2)} ${yFor(value, geometry).toFixed(2)}`;
    })
    .join(' ');
}

function ScoreChart({ geometry, idSuffix }: { geometry: ChartGeometry; idSuffix: string }) {
  const { width, height, pad, compact, markerRadius } = geometry;
  const fischerPath = pathFor(MATCH_1972.map((entry) => entry.fischerPoints), geometry);
  const spasskyPath = pathFor(MATCH_1972.map((entry) => entry.spasskyPoints), geometry);
  const titlePointY = yFor(MAX_POINTS, geometry);
  const titleId = `score-chart-title-${idSuffix}`;
  const descId = `score-chart-desc-${idSuffix}`;
  const forfeitHalf = markerRadius + 0.4;
  const roundLabelY = height - pad.bottom + (compact ? 16 : 20);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      className="score-svg"
    >
      <title id={titleId}>Cumulative score of the 1972 World Championship</title>
      <desc id={descId}>
        Line chart of the running score after each of the 21 games. Fischer finishes on 12½ points and Spassky on 8½.
        The full table follows below.
      </desc>

      {geometry.pointTicks.map((tick) => {
        const y = yFor(tick, geometry);
        return (
          <g key={`tick-${tick}`}>
            <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} className="score-grid-line" />
            <text x={pad.left - 10} y={y + 4} textAnchor="end" className="score-axis-text">
              {tick}
            </text>
          </g>
        );
      })}

      <line x1={pad.left} x2={width - pad.right} y1={titlePointY} y2={titlePointY} className="score-target-line" />
      <text
        x={compact ? pad.left : width - pad.right}
        y={titlePointY - 8}
        textAnchor={compact ? 'start' : 'end'}
        className="score-target-text"
      >
        {compact ? '12½ — title line' : '12½ points — the title line'}
      </text>

      {geometry.roundTicks.map((tick) => {
        const x = xFor(tick, geometry);
        return (
          <g key={`round-${tick}`}>
            <line
              x1={x}
              x2={x}
              y1={pad.top}
              y2={height - pad.bottom}
              className="score-grid-line score-grid-line-vertical"
            />
            <text x={x} y={roundLabelY} textAnchor="middle" className="score-axis-text">
              {tick}
            </text>
          </g>
        );
      })}
      <text
        x={pad.left + (width - pad.left - pad.right) / 2}
        y={height - (compact ? 8 : 10)}
        textAnchor="middle"
        className="score-axis-label"
      >
        Game
      </text>
      <text
        x={compact ? 11 : 14}
        y={pad.top + (height - pad.top - pad.bottom) / 2}
        textAnchor="middle"
        transform={`rotate(-90 ${compact ? 11 : 14} ${pad.top + (height - pad.top - pad.bottom) / 2})`}
        className="score-axis-label"
      >
        Points
      </text>

      <path d={spasskyPath} className="score-line score-line-spassky" />
      <path d={fischerPath} className="score-line score-line-fischer" />

      {MATCH_1972.map((entry) => {
        const x = xFor(entry.round, geometry);
        const fischerY = yFor(entry.fischerPoints, geometry);
        const spasskyY = yFor(entry.spasskyPoints, geometry);
        return (
          <g key={`marker-${entry.round}`}>
            <circle cx={x} cy={fischerY} r={markerRadius} className="score-marker score-marker-fischer" />
            {entry.forfeit ? (
              <rect
                x={x - forfeitHalf}
                y={spasskyY - forfeitHalf}
                width={forfeitHalf * 2}
                height={forfeitHalf * 2}
                transform={`rotate(45 ${x} ${spasskyY})`}
                className="score-marker score-marker-spassky score-marker-forfeit"
              />
            ) : (
              <circle cx={x} cy={spasskyY} r={markerRadius} className="score-marker score-marker-spassky" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function ScoreProgress() {
  return (
    <figure className="score-figure">
      <div className="score-figure-head">
        <div>
          <p className="eyebrow">Score progress</p>
          <h3 className="section-title small-title">The match, as a running score.</h3>
        </div>
        <p className="section-copy small">
          Cumulative points after each of the 21 entries. Spassky reached 2–0 after the Game 2
          forfeit; Fischer first led after Game 6 and reached the 12½-point title line with Game 21.
        </p>
      </div>

      <div className="score-chart">
        <div className="score-chart-wide">
          <ScoreChart geometry={WIDE_CHART} idSuffix="wide" />
        </div>
        <div className="score-chart-compact">
          <ScoreChart geometry={COMPACT_CHART} idSuffix="compact" />
        </div>
      </div>

      <figcaption className="score-legend">
        <span className="score-legend-item">
          <svg width="34" height="12" aria-hidden="true" viewBox="0 0 34 12">
            <line x1="0" y1="6" x2="34" y2="6" className="score-line score-line-fischer" />
            <circle cx="17" cy="6" r="3.4" className="score-marker score-marker-fischer" />
          </svg>
          Fischer
        </span>
        <span className="score-legend-item">
          <svg width="34" height="12" aria-hidden="true" viewBox="0 0 34 12">
            <line x1="0" y1="6" x2="34" y2="6" className="score-line score-line-spassky" />
            <circle cx="17" cy="6" r="3.4" className="score-marker score-marker-spassky" />
          </svg>
          Spassky
        </span>
        <span className="score-legend-item">
          <svg width="18" height="18" aria-hidden="true" viewBox="0 0 18 18">
            <rect
              x="4.4"
              y="4.4"
              width="9.2"
              height="9.2"
              transform="rotate(45 9 9)"
              className="score-marker score-marker-spassky score-marker-forfeit"
            />
          </svg>
          Game 2 forfeit
        </span>
        <span className="score-legend-note">
          Derived from the verified record in the table below.
        </span>
      </figcaption>

      <details className="chart-table">
        <summary>Show the table behind the chart</summary>
        <div className="chart-table-scroll">
          <table>
            <caption>Running score after each game, 1972 World Championship</caption>
            <thead>
              <tr>
                <th scope="col">Game</th>
                <th scope="col">Date</th>
                <th scope="col">Result</th>
                <th scope="col">Fischer</th>
                <th scope="col">Spassky</th>
                <th scope="col">Lead</th>
              </tr>
            </thead>
            <tbody>
              {MATCH_1972.map((entry) => {
                const diff = entry.fischerPoints - entry.spasskyPoints;
                const lead =
                  diff === 0
                    ? 'Level'
                    : `${diff > 0 ? 'Fischer' : 'Spassky'} +${formatPoints(Math.abs(diff))}`;
                return (
                  <tr key={`row-${entry.round}`}>
                    <th scope="row">{entry.round}</th>
                    <td>{entry.date}</td>
                    <td>{entry.forfeit ? 'Forfeit · Spassky' : entry.outcome}</td>
                    <td>{formatPoints(entry.fischerPoints)}</td>
                    <td>{formatPoints(entry.spasskyPoints)}</td>
                    <td>{lead}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>

      <p className="source-line">
        <span>
          Source: chess.rodeo match scores; running totals cross-checked with the Wikipedia match
          record. Chart generated from the same entries.
        </span>
      </p>
    </figure>
  );
}
