import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { bootApplication } from '../public/bootstrap.js';

const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
const entry = html.match(/<script>\s*(\/\/ This recovery path[\s\S]*?)<\/script>/)[1]
  .replace("import('./bootstrap.js')", 'loadBootstrap()');
const deferred = () => {
  let resolve, reject;
  const promise = new Promise((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
};
const settle = () => new Promise(resolve => setImmediate(resolve));

function stylesheet({ state, cached = false } = {}) {
  const handlers = new Map();
  return {
    dataset: state ? { styleState: state } : {}, sheet: cached ? {} : null, media: 'print',
    getAttribute: () => 'theme.css',
    addEventListener(type, fn) { handlers.set(type, fn); },
    removeEventListener(type) { handlers.delete(type); },
    emit(type) { handlers.get(type)?.(); },
    get listening() { return handlers.size; },
  };
}

function startup({ styles = [], bundle, application, account, hidden = false } = {}) {
  const calls = [], timers = new Map();
  let id = 0;
  const image = { dataset: { src: 'beacons.webp' }, hasAttribute() { return Boolean(this.src); }, addEventListener() {} };
  const brand = { dataset: {}, querySelector: () => image };
  const loader = { hidden: true }, retry = { hidden: true }, header = { inert: false }, status = {};
  const nodes = { '#app-loader': loader, '#app-loader-brand': brand, '.top-bar': header,
    '#app-load-status': status, '#app-load-retry': retry };
  const doc = {
    body: { dataset: { appState: 'loading', appStarting: 'true' } }, hidden,
    get fonts() { throw new Error('Fonts are not required to start the application'); },
    get images() { throw new Error('Startup must leave lazy image requests alone'); },
    querySelector: selector => nodes[selector],
    querySelectorAll(selector) {
      assert.equal(selector, 'link[data-app-styles]', 'startup must not walk layout geometry');
      return styles;
    },
  };
  const scope = {
    location: { reload() { calls.push('reload'); } },
    console: { error() { calls.push('error'); } },
    setTimeout(fn, delay) { timers.set(++id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  const router = {
    prepareLayout() { calls.push('layout'); },
    restoreInitialScroll() { calls.push('scroll'); },
  };
  const module = { bootApplication: () => bootApplication({ document: doc, window: scope,
    load: () => application || Promise.resolve({ async initApplication() {
      calls.push('initialize');
      if (account) await account;
      return router;
    } }),
    createLogo() {
      calls.push('logo-start');
      return { stop() { calls.push('logo-stop'); } };
    },
  }) };
  const ready = vm.runInNewContext(entry, { ...scope, document: doc,
    loadBootstrap: () => bundle ? bundle.then(() => module) : Promise.resolve(module) });
  return { ready, calls, timers, image, loader, retry, header, status, dataset: doc.body.dataset,
    fire(delay) {
      const found = [...timers].find(([, timer]) => timer.delay === delay);
      assert.ok(found, `expected a ${delay}ms timer`);
      timers.delete(found[0]);
      found[1].fn();
    },
  };
}

test('fast startup skips splash art, font and image waits, and full-document layout polling', async () => {
  const page = startup();
  assert.match(html, /id="app-loader"[^>]*\bhidden/);
  assert.doesNotMatch(html.match(/<img class="app-loader__image"[^>]*>/)[0], /\ssrc=/);
  await page.ready;
  assert.equal(page.dataset.appState, 'ready');
  assert.equal(page.dataset.appStarting, undefined);
  assert.equal(page.dataset.shellReady, undefined);
  assert.equal(page.header.inert, false);
  assert.deepEqual(page.calls, ['logo-start', 'initialize', 'layout', 'scroll', 'logo-stop']);
  assert.equal(page.loader.hidden, true);
  assert.equal(page.image.src, undefined);
  assert.equal(page.timers.size, 0);
});

test('the shell waits for styles and privacy-sensitive controls wait for account initialization', async () => {
  const cached = stylesheet({ cached: true }), pending = stylesheet(), account = deferred();
  const page = startup({ styles: [cached, pending], account: account.promise });
  await settle();
  assert.deepEqual(page.calls, ['logo-start']);
  assert.equal(page.dataset.shellReady, undefined);
  assert.equal(cached.listening, 0);
  assert.equal(cached.media, 'all');
  pending.emit('load');
  await settle();
  assert.equal(pending.listening, 0);
  assert.equal(page.dataset.shellReady, '');
  assert.equal(page.header.inert, true);
  assert.equal(page.dataset.appState, 'loading');
  page.fire(250);
  assert.equal(page.loader.hidden, false);
  assert.equal(page.image.src, 'beacons.webp');
  account.resolve();
  await page.ready;
  assert.equal(page.header.inert, false);
  assert.equal(page.loader.hidden, true);
  assert.equal(page.dataset.appState, 'ready');
  assert.equal(page.timers.size, 0);
});

test('the same slow-load clock spans module download and account initialization', async () => {
  const bundle = deferred(), account = deferred();
  const page = startup({ bundle: bundle.promise, account: account.promise });
  page.fire(250);
  assert.equal(page.loader.hidden, false);
  assert.equal(page.image.src, 'beacons.webp');
  bundle.resolve();
  await settle();
  page.fire(15_000);
  assert.match(page.status.textContent, /Taking longer than usual/);
  assert.equal(page.retry.hidden, false);
  page.retry.onclick();
  assert.equal(page.calls.at(-1), 'reload');
  account.resolve();
  await page.ready;
  assert.equal(page.retry.hidden, true);
  assert.equal(page.dataset.appState, 'ready');
  assert.equal(page.loader.hidden, true);
});

test('failed bootstrap download or account initialization immediately displays a working retry', async () => {
  for (const kind of ['bundle', 'account']) {
    const problem = deferred();
    const page = startup({ [kind]: problem.promise });
    await settle();
    problem.reject(new Error('Unavailable'));
    await page.ready;
    assert.equal(page.loader.hidden, false);
    assert.equal(page.dataset.appState, 'error');
    assert.equal(page.retry.hidden, false);
    assert.match(page.status.textContent, /Unable to load/);
    page.retry.onclick();
    assert.equal(page.calls.at(-1), 'reload');
    assert.equal(page.timers.size, 0);
  }
});

test('early and late stylesheet failures show retry before an unstyled page is initialized', async () => {
  for (const early of [true, false]) {
    const failed = stylesheet({ state: early ? 'error' : undefined }), pending = stylesheet();
    const page = startup({ styles: [failed, pending] });
    await settle();
    if (!early) failed.emit('error');
    await page.ready;
    assert.equal(page.dataset.appState, 'error');
    assert.equal(page.calls.includes('initialize'), false);
    assert.equal(pending.listening, 0);
    assert.equal(page.retry.hidden, false);
  }
});

test('a background tab finishes without waiting on animation frames', async () => {
  const page = startup({ hidden: true });
  await page.ready;
  assert.equal(page.dataset.appState, 'ready');
  assert.equal(page.dataset.appStarting, undefined);
  assert.equal(page.timers.size, 0);
});

