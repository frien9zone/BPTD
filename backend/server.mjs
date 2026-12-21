import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const campaign = {
  recipient: 'БФ «Госпітальєри»',
  paymentProvider: 'monobank',
  donationUrl: 'https://send.monobank.ua/jar/44tvM9EUr5',
};

const frontend = new URL('../frontend/', import.meta.url);
const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/assets/medychna-dopomoha.webp', ['assets/medychna-dopomoha.webp', 'image/webp']],
]);

const staticFiles = new Map(await Promise.all(
  Array.from(assets, async ([route, [file, type]]) => [
    route, { type, body: await readFile(new URL(file, frontend)) },
  ]),
));

const server = createServer((request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('Content-Security-Policy', "default-src 'self'; base-uri 'none'; frame-ancestors 'none'");

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const path = request.url.split('?', 1)[0];

  if (path === '/api/campaign') {
    const { recipient, paymentProvider } = campaign;
    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
    }).end(JSON.stringify({ recipient, paymentProvider }));
    return;
  }

  if (path === '/donate') {
    response.writeHead(303, {
      Location: campaign.donationUrl,
      'Cache-Control': 'no-store',
    }).end();
    return;
  }

  const file = staticFiles.get(path);
  if (!file) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      .end('Сторінку не знайдено.');
    return;
  }

  response.writeHead(200, {
    'Content-Type': file.type,
    'Content-Length': file.body.length,
  }).end(file.body);
});

const port = Number(process.env.PORT ?? 3000);
server.listen(port, () => {
  console.log(`Сторінка донату доступна на http://localhost:${server.address().port}`);
});
