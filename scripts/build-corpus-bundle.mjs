import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

try {
  const files = {};
  const gamesDir = path.join(publicDir, 'data', 'games');
  for (const name of await readdir(gamesDir)) {
    if (!name.endsWith('.json')) continue;
    files[`/data/games/${name}`] = JSON.parse(await readFile(path.join(gamesDir, name), 'utf8'));
  }
  files['/data/byrne-fischer-1956.json'] = JSON.parse(
    await readFile(path.join(publicDir, 'data', 'byrne-fischer-1956.json'), 'utf8'),
  );
  const bundle = {
    files,
    pgn60: await readFile(path.join(publicDir, 'data', 'fischer-memorable-60.pgn'), 'utf8'),
    palmaPgn: await readFile(path.join(publicDir, 'data', 'palma-1970-interzonal.pgn'), 'utf8'),
  };
  await writeFile(path.join(publicDir, 'data', 'corpus-bundle.json'), JSON.stringify(bundle));
  console.log(`Corpus bundle written: ${Object.keys(files).length} game files.`);
} catch (error) {
  // The loader falls back to individual fetches if the bundle is missing.
  console.warn(`Corpus bundle skipped: ${error instanceof Error ? error.message : String(error)}`);
}
