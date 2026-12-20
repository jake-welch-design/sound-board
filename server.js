import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = import.meta.dirname;
const SOUNDS = path.join(ROOT, 'sounds');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || 'localhost';

const isSound = (name) => !name.startsWith('.') && /\.mp3$/i.test(name);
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

// Scanned on every request, so new files show up on refresh.
async function getLibrary() {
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
        url: `/sounds/${encodeURIComponent(id)}/${encodeURIComponent(file)}`,
      })),
  })));
  return { categories, warning };
}

// Safari only plays audio from servers that support byte ranges.
async function sendSound(req, res, pathname) {
  const parts = pathname.split('/').slice(2).map(decodeURIComponent);
  const valid = parts.length === 2 && isSound(parts[1])
    && parts.every((p) => !p.startsWith('.') && !/[/\\\0]/.test(p));
  if (!valid) return sendText(res, 404, 'Not found');

  const file = path.join(SOUNDS, ...parts);
  const { size } = await stat(file);
  const headers = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };

  let start = 0;
  let end = size - 1;
  let status = 200;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(Number(range[2]), end);
    } else {
      start = Math.max(0, size - Number(range[2]));
    }
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` });
      return res.end();
    }
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }

  res.writeHead(status, { ...headers, 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD' || size === 0) return res.end();
  createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
}

function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(text);
}

const server = createServer(async (req, res) => {
  try {
    const pathname = req.url.split('?')[0];
    if (pathname === '/') {
      const html = await readFile(path.join(ROOT, 'public', 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(html);
    } else if (pathname === '/api/library') {
      const body = JSON.stringify(await getLibrary());
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(body);
    } else if (pathname.startsWith('/sounds/')) {
      await sendSound(req, res, pathname);
    } else {
      sendText(res, 404, 'Not found');
    }
  } catch (err) {
    if (res.headersSent) return res.destroy();
    if (err.code === 'ENOENT' || err instanceof URIError) return sendText(res, 404, 'Not found');
    console.error(err);
    sendText(res, 500, 'Server error');
  }
});

server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE'
    ? `Port ${PORT} is in use. Try: PORT=${PORT + 1} npm start`
    : err.message);
  process.exit(1);
});
server.listen(PORT, HOST, () => console.log(`Sound board: http://localhost:${PORT}`));
