import http from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(ROOT, 'out');
const PORT = Number(process.env.PORT ?? 8080);
const HOST = '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.stl': 'model/stl',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.pdf': 'application/pdf',
  '.map': 'application/json; charset=utf-8',
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.mjs', '.json', '.txt', '.svg', '.xml', '.webmanifest']);

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  res.end(payload);
}

function publicConfig() {
  return {
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://bobby-fischer.freemilk.app',
    sentryDsn: process.env.SENTRY_DSN ?? '',
    goatcounterCode: process.env.GOATCOUNTER_CODE ?? '',
    askEnabled: Boolean(process.env.ANTHROPIC_API_KEY),
  };
}

// ---------------------------------------------------------------------------
// Ask the archive: BM25 over the generated ask index, then one grounded call.
// ---------------------------------------------------------------------------

let askIndex = [];
try {
  askIndex = JSON.parse(readFileSync(path.join(OUT_DIR, 'data', 'archive', 'ask-index.json'), 'utf8'));
  if (!Array.isArray(askIndex)) askIndex = [];
} catch {
  askIndex = [];
}

const STOPWORDS = new Set(
  'a an and are as at be been but by did do does for from had has have he her him his how i in into is it its was were what when where which who whom why will with you your about after before can could should would of on or the this that these those to not no'.split(
    ' ',
  ),
);

