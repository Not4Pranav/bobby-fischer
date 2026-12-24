import type { Metadata } from 'next';
import Link from 'next/link';
import AtlasExplorer from '@/components/site/AtlasExplorer';

export const metadata: Metadata = {
  title: 'Atlas',
  description:
    'A schematic map of the places in Fischer’s record, the FIDE rating history from OlimpBase (peak 2785, July 1972) and a timeline that links every exhibit to the games and documents behind it.',
};

export default function AtlasPage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Reference / Atlas</p>
          <h1 className="page-title wide">Where the record happened.</h1>
          <p className="page-lede">
            A schematic map of the places that carry the archive’s chapters, the official FIDE rating record of
            1967–1975, and a timeline that leads into exhibits, documents and games. The map is a wayfinding device, not
            a claim of precision.
          </p>
        </div>
        <div className="page-aside">
          <p>
            Venue notes are sourced beside each place. The rating chart uses the official list entries recorded by
            OlimpBase; Fischer’s peak there is 2785 in July 1972.
          </p>
          <p className="source-line">
            <Link href="/events">Events</Link>
            <Link href="/documents">Documents</Link>
            <Link href="/record">The record</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <AtlasExplorer />
      </section>
    </div>
  );
}
