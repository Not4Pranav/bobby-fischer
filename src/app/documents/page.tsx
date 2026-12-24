import type { Metadata } from 'next';
import Link from 'next/link';
import PrintButton from '@/components/site/PrintButton';
import { ARCHIVE_DOCUMENTS } from '@/data/documents';

export const metadata: Metadata = {
  title: 'Documents',
  description:
    'A small vault of verified transcriptions and sourced record notes: UN Security Council Resolution 757 (1992), the 1975 title record, the 1992 sanctions record note and the typeset 1956 score.',
};

const KIND_LABEL: Record<string, string> = {
  treaty: 'Resolution excerpt',
  record: 'Record note',
  score: 'Score transcription',
};

export default function DocumentsPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Reference / Documents</p>
          <h1 className="page-title wide">The documents behind the record.</h1>
          <p className="page-lede">
            A short vault of transcriptions and record notes that the archive can stand behind. Each entry says exactly
            what kind of text it is: a verified transcription of a public document, a sourced record note, or a typeset
            score. Nothing here is a generated facsimile.
          </p>
        </div>
        <div className="page-aside">
          <p>
            Quotations are limited to the passages printed. Where a source is summarised instead of quoted, the entry is
            labelled as a record note.
          </p>
          <p className="source-line">
            <Link href="/legacy#sources">Sources and method</Link>
            <Link href="/catalogue/bobby-fischer-archive.pdf">Exhibition catalogue (PDF)</Link>
            <Link href="/ask">Ask the archive</Link>
          </p>
          <div className="workbench-actions">
            <PrintButton />
          </div>
        </div>
      </section>

      <nav className="document-tabs" aria-label="Documents in the vault">
        {ARCHIVE_DOCUMENTS.map((doc) => (
          <a key={doc.id} className="filter-button" href={`#${doc.id}`}>
            {doc.title}
          </a>
        ))}
      </nav>

      <section className="section">
        {ARCHIVE_DOCUMENTS.map((doc, index) => (
          <article
            key={doc.id}
            id={doc.id}
            className={`document-entry${index === 0 ? ' document-light' : ''}`}
          >
            <p className="eyebrow" style={{ marginBottom: 4 }}>
              {KIND_LABEL[doc.kind] ?? 'Document'} · {doc.date}
            </p>
            <h2>{doc.title}</h2>
            <p className="small">{doc.summary}</p>
            <div className="document-transcription">
              {doc.transcription.map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex}>{paragraph}</p>
              ))}
            </div>
            <p className="document-label" style={{ marginTop: 10 }}>
              {doc.transcriptionLabel}
            </p>
            <p className="footnote" style={{ marginTop: 10 }}>
              {doc.note}
            </p>
            <p className="source-line">
              {doc.sources.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
                  {source.label}
                </a>
              ))}
            </p>
          </article>
        ))}
      </section>

      <section className="section">
        <div className="panel">
          <div className="panel-head">
            <h3>About this vault</h3>
            <span>Method</span>
          </div>
          <p className="small">
            The resolution text was transcribed from the United Nations Security Council record S/RES/757 (1992). The
            other entries are record notes written for this archive from the sources linked beside them; they are not
            presented as quotations. The 1956 score is a typeset transcription of the verified move record. If the
            archive cannot verify a document, it says so rather than filling the gap.
          </p>
          <p className="source-line">
            <Link href="/world-championship">The 1972 World Championship</Link>
            <Link href="/games/rematch-1992">The 1992 rematch</Link>
            <Link href="/games/game-of-the-century">The Game of the Century</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
