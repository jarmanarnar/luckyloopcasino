import assert from 'node:assert/strict';
import test from 'node:test';
import { initSessionLoading } from '../public/session-loading.js';

const settle = () => new Promise(resolve => setImmediate(resolve));

function page(t, prepareArtwork = async () => {}, getRoute) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const doc = new EventTarget();
  function node() {
    return Object.assign(new EventTarget(), {
      dataset: {},
      append(child) { child.parentElement = this; },
      before(child) { child.parentElement = this.parentElement; },
    });
  }
  const body = node(), dialog = node(), loader = node(), brand = node(), status = node();
  body.append(loader);
  body.append(dialog);
  body.dataset.appState = 'ready';
  status.textContent = 'Loading COP COIN…';
  loader.hidden = true;
  dialog.open = false;
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
  doc.body = body;
  doc.hidden = false;
  const nodes = { '#session-loading': dialog, '#app-loader': loader, '#app-loader-brand': brand, '#app-load-status': status };
  doc.querySelector = selector => nodes[selector];
  const scope = {
    setTimeout, clearTimeout, performance: { now: Date.now },
    matchMedia: () => Object.assign(new EventTarget(), { matches: false }),
    requestAnimationFrame: fn => setTimeout(() => fn(Date.now()), 16),
    cancelAnimationFrame: clearTimeout,
  };
  const run = initSessionLoading({ document: doc, window: scope, prepareArtwork, getRoute });
  return { doc, nodes, body, dialog, loader, status, run };
}

function assertReleased(p) {
  assert.equal(p.dialog.open, false);
  assert.equal(p.loader.hidden, true);
  assert.equal(p.loader.parentElement, p.body);
  assert.equal(p.status.textContent, 'Loading COP COIN…');
  assert.equal('sessionLoading' in p.body.dataset, false);
}

test('the session dialog hosts the original splash and waits for the actual account result and visible artwork', async t => {
  const account = Promise.withResolvers(), artwork = Promise.withResolvers();
  let checks = 0;
  const p = page(t, () => { checks++; return artwork.promise; });
  const done = p.run('Signing in…', () => account.promise);
  await settle();
  assert.equal(p.dialog.open, true);
  assert.equal(p.loader.hidden, false);
  assert.equal(p.loader.parentElement, p.dialog);
  assert.equal(p.status.textContent, 'Signing in…');
  t.mock.timers.tick(2500);
  await settle();
  assert.equal(p.dialog.open, true);
  assert.equal(checks, 0, 'account verification has not finished');
  const result = { ok: true };
  account.resolve(result);
  await settle();
  assert.equal(checks, 1);
  assert.equal(p.dialog.open, true);
  artwork.resolve();
  assert.equal(await done, result);
  assertReleased(p);
});

test('a fast logout remains visible for the transition minimum and then releases the screen', async t => {
  const p = page(t);
  const done = p.run('Signing out…', async () => ({ ok: true }));
  await settle();
  t.mock.timers.tick(399);
  await settle();
  assert.equal(p.dialog.open, true);
  t.mock.timers.tick(1);
  assert.deepEqual(await done, { ok: true });
  assertReleased(p);
});

test('dismissing or submitting again cannot interrupt an outstanding account change', async t => {
  const account = Promise.withResolvers();
  const p = page(t);
  const done = p.run('Signing out…', () => account.promise);
  const escape = new Event('cancel', { cancelable: true });
  p.dialog.dispatchEvent(escape);
  assert.equal(escape.defaultPrevented, true);
  let duplicateRan = false;
  const duplicate = await p.run('Signing in…', () => { duplicateRan = true; });
  assert.equal(duplicate.ok, false);
  assert.equal(duplicateRan, false);
  assert.equal(p.status.textContent, 'Signing out…');
  account.resolve({ ok: true });
  await settle();
  t.mock.timers.tick(400);
  assert.deepEqual(await done, { ok: true });
  assertReleased(p);
});

test('failed and rejected account operations release the modal and skip destination artwork', async t => {
  let checks = 0;
  const p = page(t, async () => { checks++; });
  const failure = { ok: false, reason: 'Credentials rejected' };
  assert.equal(await p.run('Signing in…', () => failure), failure);
  assertReleased(p);
  const problem = new Error('Unable to reach account server');
  await assert.rejects(p.run('Signing out…', () => Promise.reject(problem)), error => error === problem);
  assertReleased(p);
  assert.equal(checks, 0);
});

test('a protected destination can receive focus after the native modal closes', async t => {
  let route = { type: 'home' };
  const p = page(t, undefined, () => route);
  const focus = t.mock.fn();
  p.nodes['main.page-content:not([hidden]) h1[tabindex="-1"]'] = { focus };
  p.doc.activeElement = p.dialog;
  const done = p.run('Signing in', async () => {
    route = { type: 'favorites' };
    return { ok: true };
  });
  await settle();
  t.mock.timers.tick(400);
  await done;
  assert.equal(p.dialog.open, false);
  t.mock.timers.tick(16);
  assert.equal(focus.mock.callCount(), 1);
});

test('unavailable artwork never traps an already authenticated user behind the loader', async t => {
  let signal;
  const p = page(t, pendingSignal => { signal = pendingSignal; return new Promise(() => {}); });
  const done = p.run('Signing in…', async () => ({ ok: true }));
  await settle();
  t.mock.timers.tick(2000);
  assert.deepEqual(await done, { ok: true });
  assert.equal(signal.aborted, true);
  assertReleased(p);
});
