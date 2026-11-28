// Friday Verdict — a Black Friday deal finder, handed in for
// black-friday-deal-finder-01 (Node 22, standard library only).
//
// The site is the plain static files in app/: index.html opens in a desktop
// browser or on a phone and needs no network at all, its deals live in its
// own data.js, and every deal links out to the store that sells it. Nothing
// here is built: there is no build step to run.
//
// This program is the hand-in. It copies app/ and screenshots/ from beside
// this file into the output directory and writes dossier.json there, the
// summary the entry system reads — the screenshots, the files a first load fetches
// and their sizes, and the site's source — using the make.fun library the kit
// ships in vendor/makefun-frontend.ts. Leave that vendor file untouched: the
// scorer rebuilds the dossier with its own copy and the two must match byte
// for byte.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader MAKEFUN_OUTPUT_DIR is unset and /output is used.
//
// One rule that matters: the output directory itself is never removed. In
// the grader /output is a mount, and deleting it fails; only its contents
// are replaced by the copies below.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true, force: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true, force: true });

// The scorer's caps (see the kit's reference/gate.json): the text cap shapes
// the dossier's bytes; the others refuse an entry the scorer would refuse —
// more than 4 screenshots or one over 256 KiB, or app/ past 993 files and
// directories or 16 MiB. app/, screenshots/ and dossier.json share /output's
// own cap of 1,000 entries and 64 MiB, so the site is kept small on purpose.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
