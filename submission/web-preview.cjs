// Run with Node.js from the downloaded jury kit or the source repository.
const { createServer } = require('node:http');
const { createReadStream, existsSync, readdirSync } = require('node:fs');
const { extname, join } = require('node:path');

const packaged = join(__dirname, 'site');
const root = existsSync(join(packaged, 'index.html')) ? packaged : join(__dirname, '..', 'dist');
if (!existsSync(join(root, 'index.html'))) {
  console.error('Рядом нужна папка site из архива. В репозитории сначала выполните npm run build:web.');
  process.exit(1);
}
const files = new Map();
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.ttf': 'font/ttf',
  '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

function index(directory, prefix) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    const url = prefix + '/' + entry.name;
    if (entry.isDirectory()) index(path, url);
    if (entry.isFile()) files.set(url, path);
  }
}
index(root, '');
const port = Number(process.env.PORT || 4173);
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost').pathname.replace(/\/$/, '') || '/index';
  const file = files.get(url) || files.get(url + '.html');
  if (!file) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
  if (req.method === 'HEAD') res.end();
  else createReadStream(file).pipe(res);
});
server.on('error', (error) => { console.error(error.message); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => console.log('SAPAR: http://127.0.0.1:' + port));
