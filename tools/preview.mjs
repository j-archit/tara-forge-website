import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { resolve, sep, extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function startPreview({ root = resolve('out'), port = 3000 } = {}) {
  const directory = await realpath(root).catch(() => { throw new Error('Build the site first: npm run build'); });
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
  const server = createServer(async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }).end(); return; }
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      let file = resolve(directory, `.${pathname}`);
      const within = path => path === directory || path.startsWith(directory + sep);
      if (!within(file)) { response.writeHead(403).end(); return; }
      if ((await stat(file)).isDirectory()) {
        if (!pathname.endsWith('/')) { response.writeHead(308, { Location: pathname + '/' }).end(); return; }
        file = join(file, 'index.html');
      }
      file = await realpath(file);
      if (!within(file)) { response.writeHead(403).end(); return; }
      const bytes = await readFile(file);
      response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Content-Length': bytes.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      response.end(request.method === 'HEAD' ? undefined : bytes);
    } catch { response.writeHead(404).end('Not found'); }
  });
  await new Promise((accept, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', accept); });
  return server;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const port = Number(args[0] === '--port' || args[0] === '-p' ? args[1] : process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) { console.error('Use --port with a number from 1 to 65535.'); process.exitCode = 1; }
  else try { await startPreview({ port }); console.log(`Static website preview: http://127.0.0.1:${port}`); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
