// Generates smaller width variants of the homepage hero photos.
// The hero is full-bleed, so a phone only ever needs ~640px of width but was
// being served the full 1672px file. These variants let the browser pick.
//
// Run with: node scripts/generate-hero-variants.mjs
//
// This is a local authoring tool, not part of the build. Its output is committed to public/,
// so a deployment never runs it. It imports sharp, which is not a declared dependency - it
// arrives with next's own install. If that ever stops being true, `npm i -D sharp` first.
// Output: public/<name>-<width>w.webp, committed alongside the originals.
import sharp from 'sharp';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SOURCES = [
  'revision-home-pickup-optimized.webp',
  'executive-people-carrier.webp',
  'revision-accessible-arrival-optimized.webp',
  'revision-fleet-lineup-optimized.webp',
];
const WIDTHS = [640, 960, 1280];
const PUBLIC = 'public';

for (const file of SOURCES) {
  const src = join(PUBLIC, file);
  const base = file.replace(/\.webp$/, '');
  const { width: srcWidth } = await sharp(src).metadata();
  console.log(`${file}  ${srcWidth}px  ${statSync(src).size}B`);
  for (const w of WIDTHS) {
    if (w >= srcWidth) { console.log(`  ${w}w  skipped (not smaller than source)`); continue; }
    const out = join(PUBLIC, `${base}-${w}w.webp`);
    await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72, effort: 6 }).toFile(out);
    console.log(`  ${w}w  ${statSync(out).size}B  ->  ${base}-${w}w.webp`);
  }
}
