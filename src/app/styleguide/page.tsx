import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Styleguide',
  description: 'The archive’s design tokens, type scale and interface components on one page.',
  robots: { index: false, follow: true },
};

const SWATCHES = [
  ['--ink', 'Pitch black'],
  ['--ink-soft', 'Soft black'],
  ['--graphite', 'Graphite'],
  ['--graphite-2', 'Graphite 2'],
  ['--line', 'Rule'],
  ['--line-strong', 'Strong rule'],
  ['--ivory', 'Warm ivory'],
  ['--ivory-soft', 'Soft ivory'],
  ['--silver', 'Muted silver'],
  ['--gold', 'Antique gold'],
  ['--gold-soft', 'Soft gold'],
  ['--walnut', 'Deep walnut'],
] as const;

export default function StyleguidePage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Reference / Styleguide</p>
          <h1 className="page-title wide">The system, on one page.</h1>
          <p className="page-lede">
            Tokens, type and interface pieces used across the archive. The palette stays dark by default; a light
            reading-room theme is available from the Index menu for long documents and print.
          </p>
        </div>
        <div className="page-aside">
          <p>
            Styles live in <code>src/app/styles/</code> as tokens, platform components and print rules; the original
            palette and class names are preserved.
          </p>
          <p className="source-line">
            <Link href="/documents">See the light reading-room card</Link>
            <Link href="/legacy">Sources and method</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <p className="eyebrow">Palette</p>
        <h2 className="section-title small-title">Tokens</h2>
        <div className="styleguide-swatches">
          {SWATCHES.map(([token, label]) => (
            <div
              key={token}
              className="swatch"
              style={{ background: `var(${token})`, color: token === '--ivory' || token === '--gold' || token === '--silver' ? 'var(--ink)' : 'var(--ivory)' }}
            >
              <span>
                {token}
                <br />
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <p className="eyebrow">Typography</p>
        <div className="split-grid">
          <div>
            <h2 className="section-title">Newsreader for display and long reading.</h2>
            <p className="page-lede">Soft ivory body copy at a comfortable measure, with serif titles carrying the hierarchy.</p>
            <p className="small">Small print and captions stay in the sans face at 13px with a 1.6 line height.</p>
            <p className="footnote">Footnotes and provenance lines carry sources without competing with the record.</p>
          </div>
          <div className="panel">
            <div className="panel-head">
              <h3>Monospaced notation</h3>
              <span>Plex Mono</span>
            </div>
            <p className="mono archive-score">1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O</p>
            <p className="eyebrow" style={{ marginTop: 12 }}>
              Eyebrow / 11px / tracked
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <p className="eyebrow">Components</p>
        <div className="panel">
          <div className="panel-head">
            <h3>Buttons, chips and filters</h3>
            <span>Interactive states</span>
          </div>
          <div className="styleguide-row">
            <button type="button" className="control-button is-primary">
              Primary action
            </button>
            <button type="button" className="control-button">
              Secondary action
            </button>
            <button type="button" className="filter-button is-active" aria-pressed="true">
              Active filter
            </button>
            <button type="button" className="filter-button" aria-pressed="false">
              Filter
            </button>
            <span className="archive-chip is-verified">Cross-checked</span>
            <span className="archive-chip is-unofficial">Unofficial</span>
            <span className="archive-chip is-win">W</span>
            <span className="archive-chip is-loss">L</span>
          </div>
          <div className="archive-filters" style={{ marginTop: 12 }}>
            <label className="archive-filter archive-filter-wide">
              <span>Search</span>
              <input type="search" placeholder="Opponent, event, opening…" />
            </label>
            <label className="archive-filter">
              <span>Year</span>
              <select defaultValue="all">
                <option value="all">All years</option>
                <option value="1972">1972</option>
              </select>
            </label>
          </div>
        </div>
        <div className="panel" style={{ marginTop: 16 }}>
          <div className="panel-head">
            <h3>Light reading room</h3>
            <span>Documents and print</span>
          </div>
          <div className="document-entry document-light" style={{ margin: 0 }}>
            <p className="eyebrow" style={{ marginBottom: 4 }}>
              Transcription excerpt
            </p>
            <div className="document-transcription">
              <p>“Decides that all States shall take the necessary steps …” — sample of the reading-room treatment.</p>
            </div>
            <p className="document-label">The light theme is a token override for long reading; the dark archive remains the default.</p>
          </div>
        </div>
        <p className="footnote" style={{ marginTop: 16 }}>
          Motion tokens: {`--motion-fast 160ms, --motion-base 280ms, --ease-out cubic-bezier(0.2, 0.7, 0.2, 1)`}. Reduced
          motion is respected everywhere, including the documentary scroller and the exhibition camera.
        </p>
      </section>
    </div>
  );
}
