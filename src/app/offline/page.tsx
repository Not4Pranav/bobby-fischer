import Link from 'next/link';

export const metadata = {
  title: 'Offline',
  description: 'You are offline. The pages you have already opened remain available.',
};

export default function OfflinePage() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Offline</p>
          <h1 className="page-title wide">The archive is out of reach for now.</h1>
          <p className="page-lede">
            You are offline. Pages you have already opened are still available from the device; reconnect to load new
            games, the engine or Ask the archive.
          </p>
          <p className="source-line">
            <Link href="/">Return to the chapter index</Link>
            <Link href="/games">Games</Link>
            <Link href="/record">Record</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
