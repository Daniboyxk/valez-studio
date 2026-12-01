import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../dist', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
};

const server = http.createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : '.' + pathname;
    const file = path.resolve(root, relative);
    const type = types[path.extname(file)];
    if (!file.startsWith(root + path.sep) || !type) {
      response.writeHead(404).end('No encontrado');
      return;
    }

    const body = await readFile(file);
    response.writeHead(200, {'Content-Type': type});
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(404).end('No encontrado');
  }
});

server.listen(4173, '127.0.0.1', () => console.log('Local: http://127.0.0.1:4173'));