function tokenize(text) {
  return (String(text).toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(
    (token) => token.length > 1 && !STOPWORDS.has(token),
  );
}

const documents = askIndex.map((chunk) => {
  const tokens = tokenize(`${chunk.title} ${chunk.text}`);
  const frequencies = new Map();
  for (const token of tokens) frequencies.set(token, (frequencies.get(token) ?? 0) + 1);
  return { chunk, frequencies, length: tokens.length };
});
const documentFrequencies = new Map();
for (const document of documents) {
  for (const term of document.frequencies.keys()) {
    documentFrequencies.set(term, (documentFrequencies.get(term) ?? 0) + 1);
  }
}
const averageLength =
  documents.length > 0 ? documents.reduce((total, document) => total + document.length, 0) / documents.length : 1;

function retrieve(question, limit = 6) {
  const terms = tokenize(question);
  if (terms.length === 0 || documents.length === 0) return [];
  const k1 = 1.5;
  const b = 0.75;
  const scored = [];
  for (const document of documents) {
    let score = 0;
    for (const term of new Set(terms)) {
      const frequency = document.frequencies.get(term) ?? 0;
      if (!frequency) continue;
      const matching = documentFrequencies.get(term) ?? 0;
      const idf = Math.log(1 + (documents.length - matching + 0.5) / (matching + 0.5));
      score += idf * ((frequency * (k1 + 1)) / (frequency + k1 * (1 - b + (b * document.length) / averageLength)));
    }
    if (score > 0) scored.push({ chunk: document.chunk, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

const ASK_SYSTEM_PROMPT = [
  'You are the research assistant for an independent, source-checked archive about Bobby Fischer’s chess career.',
  'Answer ONLY from the archive passages in the user message. Do not use outside knowledge or guess.',
  'Every factual claim must carry the bracketed number of the passage that supports it, for example [1] or [2][3].',
  'If the passages do not contain enough evidence to answer, say so plainly in one sentence and stop.',
  'Never invent games, scores, dates, quotations, documents or private thoughts.',
  'Keep the answer short: at most five sentences, plain prose, no markdown headings or lists.',
  'If a question is not about chess, Fischer, or this archive, say that you can only answer from the archive.',
].join(' ');

const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 12, hits: new Map() };

function rateLimited(ip) {
  const now = Date.now();
  const recent = (RATE_LIMIT.hits.get(ip) ?? []).filter((time) => now - time < RATE_LIMIT.windowMs);
  if (recent.length >= RATE_LIMIT.max) {
    RATE_LIMIT.hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  RATE_LIMIT.hits.set(ip, recent);
  return false;
}

function readBody(req, limit = 8192) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleAsk(req, res) {
  if (!process.env.ANTHROPIC_API_KEY) {
    sendJson(res, 503, {
      error: 'missing_key',
      message:
        'Ask the archive is not switched on yet. Add the ANTHROPIC_API_KEY key in FreeMilk, then reload this page.',
    });
    return;
  }
  if (documents.length === 0) {
    sendJson(res, 503, {
      error: 'no_index',
      message: 'The archive index has not been built yet. Run the build and try again.',
    });
    return;
  }
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress) ?? 'unknown';
  if (rateLimited(ip)) {
    sendJson(res, 429, {
      error: 'rate_limited',
      message: 'You have asked several questions in a short time. Wait a few minutes and try again.',
    });
    return;
  }

  let raw;
  try {
    raw = await readBody(req);
  } catch {
    sendJson(res, 413, { error: 'too_large', message: 'The question is too long. Keep it under 500 characters.' });
    return;
  }
  let body;
  try {
    body = JSON.parse(raw || '{}');
  } catch {
    sendJson(res, 400, { error: 'bad_json', message: 'Send a JSON body like {"question": "..."}.' });
    return;
  }
  const question = String(body?.question ?? '').replace(/\s+/g, ' ').trim();
  if (question.length < 3 || question.length > 500) {
    sendJson(res, 400, {
      error: 'bad_question',
      message: 'Ask a question between 3 and 500 characters long.',
    });
    return;
  }

  const passages = retrieve(question, 6);
  if (passages.length === 0 || passages[0].score < 0.4) {
    sendJson(res, 200, {
      grounded: false,
      answer: 'I could not find anything about that in the archive. Try naming the opponent, event, year or opening.',
      sources: [],
    });
    return;
  }

  const context = passages
    .map((passage, index) => `[${index + 1}] ${passage.chunk.title}\n${String(passage.chunk.text).slice(0, 1400)}`)
    .join('\n\n');

  try {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 1500,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      thinking: { type: 'adaptive' },
      output_config: { effort: 'low' },
      system: ASK_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Archive passages:\n\n${context}\n\nQuestion: ${question}`,
        },
      ],
    });
    const sources = passages.map((passage, index) => ({
      n: index + 1,
      title: passage.chunk.title,
      href: passage.chunk.href,
      kind: passage.chunk.kind,
    }));
    if (response.stop_reason === 'refusal') {
      sendJson(res, 200, {
        grounded: false,
        answer:
          'The model declined to answer that question. Try asking about a specific game, event, opening or period in the archive.',
        sources,
        refusal: true,
      });
      return;
    }
    const answer = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .trim();
    if (!answer) {
      sendJson(res, 502, {
        error: 'empty_answer',
        message: 'The answer came back empty. Try rephrasing the question.',
      });
      return;
    }
    sendJson(res, 200, { grounded: true, answer, sources });
  } catch (error) {
    const status = typeof error?.status === 'number' ? error.status : 0;
    if (status === 401 || status === 403) {
      sendJson(res, 502, {
        error: 'bad_key',
        message: 'The Anthropic API key was rejected. Check the ANTHROPIC_API_KEY value in FreeMilk.',
      });
      return;
    }
    if (status === 429) {
      sendJson(res, 503, {
        error: 'busy',
        message: 'The answering service is busy right now. Try again in a minute.',
      });
      return;
    }
    console.error('Ask the archive failed:', error);
    sendJson(res, 502, {
      error: 'upstream',
      message: 'The answering service could not be reached. Try again in a moment.',
    });
  }
}

// ---------------------------------------------------------------------------
// Static export serving
// ---------------------------------------------------------------------------

function securityHeaders(res) {
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
  res.setHeader('x-frame-options', 'SAMEORIGIN');
  res.setHeader('permissions-policy', 'camera=(), microphone=(), geolocation=()');
}

function resolveFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return { status: 400 };
  }
  if (decoded.includes('\0')) return { status: 400 };
  const relative = decoded.replace(/^\/+/, '');
  const resolved = path.resolve(OUT_DIR, relative);
  if (resolved !== OUT_DIR && !resolved.startsWith(`${OUT_DIR}${path.sep}`)) return { status: 403 };

  const candidates = [];
  if (existsSync(resolved)) {
    const stats = statSync(resolved);
    if (stats.isDirectory()) candidates.push(path.join(resolved, 'index.html'), path.join(resolved, 'index.txt'));
    else candidates.push(resolved);
  } else {
    candidates.push(`${resolved}.html`, path.join(resolved, 'index.html'), `${resolved}.txt`);
  }
  for (const candidate of candidates) {
    if (candidate.startsWith(OUT_DIR) && existsSync(candidate) && statSync(candidate).isFile()) return { status: 200, file: candidate };
  }
  return { status: 404 };
}

function serveStatic(req, res, pathname) {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD' });
    res.end('Method not allowed');
    return;
  }
  const result = resolveFile(pathname);
  if (result.status !== 200 || !result.file) {
    const notFound = path.join(OUT_DIR, '404.html');
    securityHeaders(res);
    res.statusCode = result.status === 404 ? 404 : result.status;
    res.setHeader('content-type', result.status === 404 ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8');
    if (result.status === 404 && existsSync(notFound)) {
      if (method === 'HEAD') {
        res.end();
        return;
      }
      createReadStream(notFound).pipe(res);
    } else {
      res.end(result.status === 404 ? 'Not found' : result.status === 403 ? 'Forbidden' : 'Bad request');
    }
    return;
  }

  const file = result.file;
  const extension = path.extname(file).toLowerCase();
  const stats = statSync(file);
  const headers = {
    'content-type': MIME[extension] ?? 'application/octet-stream',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
  };
  if (file.includes(`${path.sep}_next${path.sep}static${path.sep}`)) {
    headers['cache-control'] = 'public, max-age=31536000, immutable';
  } else if (extension === '.html' || extension === '.txt') {
    headers['cache-control'] = 'no-cache';
  } else if (file.includes(`${path.sep}data${path.sep}`)) {
    headers['cache-control'] = 'public, max-age=300, must-revalidate';
  } else {
    headers['cache-control'] = 'public, max-age=86400';
  }

  const compress =
    COMPRESSIBLE.has(extension) && stats.size > 1024 && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''));
  if (compress) headers['content-encoding'] = 'gzip';
  else headers['content-length'] = String(stats.size);
  if (compress) headers.vary = 'Accept-Encoding';
  res.writeHead(200, headers);
  if (method === 'HEAD') {
    res.end();
    return;
  }
  const stream = createReadStream(file);
  stream.on('error', () => res.destroy());
  if (compress) stream.pipe(createGzip()).pipe(res);
  else stream.pipe(res);
}

const server = http.createServer((req, res) => {
  let url;
  try {
    url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  } catch {
    sendJson(res, 400, { error: 'bad_url' });
    return;
  }
  const pathname = url.pathname;

  if (pathname === '/api/config' && req.method === 'GET') {
    sendJson(res, 200, publicConfig());
    return;
  }
  if (pathname === '/api/ask') {
    if (req.method !== 'POST') {
      res.writeHead(405, { allow: 'POST' });
      res.end('Method not allowed');
      return;
    }
    handleAsk(req, res).catch((error) => {
      console.error('Ask handler crashed:', error);
      if (!res.headersSent) sendJson(res, 500, { error: 'server', message: 'Something went wrong on the server.' });
      else res.end();
    });
    return;
  }
  if (pathname === '/sw.js') {
    // The generated service worker must always be served from the root.
    const result = resolveFile('/sw.js');
    if (result.status === 200 && result.file) {
      res.setHeader('content-type', 'text/javascript; charset=utf-8');
      res.setHeader('cache-control', 'no-cache');
      res.setHeader('service-worker-allowed', '/');
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      createReadStream(result.file).pipe(res);
      return;
    }
  }
  securityHeaders(res);
  serveStatic(req, res, pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`Bobby Fischer archive listening on http://${HOST}:${PORT}`);
});

process.on('SIGTERM', () => server.close(() => process.exit(0)));
process.on('SIGINT', () => server.close(() => process.exit(0)));
