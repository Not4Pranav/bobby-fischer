import Link from 'next/link';
import ArchiveExperience from '@/components/chess/ArchiveExperience';

export const metadata = {
  title: 'Archives',
  description:
    'Authentic, rights-cleared photographs of Bobby Fischer with creator, date, licence and provenance, plus a transcription of the 1956 score.',
};

export default function ArchivesPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Chapter 07 / Archives</p>
          <h1 className="page-title wide">Only what can be shown honestly.</h1>
          <p className="page-lede">
            The archive is a small, rights-cleared collection of photographs and documents. Every image opens into a
            full viewing plate with its creator, date, licence, credit and source. The environment is an interpretive
            frame; the records are the real thing.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The collection favours CC0 and public-domain material. It does not generate archival photographs or invent
            documents to fill gaps. If a newspaper page, recording or interview is not cleared, it is not reproduced
            here as a facsimile.
          </p>
          <p>
            The 1956 score is a typeset transcription of the moves, not a scan of a handwritten scoresheet.
          </p>
        </div>
      </section>

      <section className="section">
        <ArchiveExperience />
      </section>

      <p className="source-line">
        <span>
          The plates are sourced from Wikimedia Commons and the Dutch National Archives. The 1956 score is from
          chess.rodeo; the moves are not a manuscript facsimile.
        </span>
        <Link href="/legacy#sources">Sources and method</Link>
      </p>
    </div>
  );
}
