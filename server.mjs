import http from 'node:http';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { handleCatalogLayout } from './server/catalog-layout.mjs';

const sourceRoot = fileURLToPath(new URL('./public/', import.meta.url));
const basePath = '/luckyloopcasino/';
const compress = promisify(gzip);
const types = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
}));

function acceptsGzip(header = '') {
  let wildcard = false;
  for (const entry of header.toLowerCase().split(',')) {
    const [name, weight] = entry.trim().split(/\s*;\s*q\s*=\s*/);
    const allowed = weight === undefined || Number(weight) > 0;
    if (name === 'gzip') return allowed;
    if (name === '*') wildcard = allowed;
  }
  return wildcard;
}

function matchesValidator(header = '', tag) {
  return header.split(',').some(value => {
    const candidate = value.trim().replace(/^W\//, '');
    return candidate === '*' || candidate === tag.slice(2);
  });
}

export function createAppServer({ accountApi = null, previewAssets = null, publicRoot = sourceRoot, catalogEditor = false } = {}) {
  return http.createServer(async (request, response) => {
    let url, pathname;
    try {
      url = new URL(request.url, 'http://localhost');
      pathname = decodeURIComponent(url.pathname);
    } catch {
      response.writeHead(400).end('Invalid path');
      return;
    }
    if (catalogEditor && pathname === `${basePath}api/catalog-layout`) {
      await handleCatalogLayout(publicRoot, request, response);
      return;
    }
    if (accountApi && await accountApi.handle(request, response, pathname)) return;
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end(); return;
    }
    if (accountApi && pathname === `${basePath}account-config.js`) {
      response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      response.end(request.method === 'HEAD' ? undefined : 'export const SERVER_ACCOUNT = true;'); return;
    }
    if (pathname === '/favicon.ico') { response.writeHead(204).end(); return; }
    const redirect = destination => response.writeHead(308, {
      Location: destination + url.search, 'Cache-Control': 'no-store',
    }).end();
    if (['/', '/index.html', '/luckyloopcasino', `${basePath}index.html`,
      '/atomic-design', '/atomic-design/', '/atomic-design/index.html',
      '/luckyloop-casino', '/luckyloop-casino/', '/luckyloop-casino/index.html'].includes(pathname)) {
      redirect(basePath);
      return;
    }
    const legacyPath = ['/atomic-design/', '/luckyloop-casino/'].find(prefix => pathname.startsWith(prefix));
    if (legacyPath) {
      redirect(basePath + pathname.slice(legacyPath.length));
      return;
    }
    if (!pathname.startsWith(basePath)) { response.writeHead(404).end('Not found'); return; }
    const relative = pathname.slice(basePath.length) || 'index.html';
    const target = path.resolve(publicRoot, relative);
    const relativeTarget = path.relative(publicRoot, target);
    const type = types.get(path.extname(target).toLowerCase());
    if (relativeTarget.startsWith('..') || path.isAbsolute(relativeTarget) || !type) {
      response.writeHead(404).end('Not found');
      return;
    }
    try {
      let body = await previewAssets?.get(relative);
      let size, validator;
      if (body != null) {
        size = body.length;
        validator = createHash('sha256').update(body).digest('base64url');
      } else {
        const metadata = await stat(target, { bigint: true });
        if (!metadata.isFile()) { response.writeHead(404).end('Not found'); return; }
        size = Number(metadata.size);
        validator = `${metadata.size}-${metadata.mtimeNs}`;
      }
      const tag = `W/"${validator}"`;
      const headers = {
        'Content-Type': type,
        'Cache-Control': /^lazy-[\w.-]+-[A-Z\d]{8}\.js$/.test(relative) ? 'public, max-age=31536000, immutable' : 'no-cache',
        ETag: tag,
        'X-Content-Type-Options': 'nosniff',
      };
      const compressible = size >= 512 && /^(text\/|image\/svg\+xml|application\/manifest\+json)/.test(type);
      if (compressible) headers.Vary = 'Accept-Encoding';
      const useGzip = compressible && acceptsGzip(request.headers['accept-encoding']);
      if (useGzip) headers['Content-Encoding'] = 'gzip';
      if (matchesValidator(request.headers['if-none-match'], tag)) {
        response.writeHead(304, headers).end();
        return;
      }
      if (useGzip || request.method !== 'HEAD') body ??= await readFile(target);
      if (useGzip) body = await compress(body, { level: 4 });
      headers['Content-Length'] = body?.length ?? size;
      response.writeHead(200, headers);
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') response.writeHead(404).end('Not found');
      else response.writeHead(500, { 'Cache-Control': 'no-store' }).end('Unable to serve asset');
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const previewAssets = process.argv.includes('--preview')
    ? await (await import('./scripts/preview-assets.mjs')).createPreviewAssets(sourceRoot)
    : null;
  const server = createAppServer({ previewAssets, catalogEditor: true });
  server.once('close', () => { void previewAssets?.close(); });
  server.on('error', error => { console.error(error.message); process.exitCode = 1; });
  server.listen(Number(process.env.PORT || 4320), '127.0.0.1', () => {
    console.log(`LuckyLoop Casino: http://127.0.0.1:${server.address().port}${basePath}`);
  });
}
