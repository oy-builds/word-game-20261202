// Anagram Heist — the hand-in program (Node 22, standard library only).
// It copies this directory's game/ and screenshots/ to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun dossier library. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (reference/gate.json): text_max_bytes shapes the
// dossier's bytes; the rest refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier written: ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const line of findRefusals(out)) console.error(`  ${line}`);
  process.exitCode = 1;
}

/** Walk /output the way buildDossier does and name every cap it breaks. */
function findRefusals(dir: string): string[] {
  const found: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');

  // game/: plain files and directories only, within the caps.
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  const stack: string[] = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    let listing;
    try {
      listing = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
    } catch {
      found.push(`dossier: game/${rel} cannot be read`);
      continue;
    }
    for (const entry of listing) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      entries += 1;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) {
        found.push(`dossier cap: game/${path} is a path of ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(caps.game_path_max_bytes)})`);
      }
      const st = lstatSync(join(gameDir, path));
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) bytes += st.size;
      else found.push(`dossier: game/${path} is not a plain file`);
    }
  }
  if (entries > caps.game_max_files) found.push(`dossier cap: game/ has ${fmt(entries)} files and directories (max ${fmt(caps.game_max_files)})`);
  if (bytes > caps.game_max_bytes) found.push(`dossier cap: game/ is ${fmt(bytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
  try {
    const indexBytes = lstatSync(join(gameDir, 'index.html')).size;
    if (indexBytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  } catch {
    found.push('dossier: game/index.html is missing');
  }

  // screenshots/: 3 to 4 images, each within its caps, PNG or JPEG by magic bytes.
  const shotsDir = join(dir, 'screenshots');
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
  } catch {
    found.push('dossier: screenshots/ is missing');
  }
  if (shots.length > caps.screenshots.max) found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${caps.screenshots.max})`);
  if (shots.length > 0 && shots.length < 3) found.push(`dossier: screenshots/ has ${shots.length} images, the gate wants 3 to 4`);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    const path = join(shotsDir, name);
    const size = lstatSync(path).size;
    if (size > caps.screenshots.max_bytes) found.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(caps.screenshots.max_bytes)})`);
    const head = readFileSync(path).subarray(0, 8);
    const isPng = head.equals(pngMagic);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
  }
  // dossier.json itself: the gate caps it at 1.5 MiB.
  try {
    const dossierBytes = lstatSync(join(dir, 'dossier.json')).size;
    if (dossierBytes > 1572864) found.push(`dossier cap: dossier.json is ${fmt(dossierBytes)} bytes (max 1,572,864)`);
  } catch {
    // No dossier yet: buildDossier's own error above already says why.
  }
  return found;
}
