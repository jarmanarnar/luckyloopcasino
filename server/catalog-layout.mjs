import { open, readFile, rename, stat, unlink } from 'node:fs/promises';
import path from 'node:path';

const maxBytes = 1024 * 1024;
const prefix = 'export default ';
const loopbackHosts = new Set(['127.0.0.1', 'localhost', '[::1]']);
const loopbackAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const record = value => value && typeof value === 'object' && !Array.isArray(value);
const id = value => typeof value === 'string' && value.length > 0 && value.length <= 160 &&
  !['__proto__', 'prototype', 'constructor'].includes(value);
const ids = value => Array.isArray(value) && value.every(id);
const kinds = new Set(['manual', 'popular', 'arrivals', 'rule']);

function validLayout(layout) {
  return record(layout) && record(layout.featured) && Object.entries(layout.featured).every(([key, value]) => id(key) && ids(value)) &&
    Array.isArray(layout.collections) && layout.collections.every(item => record(item) && id(item.id) &&
      typeof item.title === 'string' && item.title.trim() && kinds.has(item.kind) && ids(item.gameIds) && typeof item.builtin === 'boolean') &&
    Array.isArray(layout.rows) && layout.rows.every(row => record(row) && id(row.id) && typeof row.visible === 'boolean');
}

const failure = (status, message) => Object.assign(new Error(message), { status });
async function readSnapshot(file) {
  const source = (await readFile(file, 'utf8')).trim();
  if (!source.startsWith(prefix) || !source.endsWith(';')) throw new Error('Invalid saved layout');
  const value = JSON.parse(source.slice(prefix.length, -1));
  if (!record(value) || !Number.isSafeInteger(value.revision) || value.revision < 0 ||
      (value.layout !== null && !validLayout(value.layout))) throw new Error('Invalid saved layout');
  return value;
}

async function readRequest(request) {
  const parts = [];
  let size = 0;
  if (Number(request.headers['content-length']) > maxBytes) throw failure(413, 'Layout too large');
  for await (const part of request) {
    size += part.length;
    if (size > maxBytes) throw failure(413, 'Layout too large');
    parts.push(part);
  }
  let input;
  try { input = JSON.parse(Buffer.concat(parts).toString('utf8')); }
  catch { throw failure(400, 'Invalid JSON'); }
  if (!record(input) || !Number.isSafeInteger(input.revision) || input.revision < 0 || !validLayout(input.layout)) {
    throw failure(400, 'Invalid catalog layout');
  }
  return input;
}

async function saveSnapshot(file, input) {
  // Both simultaneous editors and separate local servers can share this file.
  // Claim its staging path before comparing revisions, then publish with one rename.
  const target = file + '.saving';
  let handle;
  try { handle = await open(target, 'wx'); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    // An interrupted write leaves the original intact. Expire its staging file.
    const info = await stat(target).catch(() => null);
    if (info && Date.now() - info.mtimeMs > 60_000) await unlink(target).catch(() => {});
    throw failure(409, 'Reload the latest catalog before saving');
  }
  let published = false;
  try {
    const before = await readSnapshot(file);
    if (before.revision !== input.revision) throw failure(409, 'The catalog changed in another editor');
    const snapshot = { revision: before.revision + 1, layout: input.layout };
    const json = JSON.stringify(snapshot, null, 2);
    await handle.writeFile(prefix + json + ';\n', 'utf8');
    await handle.close();
    await rename(target, file);
    published = true;
    return snapshot;
  } finally {
    await handle.close();
    if (!published) await unlink(target).catch(() => {});
  }
}

export async function handleCatalogLayout(publicRoot, request, response) {
  const send = (status, value) => {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff' });
    response.end(JSON.stringify(value));
  };
  try {
    const origin = new URL('http://' + request.headers.host);
    if (!loopbackHosts.has(origin.hostname) || !loopbackAddresses.has(request.socket.remoteAddress) ||
        request.headers.host !== origin.host) throw failure(403, 'Local demo access required');
    const file = path.join(publicRoot, 'merchandising-layout.js');
    let snapshot;
    if (request.method === 'GET') snapshot = await readSnapshot(file);
    else if (request.method === 'PUT') {
      if (request.headers.origin !== origin.origin) throw failure(403, 'Local demo origin required');
      if (request.headers['content-type']?.split(';')[0].toLowerCase() !== 'application/json') throw failure(415, 'JSON required');
      snapshot = await saveSnapshot(file, await readRequest(request));
    } else throw failure(405, 'Use GET or PUT');
    send(200, { ...snapshot, writable: true });
  } catch (error) {
    send(error.status || 500, { error: error.status ? error.message : 'Could not access the saved catalog' });
  }
}
