import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createAppServer } from '../server.mjs';

let server, origin;
before(async () => {
  server = createAppServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
});

test('canonical page serves COP COIN branding and local styles', async () => {
  const response = await fetch(`${origin}/luckyloopcasino/`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>COP COIN<\/title>/);
  assert.match(html, /href="styles.css"/);
  assert.match(html, /href="wallet.css"/);
  assert.match(html, /rel="modulepreload" href="bootstrap\.js"/);
  assert.match(html, /import\('\.\/bootstrap\.js'\)\.then/);
  assert.doesNotMatch(html, /<style>/);
});

test('root and old entry links redirect to the branded path with query intact', async () => {
  for (const entry of ['/', '/atomic-design/', '/atomic-design/index.html', '/luckyloopcasino',
    '/luckyloop-casino', '/luckyloop-casino/', '/luckyloop-casino/index.html']) {
    const response = await fetch(`${origin}${entry}?review=1`, { redirect: 'manual' });
    assert.equal(response.status, 308);
    assert.equal(response.headers.get('location'), '/luckyloopcasino/?review=1');
  }
});

test('legacy asset links point at the same current app', async () => {
  for (const entry of ['/atomic-design/app.js', '/luckyloop-casino/app.js']) {
    const response = await fetch(origin + entry, { redirect: 'manual' });
    assert.equal(response.status, 308);
    assert.equal(response.headers.get('location'), '/luckyloopcasino/app.js');
  }
});

test('application assets and PWA files have correct types and caching headers', async () => {
  for (const [file, type] of [['bootstrap.js', 'text/javascript'], ['app.js', 'text/javascript'], ['styles.css', 'text/css'],
    ['assets/providers/netent.svg', 'image/svg+xml'], ['assets/hero/picks-art.webp', 'image/webp'],
    ['assets/games/hacksaw-reviewed/hacksaw-1434.avif', 'image/avif'],
    ['assets/fonts/poppins-700-latin.woff2', 'font/woff2'],
    ['manifest.webmanifest', 'application/manifest+json'], ['sw.js', 'text/javascript'],
    ['offline.html', 'text/html'], ['assets/brand/app-icons/apple-touch-icon.png', 'image/png']]) {
    const response = await fetch(`${origin}/luckyloopcasino/${file}`);
    assert.equal(response.status, 200, file);
    assert.ok(response.headers.get('content-type').startsWith(type), file);
    assert.equal(response.headers.get('cache-control'), 'no-cache', file);
    assert.ok(response.headers.get('etag'), file);
    if (type === 'font/woff2') {
      const bytes = Buffer.from(await response.arrayBuffer());
      assert.equal(bytes.subarray(0, 4).toString(), 'wOF2');
    }
  }
  const response = await fetch(`${origin}/luckyloopcasino/app.js`, { method: 'HEAD' });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), '');
});

test('compressed text negotiates gzip, revalidates without a body and keeps GET and HEAD consistent', async () => {
  const url = origin + '/luckyloopcasino/app.js';
  const gzipped = await fetch(url, { headers: { 'Accept-Encoding': 'gzip' } });
  assert.equal(gzipped.headers.get('content-encoding'), 'gzip');
  assert.equal(gzipped.headers.get('vary'), 'Accept-Encoding');
  const bytes = await gzipped.arrayBuffer();
  assert.ok(bytes.byteLength > Number(gzipped.headers.get('content-length')));
  const head = await fetch(url, { method: 'HEAD', headers: { 'Accept-Encoding': 'gzip' } });
  for (const key of ['etag', 'content-length', 'content-type', 'content-encoding', 'vary']) {
    assert.equal(head.headers.get(key), gzipped.headers.get(key), key);
  }
  assert.equal(await head.text(), '');
  const identity = await fetch(url, { headers: { 'Accept-Encoding': 'gzip;q=0, *;q=1' } });
  assert.equal(identity.headers.get('content-encoding'), null);
  assert.equal(identity.headers.get('etag'), head.headers.get('etag'));
  assert.equal(Number(identity.headers.get('content-length')), bytes.byteLength);
  const reused = await fetch(url, { headers: { 'If-None-Match': '"other", ' + head.headers.get('etag').slice(2) } });
  assert.equal(reused.status, 304);
  assert.equal(reused.headers.get('etag'), head.headers.get('etag'));
  assert.equal(await reused.text(), '');
  const artwork = await fetch(origin + '/luckyloopcasino/assets/brand/cop-coin-beacons.webp');
  assert.equal(artwork.headers.get('content-encoding'), null);
});

test('preview assets take precedence, validate by content, and leave private account responses alone', async t => {
  let entry = Buffer.from('<title>A</title>');
  const chunk = Buffer.from('export default 1');
  const local = createAppServer({
    previewAssets: { get: async name => name === 'index.html' ? entry : name === 'lazy-app-ABCD1234.js' ? chunk : null },
    accountApi: { handle: () => false }
  });
  await new Promise(resolve => local.listen(0, '127.0.0.1', resolve));
  t.after(() => { local.closeAllConnections(); return new Promise(resolve => local.close(resolve)); });
  const base = 'http://127.0.0.1:' + local.address().port + '/luckyloopcasino/';
  const first = await fetch(base);
  assert.equal(await first.text(), '<title>A</title>');
  entry = Buffer.from('<title>B</title>');
  const updated = await fetch(base, { headers: { 'If-None-Match': first.headers.get('etag') } });
  assert.equal(updated.status, 200);
  assert.equal(await updated.text(), '<title>B</title>');
  const hashed = await fetch(base + 'lazy-app-ABCD1234.js');
  assert.match(hashed.headers.get('cache-control'), /immutable/);
  assert.equal(await hashed.text(), chunk.toString());
  const config = await fetch(base + 'account-config.js', { headers: { 'If-None-Match': '*' } });
  assert.equal(config.status, 200);
  assert.equal(config.headers.get('cache-control'), 'no-store');
  assert.equal(config.headers.get('etag'), null);
  assert.equal(await config.text(), 'export const SERVER_ACCOUNT = true;');
});

test('private files, archives and the rejected mobile preview are not served', async () => {
  for (const route of ['/package.json', '/.git/config', '/crown/', '/artifacts/',
    '/luckyloopcasino/preview/', '/luckyloopcasino/..%2fpackage.json',
    '/luckyloopcasino/%2e%2e%5cpackage.json']) {
    const response = await fetch(origin + route);
    assert.equal(response.status, 404, route);
  }
});

test('unsupported mutations are rejected', async () => {
  const response = await fetch(`${origin}/luckyloopcasino/`, { method: 'POST' });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET, HEAD');
});
