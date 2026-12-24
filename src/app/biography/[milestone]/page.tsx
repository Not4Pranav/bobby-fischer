import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LIFE_TIMELINE, milestoneById } from '@/data/timeline';

export const dynamicParams = false;

export function generateStaticParams() {
  return LIFE_TIMELINE.map((milestone) => ({ milestone: milestone.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ milestone: string }>;
}): Promise<Metadata> {
  const { milestone: id } = await params;
  const milestone = milestoneById(id);
  if (!milestone) return { title: 'Exhibit not found' };
  return {
    title: `${milestone.year} — ${milestone.title}`,
    description: milestone.summary,
  };
}

export default async function MilestonePage({ params }: { params: Promise<{ milestone: string }> }) {
  const { milestone: id } = await params;
  const milestone = milestoneById(id);
  if (!milestone) notFound();

  return (
    <div className="page-shell">
      <p className="eyebrow">
        <Link href="/biography">← Biography</Link> / Life exhibit
      </p>
      <section className="page-hero">
        <div>
          <p className="page-kicker">{milestone.date}</p>
          <h1 className="page-title wide">{milestone.year}</h1>
          <p className="page-lede">{milestone.title}</p>
        </div>
        <div className="page-aside">
          <span className={`note-tag ${milestone.annotationKind}`}>
            {milestone.annotationKind === 'documented' ? 'Documented record' : 'Historical interpretation'}
          </span>
          <p style={{ marginTop: 14 }}>{milestone.summary}</p>
        </div>
      </section>

      <section className="section">
        {milestone.image ? (
          <div className="exhibit-grid">
            <figure className="exhibit-image" style={{ margin: 0 }}>
              <img src={milestone.image} alt={milestone.imageAlt ?? milestone.title} />
              <figcaption className="exhibit-caption">{milestone.imageCredit}</figcaption>
            </figure>
            <div className="exhibit-copy">
              {milestone.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className="challenge-actions">
                {milestone.relatedHref ? (
                  <Link className="control-button is-primary" href={milestone.relatedHref}>
                    {milestone.relatedLabel ?? 'Open the related chapter'}
                  </Link>
                ) : null}
                <Link className="control-button" href="/biography">
                  Back to the timeline
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="split-grid">
            <div className="exhibit-copy">
              {milestone.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <aside className="aside-stack">
              <div className="panel">
                <div className="panel-head">
                  <h3>Exhibit note</h3>
                  <span>{milestone.year}</span>
                </div>
                <p className="small">{milestone.title}.</p>
                {milestone.relatedHref ? (
                  <p>
                    <Link href={milestone.relatedHref} className="control-button is-primary">
                      {milestone.relatedLabel ?? 'Open the related chapter'}
                    </Link>
                  </p>
                ) : null}
              </div>
            </aside>
          </div>
        )}
      </section>

      <section className="section">
        <div className="panel">
          <div className="panel-head">
            <h3>Sources for this exhibit</h3>
            <span>Read the record</span>
          </div>
          <ul className="rules-list">
            {milestone.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="footnote" style={{ marginTop: 14 }}>
            This exhibit is part of a curated archive. It is not an authorised biography and it does not claim access to
            Fischer’s private thoughts.
          </p>
        </div>
      </section>
    </div>
  );
}
