// THE WORLD TODAY — the world's news of Thursday, November 26, 2026 on one newspaper front page.
// Node 22, standard library only, no network. build.mjs lays the page out from news.json and renders it
// once into entry.png, which is committed; this program writes those same bytes to /output/entry.png,
// so every run produces an identical image.
//
// Locally, MAKEFUN_OUTPUT_DIR stands in for /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const LIMIT_BYTES = 1024 * 1024; // 1 MiB
const LIMIT_PX = 1024;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const image = readFileSync(new URL('./entry.png', import.meta.url));

// Refuse to write anything the gate would reject.
if (!image.subarray(0, 8).equals(PNG_MAGIC)) throw new Error('entry.png is not a PNG file');
if (image.length > LIMIT_BYTES) throw new Error(`entry.png has ${image.length} bytes; the limit is ${LIMIT_BYTES}`);
const w = image.readUInt32BE(16);
const h = image.readUInt32BE(20);
if (w > LIMIT_PX || h > LIMIT_PX) throw new Error(`entry.png is ${w}x${h}; the limit is ${LIMIT_PX}x${LIMIT_PX}`);

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(dir, { recursive: true });
// World-readable: the grader collects /output as a different user.
writeFileSync(join(dir, 'entry.png'), image, { mode: 0o644 });
