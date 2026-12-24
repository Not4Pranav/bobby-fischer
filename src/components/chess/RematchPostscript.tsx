import Link from 'next/link';
import { REMATCH_1992 } from '@/data/rematch1992';

export default function RematchPostscript({ compact = false }: { compact?: boolean }) {
  const rematch = REMATCH_1992;
  return (
    <aside className="panel postscript" aria-labelledby="rematch-1992-title">
      <div className="panel-head">
        <h3 id="rematch-1992-title">{rematch.title}</h3>
        <span className="note-tag interpretation">{rematch.status}</span>
      </div>
      <p className="eyebrow">{rematch.kicker}</p>
      <p className="small">
        <strong>{rematch.result}.</strong> {rematch.summary}
      </p>
      {compact ? null : (
        <>
          <p className="small">{rematch.context}</p>
          <p className="small">{rematch.corpusNote}</p>
        </>
      )}
      <p className="small mono" style={{ fontSize: 11 }}>
        {rematch.dates} · {rematch.sites}
      </p>
      <p className="footnote">{rematch.format}</p>
      <p className="source-line">
        {rematch.sources.map((source) => (
          <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
            {source.label}
          </a>
        ))}
        <Link href={rematch.href}>Open the 1992 match</Link>
        <Link href="/world-championship">The 1972 World Championship</Link>
      </p>
    </aside>
  );
}
