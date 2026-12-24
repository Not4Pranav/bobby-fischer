import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="page-shell">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Record not found</p>
          <h1 className="page-title wide">This square is empty.</h1>
          <p className="page-lede">
            The page does not exist in the archive, or its record has not been loaded. Return to the chapter index or
            choose a section from the navigation.
          </p>
        </div>
        <div className="page-aside">
          <p>
            The archive does not fill missing content with invented pages. If a record is absent, it is absent.
          </p>
        </div>
      </section>
      <div className="challenge-actions">
        <Link className="control-button is-primary" href="/">
          Chapter index
        </Link>
        <Link className="control-button" href="/games">
          Games ledger
        </Link>
      </div>
    </div>
  );
}
