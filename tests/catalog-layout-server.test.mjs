import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { createAppServer } from '../server.mjs';
import { createMerchandisingTransport } from '../public/merchandising-transport.js';
import { buildStatic } from '../scripts/build-static.mjs';

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'cop-coin-layout-'));
  const publicRoot = path.join(root, 'public');
  await mkdir(publicRoot);
  const file = path.join(publicRoot, 'merchandising-layout.js');
  await writeFile(file, 'export default {"revision":0,"layout":null};\n');
  const server = createAppServer({ publicRoot, catalogEditor: true });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(root, { recursive: true });
  });
  const origin = 'http://127.0.0.1:' + server.address().port;
  const endpoint = origin + '/luckyloopcasino/api/catalog-layout';
  const put = (body, headers = {}) => fetch(endpoint, { method: 'PUT',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  return { file, root, publicRoot, endpoint, put };
}

const layout = {
  featured: { slots: ['picked'] },
  collections: [{ id: 'top-picks', title: 'A "quoted" title', kind: 'manual', builtin: true, gameIds: ['picked'] }],
  rows: [{ id: 'top-picks', visible: true }],
};

test('saving publishes one revision for every browser and the bundled module, and stale saves cannot overwrite it', async t => {
  const { endpoint, put, file } = await fixture(t);
  assert.deepEqual(await (await fetch(endpoint)).json(), { revision: 0, layout: null, writable: true });
  const replies = await Promise.all([put({ revision: 0, layout }), put({ revision: 0, layout })]);
  assert.deepEqual(replies.map(r => r.status).sort(), [200, 409]);
  assert.deepEqual(await (await fetch(endpoint)).json(), { revision: 1, layout, writable: true });
  assert.deepEqual((await import(pathToFileURL(file))).default, { revision: 1, layout });
  assert.equal((await put({ revision: 0, layout })).status, 409);
  assert.equal((await put({ revision: 1, layout })).status, 200);
});

test('invalid or cross-origin writes leave the initial catalog file intact', async t => {
  const { file, put } = await fixture(t);
  const original = await readFile(file, 'utf8');
  assert.equal((await put({ revision: 0, layout }, { Origin: 'https://another.example' })).status, 403);
  assert.equal((await put({ revision: 0, layout }, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await put({ revision: '0', layout })).status, 400);
  assert.equal((await put({ revision: 0, layout: {} })).status, 400);
  assert.equal((await readFile(file, 'utf8')), original);
});

test('the static build ships the published layout in both the standalone module and application bundle', async t => {
  const { root, publicRoot, put } = await fixture(t);
  assert.equal((await put({ revision: 0, layout })).status, 200);
  await writeFile(path.join(publicRoot, 'bootstrap.js'), "export { default } from './merchandising-layout.js';\n");
  const { output } = await buildStatic(root, '0000000');
  for (const file of ['bootstrap.js', 'merchandising-layout.js']) {
    assert.deepEqual((await import(pathToFileURL(path.join(output, file)))).default, { revision: 1, layout });
  }
});

test('static catalogs browse the bundled revision and do not accept editorial writes', async () => {
  const transport = createMerchandisingTransport();
  assert.deepEqual(await transport.load(), { ...transport.bundled, writable: false });
  await assert.rejects(transport.save(0, layout), /local demo server/);
});
