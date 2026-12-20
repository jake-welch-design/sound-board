// Writes a static copy of the site to dist/ for GitHub Pages.
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, SOUNDS, getLibrary, isSound } from './library.js';

const DIST = path.join(ROOT, 'dist');

const { categories, warning } = await getLibrary();
if (warning) {
  console.error(warning);
  process.exit(1);
}

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST);
await cp(path.join(ROOT, 'public'), DIST, { recursive: true });
for (const { id, sounds } of categories) {
  if (!sounds.length) continue;
  await cp(path.join(SOUNDS, id), path.join(DIST, 'sounds', id), {
    recursive: true,
    filter: (src) => src === path.join(SOUNDS, id) || isSound(path.basename(src)),
  });
}
await writeFile(path.join(DIST, 'library.json'), JSON.stringify({ categories }));

const total = categories.reduce((n, c) => n + c.sounds.length, 0);
console.log(`Built dist/ with ${categories.length} categories and ${total} sounds.`);
