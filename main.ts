// TruePrice Black Friday — the hand-in program (Node 22, standard library only).
//
// What it does, in order:
//   1. Guards the hand-in against the scorer's own caps before anything is copied: at most 4 screenshots,
//      each at most 256 KiB, and app/ holding at most 993 entries and 16 MiB. A breach stops the run with
//      the offending file named, instead of producing an entry the gate would refuse.
//   2. Copies app/ (the static deal finder: index.html, the deal data, the views, the styles) and
//      screenshots/ (the maker's own renders of the site) into the output directory.
//   3. Writes dossier.json with the kit's vendored buildDossier, byte for byte what the scorer rebuilds,
//      and prints a one-line summary of what was handed in.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const SHOT_MAX = 4;
const SHOT_MAX_BYTES = 262144;
const APP_MAX_ENTRIES = 993;
const APP_MAX_BYTES = 16777216;

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function walk(dir) {
  const found = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) found.push(...walk(path));
    else found.push(path);
  }
  return found;
}

function guardShots(dir) {
  if (!existsSync(dir)) throw new Error('screenshots/ is missing: the entry needs 3 or 4 renders of the site');
  const shots = readdirSync(dir).filter((name) => !name.startsWith('.'));
  if (shots.length < 3 || shots.length > SHOT_MAX) {
    throw new Error(`screenshots/ holds ${shots.length} files; the gate takes 3 to ${SHOT_MAX}`);
  }
  for (const name of shots) {
    const size = statSync(join(dir, name)).size;
    if (size > SHOT_MAX_BYTES) throw new Error(`screenshots/${name} is ${size} bytes; the cap is ${SHOT_MAX_BYTES}`);
  }
  return shots;
}

function guardApp(dir) {
  const files = walk(dir);
  const bytes = files.reduce((sum, path) => sum + statSync(path).size, 0);
  if (files.length > APP_MAX_ENTRIES) throw new Error(`app/ holds ${files.length} files; the cap is ${APP_MAX_ENTRIES}`);
  if (bytes > APP_MAX_BYTES) throw new Error(`app/ is ${bytes} bytes; the cap is ${APP_MAX_BYTES}`);
  return { files: files.length, bytes };
}

const shots = guardShots(join(here, 'screenshots'));
const appStats = guardApp(join(here, 'app'));

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: SHOT_MAX, max_bytes: SHOT_MAX_BYTES },
    app_max_files: APP_MAX_ENTRIES,
    app_max_bytes: APP_MAX_BYTES,
  }),
);

console.log(`handed in: app/ ${appStats.files} files, ${appStats.bytes} bytes; ${shots.length} screenshots; dossier.json written to ${out}`);
