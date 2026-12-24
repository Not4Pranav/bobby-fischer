'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

interface RuntimeConfig {
  siteUrl?: string;
  sentryDsn?: string;
  goatcounterCode?: string;
  askEnabled?: boolean;
}

declare global {
  interface Window {
    goatcounter?: { count?: (options: { path: string; title?: string }) => void; no_onload?: boolean };
    __sentryInitialised?: boolean;
  }
}

let configPromise: Promise<RuntimeConfig | null> | null = null;

function loadConfig(): Promise<RuntimeConfig | null> {
  if (!configPromise) {
    configPromise = fetch('/api/config', { cache: 'no-store' })
      .then(async (response) => (response.ok ? ((await response.json()) as RuntimeConfig) : null))
      .catch(() => null);
  }
  return configPromise;
}

/**
 * Runtime-only services that stay off when their configuration is missing:
 * Sentry error monitoring, cookieless GoatCounter analytics and the service
 * worker that makes the archive readable offline.
 */
export default function RuntimeServices() {
  const pathname = usePathname();
  const firstPath = useRef(true);

  useEffect(() => {
    let cancelled = false;
    loadConfig().then(async (config) => {
      if (!config || cancelled) return;
      if (config.sentryDsn && !window.__sentryInitialised) {
        window.__sentryInitialised = true;
        try {
          const Sentry = await import('@sentry/browser');
          Sentry.init({
            dsn: config.sentryDsn,
            tracesSampleRate: 0.1,
            sendDefaultPii: false,
            environment: window.location.hostname.endsWith('freemilk.app') ? 'freemilk' : 'production',
          });
        } catch {
          // Monitoring must never break the page.
        }
      }
      if (config.goatcounterCode) {
        window.goatcounter = window.goatcounter ?? {};
        if (!document.querySelector('script[data-goatcounter]')) {
          const script = document.createElement('script');
          script.async = true;
          script.src = 'https://gc.zgo.at/count.js';
          script.setAttribute('data-goatcounter', `https://${config.goatcounterCode}.goatcounter.com/count`);
          document.head.appendChild(script);
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
    } else if (window.goatcounter?.count) {
      window.goatcounter.count({ path: `${window.location.pathname}${window.location.search}`.replace(/[#?].*$/, (match) => (match.startsWith('?') ? match : '')) });
    }
    loadConfig().then((config) => {
      if (config?.sentryDsn && window.__sentryInitialised) {
        import('@sentry/browser')
          .then((Sentry) => Sentry.setTag('route', pathname))
          .catch(() => undefined);
      }
    });
  }, [pathname]);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
    return () => window.removeEventListener('load', register);
  }, []);

  return null;
}
