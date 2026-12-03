import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const port = Number(process.argv[2] ?? 4173);
const files = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['style.css', 'text/css; charset=utf-8'],
  ['game.js', 'text/javascript; charset=utf-8'],
  ['chart.js', 'text/javascript; charset=utf-8'],
  ['stage.js', 'text/javascript; charset=utf-8'],
  ['level.js', 'text/javascript; charset=utf-8'],
  ['actors.js', 'text/javascript; charset=utf-8'],
  ['audio-tuning/illit-fm-pure-synth-piano-ending.mp3', 'audio/mpeg'],
]);

function audioRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return start <= end ? { start, end } : null;
}

const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  const type = files.get(file);
  if (!type || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }

  try {
    const content = await readFile(new URL(file, import.meta.url));
    const headers = { 'Content-Type': type, 'Cache-Control': 'no-store', 'Content-Length': content.length };
    if (type === 'audio/mpeg') {
      headers['Accept-Ranges'] = 'bytes';
      if (req.headers.range) {
        const range = audioRange(req.headers.range, content.length);
        if (!range) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + content.length }).end();
          return;
        }
        const segment = content.subarray(range.start, range.end + 1);
        headers['Content-Length'] = segment.length;
        headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + content.length;
        res.writeHead(206, headers).end(req.method === 'HEAD' ? undefined : segment);
        return;
      }
    }
    res.writeHead(200, headers).end(req.method === 'HEAD' ? undefined : content);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
});
server.on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
