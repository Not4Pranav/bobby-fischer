'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { TOUR_STOPS, startTour } from '@/data/tour';
import TourBar from './TourBar';

const SearchDialog = dynamic(() => import('./SearchDialog'), { ssr: false });

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/biography', label: 'Biography' },
  { href: '/games', label: 'Games' },
  { href: '/world-championship', label: 'World Championship' },
  { href: '/laboratory', label: 'Chess Laboratory' },
  { href: '/openings', label: 'Openings' },
  { href: '/chess960', label: 'Chess960' },
  { href: '/archives', label: 'Archives' },
  { href: '/legacy', label: 'Legacy' },
  { href: '/record', label: 'Record' },
];

const MORE_NAV = [
  { href: '/events', label: 'Events' },
  { href: '/documents', label: 'Documents' },
  { href: '/masterclass', label: 'Masterclass' },
  { href: '/train', label: 'Guess the Move' },
  { href: '/ask', label: 'Ask the archive' },
  { href: '/atlas', label: 'Atlas' },
  { href: '/exhibition', label: 'Exhibition' },
  { href: '/styleguide', label: 'Styleguide' },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lightRoom, setLightRoom] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    window.setTimeout(() => searchButtonRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    try {
      if (window.localStorage.getItem('fischer-theme') === 'light') {
        document.documentElement.dataset.theme = 'light';
        setLightRoom(true);
      }
    } catch {
      // A blocked localStorage must not stop the page.
    }
  }, []);

  const toggleLightRoom = () => {
    const next = !lightRoom;
    setLightRoom(next);
    if (next) document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
    try {
      window.localStorage.setItem('fischer-theme', next ? 'light' : 'dark');
    } catch {
      // Ignore storage failures.
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      if (shortcut || (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey)) {
        event.preventDefault();
        setOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const background = Array.from(
      document.querySelectorAll('#main-content, .site-footer, .site-brand, .site-nav, .menu-button, .search-button'),
    );
    background.forEach((element) => element.setAttribute('inert', ''));
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
        return;
      }
      if (event.key !== 'Tab') return;
      const overlay = menuRef.current;
      if (!overlay) return;
      const focusable = Array.from(
        overlay.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ).filter((element) => element.tabIndex !== -1);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      background.forEach((element) => element.removeAttribute('inert'));
      window.removeEventListener('keydown', onKey);
    };
  }, [closeMenu, open]);

  return (
    <header className="site-header">
      <Link href="/" className="site-brand" aria-label="Bobby Fischer — Home">
        Bobby Fischer <span>Archive</span>
      </Link>
      <div className="header-right">
        <nav className="site-nav" aria-label="Main sections">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link${isActive(pathname, item.href) ? ' is-active' : ''}`}
              aria-current={isActive(pathname, item.href) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          ref={searchButtonRef}
          type="button"
          className="search-button"
          aria-label="Search the archive"
          onClick={() => setSearchOpen(true)}
        >
          Search
        </button>
        <button
          ref={triggerRef}
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(true)}
        >
          Index
        </button>
      </div>
      <AnimatePresence>
        {open ? (
          <motion.div
            ref={menuRef}
            className="menu-overlay"
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Sections"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="menu-top">
              <span className="eyebrow" style={{ margin: 0 }}>
                Index / {String(NAV.length).padStart(2, '0')} sections
              </span>
              <button ref={closeRef} type="button" className="menu-close" onClick={closeMenu}>
                Close
              </button>
            </div>
            <div className="menu-tools">
              <button
                type="button"
                className="menu-close"
                onClick={() => {
                  setOpen(false);
                  setSearchOpen(true);
                }}
              >
                Search the archive
              </button>
              <button
                type="button"
                className="menu-close"
                onClick={() => {
                  setOpen(false);
                  startTour();
                  router.push(TOUR_STOPS[0].href);
                }}
              >
                Start the guided tour
              </button>
              <button type="button" className="menu-close" onClick={toggleLightRoom} aria-pressed={lightRoom}>
                {lightRoom ? 'Use the dark archive' : 'Light reading room'}
              </button>
            </div>
            <ul className="menu-list">
              {NAV.map((item, index) => (
                <li key={item.href} className="menu-item">
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                  >
                    <span className="menu-index">{String(index + 1).padStart(2, '0')}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="eyebrow menu-more-heading" style={{ marginTop: 24 }}>
              More sections
            </p>
            <ul className="menu-list menu-list-more">
              {MORE_NAV.map((item, index) => (
                <li key={item.href} className="menu-item">
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                  >
                    <span className="menu-index">{String(NAV.length + index + 1).padStart(2, '0')}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {searchOpen ? <SearchDialog onClose={closeSearch} /> : null}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-mark">
          Bobby Fischer
          <span>The mind behind the 64 squares</span>
        </div>
        <p className="footer-note">
          An independent editorial archive, not affiliated with FIDE or Fischer’s estate. Historical claims carry
          sources; engine output is labelled separately. <Link href="/legacy#sources">Sources and method</Link>.{' '}
          <Link href="/documents">Documents</Link>. <Link href="/catalogue/bobby-fischer-archive.pdf">Exhibition catalogue (PDF)</Link>.{' '}
          <Link href="/es/">Edición en español</Link>. <a href="/?intro=1">Replay opening</a>.
        </p>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">{children}</main>
      <SiteFooter />
      <TourBar />
    </>
  );
}
