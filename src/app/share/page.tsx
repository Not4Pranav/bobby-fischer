import type { Metadata } from 'next';
import Link from 'next/link';
import ShareTarget from '@/components/chess/ShareTarget';

export const metadata: Metadata = {
  title: 'Share to the workbench',
  description: 'Shared text, a PGN score or a FEN position opens straight in the local chess workbench.',
  robots: { index: false, follow: false },
};

export default function SharePage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Workbench / Shared</p>
          <h1 className="page-title wide">Open what was shared.</h1>
          <p className="page-lede">
            The archive accepts shared text from the device’s share sheet. A PGN score or a FEN position is loaded into
            the workbench on this device; nothing is uploaded.
          </p>
        </div>
        <div className="page-aside">
          <p className="source-line">
            <Link href="/laboratory">Chess Laboratory</Link>
            <Link href="/games">Career archive</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <ShareTarget />
      </section>
    </div>
  );
}
