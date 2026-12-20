import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export const ROOT = import.meta.dirname;
export const SOUNDS = path.join(ROOT, 'sounds');

export const isSound = (name) => !name.startsWith('.') && /\.mp3$/i.test(name);
const toTitle = (name) => name.replace(/_+/g, ' ').trim();
const compare = new Intl.Collator('en', { numeric: true }).compare;

async function readNames() {
  try {
    const names = JSON.parse(await readFile(path.join(ROOT, 'categories.json'), 'utf8'));
    if (!names || typeof names !== 'object' || Array.isArray(names)) {
      throw new Error('expected an object of "folder": "Name" pairs');
    }
    // macOS may store accented file names in a different Unicode form than typed text.
    const entries = Object.entries(names).map(([k, v]) => [k.normalize(), String(v)]);
    return { names: new Map(entries) };
  } catch (err) {
    if (err.code === 'ENOENT') return { names: new Map() };
    return { names: new Map(), warning: `categories.json could not be read: ${err.message}` };
  }
}

// URLs are relative because GitHub Pages serves the site from /<repo>/.
export async function getLibrary() {
  const { names, warning } = await readNames();
  const order = [...names.keys()];
  const rank = (id) => {
    const i = order.indexOf(id.normalize());
    return i < 0 ? Infinity : i;
  };

  const folders = (await readdir(SOUNDS, { withFileTypes: true }))
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort((a, b) => (rank(a) === rank(b) ? compare(a, b) : rank(a) - rank(b)));

  const categories = await Promise.all(folders.map(async (id) => ({
    id,
    name: names.get(id.normalize()) || toTitle(id),
    sounds: (await readdir(path.join(SOUNDS, id)))
      .filter(isSound)
      .sort(compare)
      .map((file) => ({
        title: toTitle(file.slice(0, -4)),
        url: `sounds/${encodeURIComponent(id)}/${encodeURIComponent(file)}`,
      })),
  })));
  return { categories, warning };
}
