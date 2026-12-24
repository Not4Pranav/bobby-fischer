import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ZIP_PATH = path.join(ROOT, 'sources', 'pgnmentor', 'Fischer.zip');
const PGN_PATH = path.join(ROOT, 'sources', 'pgnmentor', 'Fischer.pgn');

async function main() {
  let zip;
  try {
    zip = await readFile(ZIP_PATH);
  } catch {
    console.log('No sources/pgnmentor/Fischer.zip found; nothing to unpack.');
    return;
  }
  const entries = unzipSync(new Uint8Array(zip));
  const decoder = new TextDecoder();
  const pgns = Object.entries(entries)
    .filter(([name]) => name.toLowerCase().endsWith('.pgn'))
    .map(([name, bytes]) => ({ name, text: decoder.decode(bytes).replace(/^\uFEFF/, '').trim() }))
    .filter((entry) => entry.text.length > 0);
  if (pgns.length === 0) {
    throw new Error('The zip contains no .pgn entries.');
  }
  const combined = pgns.map((entry) => entry.text).join('\n\n') + '\n';
  await writeFile(PGN_PATH, combined, 'utf8');
  console.log(`Wrote ${PGN_PATH} from ${pgns.length} zip entries (${pgns.map((entry) => entry.name).join(', ')}), ${combined.length} characters.`);
  await rm(ZIP_PATH);
  console.log('Removed sources/pgnmentor/Fischer.zip (preview publishing rejects .zip files).');
}

main().catch((error) => {
  console.error(`unpack-source failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
  process.exit(1);
});
