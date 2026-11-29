// news-image-20261129: "The World in One Day" — Sunday 29 November 2026.
//
// The entry image (entry.png, drawn in this repository by draw-a.mjs from the
// day's verified news) is copied to the grader's output directory. Node 22,
// standard library only, no network, fully deterministic: the same input bytes
// are written on every run.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Gate limits the image must respect (checked here and reported on stderr):
// at most 1 MiB, at most 1024 x 1024 pixels, a whole PNG.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = resolve(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const destPath = join(outDir, 'entry.png');

if (!existsSync(sourcePath)) {
  console.error(`main.ts: ${sourcePath} is missing, nothing to copy`);
  process.exit(1);
}

const image = readFileSync(sourcePath);
const problems = checkImage(image);
if (problems.length > 0) {
  for (const p of problems) console.error(`main.ts: entry.png fails the gate: ${p}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(destPath, image);

// Read the copy back: a truncated or altered write must fail loudly here,
// not surface later as a broken entry in the grader.
const written = readFileSync(destPath);
if (!written.equals(image)) {
  console.error(`main.ts: ${destPath} does not match entry.png after writing`);
  process.exit(1);
}
console.error(`main.ts: wrote ${destPath} (${image.length} bytes, ${pngSize(image).width}x${pngSize(image).height})`);

// ---- gate checks ---------------------------------------------------------

// Returns every gate limit the buffer breaks, as plain strings.
function checkImage(bytes: Buffer): string[] {
  const found: string[] = [];
  if (bytes.length > MAX_BYTES) {
    found.push(`${bytes.length.toLocaleString('en-US')} bytes exceeds the 1 MiB cap`);
  }
  const size = pngSize(bytes);
  if (size === null) {
    found.push('not a PNG (bad signature or truncated IHDR)');
  } else if (size.width > MAX_SIDE || size.height > MAX_SIDE) {
    found.push(`${size.width}x${size.height} pixels exceeds the ${MAX_SIDE}x${MAX_SIDE} cap`);
  } else if (size.width < 1 || size.height < 1) {
    found.push(`${size.width}x${size.height} pixels is not a real size`);
  }
  return found;
}

// Width and height from a PNG's IHDR chunk, or null when the bytes are not a
// PNG at all. Only the first 24 bytes are read.
function pngSize(bytes: Buffer): { width: number; height: number } | null {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24) return null;
  if (!signature.every((v, i) => bytes[i] === v)) return null;
  if (bytes.toString('ascii', 12, 16) !== 'IHDR') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}
