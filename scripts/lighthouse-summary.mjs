import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const dir = path.join(process.cwd(), '.lighthouseci');
if (!existsSync(dir)) {
  console.log('No .lighthouseci results found.');
  process.exit(0);
}

function metric(audits, id) {
  const audit = audits[id];
  if (!audit) return 'n/a';
  return audit.displayValue ?? String(audit.numericValue ?? 'n/a');
}

const files = readdirSync(dir).filter((name) => /^lhr-.*\.json$/.test(name));
for (const file of files) {
  let lhr;
  try {
    lhr = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
  } catch {
    continue;
  }
  const scores = Object.fromEntries(
    Object.entries(lhr.categories ?? {}).map(([key, value]) => [key, Math.round((value.score ?? 0) * 100)]),
  );
  const audits = lhr.audits ?? {};
  console.log(`\n${lhr.finalDisplayedUrl ?? lhr.requestedUrl}`);
  console.log(`  scores ${JSON.stringify(scores)}`);
  console.log(
    `  FCP ${metric(audits, 'first-contentful-paint')} · LCP ${metric(audits, 'largest-contentful-paint')} · TBT ${metric(audits, 'total-blocking-time')} · CLS ${metric(audits, 'cumulative-layout-shift')} · SI ${metric(audits, 'speed-index')}`,
  );
  if ((lhr.finalDisplayedUrl ?? '').includes('game-of-the-century')) {
    for (const id of ['largest-contentful-paint-element', 'layout-shifts', 'total-byte-weight', 'mainthread-work-breakdown', 'bootup-time', 'render-blocking-resources', 'unused-javascript']) {
      const audit = audits[id];
      if (!audit) continue;
      const items = audit.details?.items;
      console.log(`  audit ${id}: ${audit.displayValue ?? audit.numericValue ?? ''} ${items ? JSON.stringify(items).slice(0, 700) : ''}`);
    }
  }
}
