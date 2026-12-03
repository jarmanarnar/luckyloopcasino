import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { bootApplication } from '../public/bootstrap.js';

const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
const splashMarkup = html.match(/<div\b[^>]*\bid="app-loader"[^>]*>[\s\S]*?(?=<noscript>)/)[0];
const loadingMessage = splashMarkup.match(/<p\b[^>]*\bid="app-load-status"[^>]*>([^<]+)<\/p>/)[1];
const entry = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map(match => match[1]).find(script => script.includes("import('./bootstrap.js')"))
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

function startup({ styles = [], bundle, application, account, artwork, initialRender, hidden = false } = {}) {
  const calls = [], timers = new Map();
  let id = 0;
  const brand = { dataset: {} };
  const loader = { hidden: false }, status = { textContent: loadingMessage };
  const nodes = { '#app-loader': loader, '#app-loader-brand': brand, '#app-load-status': status };
  const events = new EventTarget();
  const doc = {
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
    dispatchEvent: events.dispatchEvent.bind(events),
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
    console: { error() { calls.push('error'); } },
    setTimeout(fn, delay) { timers.set(++id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  const listeners = new Set();
  let route = { type: 'feature', pageId: 'achievements' }, rendered;
  const router = {
    initialRender,
    getRoute: () => route,
    whenRendered: () => rendered,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    prepareInitialArtwork: artwork,
    prepareLayout() { calls.push('layout'); },
    restoreInitialScroll() { calls.push('scroll'); },
  };
  const module = { bootApplication: options => bootApplication({ ...options, document: doc, window: scope,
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
  return { ready, calls, timers, loader, status, document: doc, dataset: doc.body.dataset,
    navigate(pending) {
      route = { type: 'home' };
      for (const fn of listeners) fn(route);
      rendered = pending;
    },
    elapse(delay) {
      for (const [timerId, timer] of [...timers]) {
        if (timer.delay > delay) continue;
        timers.delete(timerId);
        timer.fn();
      }
    },
    fire(delay) {
      const found = [...timers].find(([, timer]) => timer.delay === delay);
      assert.ok(found, `expected a ${delay}ms timer`);
      timers.delete(found[0]);
      found[1].fn();
    },
  };
}

test('the startup splash shows the embedded full wordmark with a screen-reader loading message', async () => {
  const loaderTag = splashMarkup.match(/^<div\b[^>]*>/)[0];
  const images = [...splashMarkup.matchAll(/<img\b[^>]*>/g)];
  assert.equal(images.length, 1);
  assert.doesNotMatch(loaderTag, /\shidden\b/);
  assert.doesNotMatch(images[0][0], /\s(?:hidden\b|onload=)/i);
  assert.doesNotMatch(html, /\.app-loader__image\s*\{[^}]*visibility\s*:\s*hidden/i);
  assert.doesNotMatch(splashMarkup, /app-loader__fallback|>\s*COP COIN\s*<|<button\b/i);
  assert.match(loadingMessage, /loading/i);
  assert.match(html, /body\[data-app-state="loading"\] \.app-loader__message\s*\{[^}]*clip-path:\s*inset\(50%\)/);
  const encoded = images[0][0].match(/\bsrc="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/)?.[1];
  assert.ok(encoded, 'the splash must not wait for a separate image request');
  const bytes = Buffer.from(encoded, 'base64');
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
  assert.deepEqual(bytes, await readFile(new URL('../public/assets/brand/cop-coin-wordmark.webp', import.meta.url)));
});

test('a fast foreground startup initializes behind the splash and reveals the lobby after its minimum duration', async () => {
  const page = startup();
  await settle();
  assert.ok(page.calls.includes('initialize'));
  assert.equal(page.dataset.appState, 'loading');
  assert.equal(page.loader.hidden, false);
  page.fire(650);
  await page.ready;
  assert.equal(page.dataset.appState, 'ready');
  assert.equal(page.dataset.appStarting, undefined);
  assert.equal(page.dataset.shellReady, undefined);
  assert.deepEqual(page.calls, ['logo-start', 'initialize', 'layout', 'scroll', 'logo-stop']);
  assert.equal(page.loader.hidden, true);
  assert.equal(page.timers.size, 0);
});

test('the first visible artwork starts behind the splash and is ready on reveal', async () => {
  const artwork = deferred();
  let started = false, notified = 0;
  const page = startup({ artwork: () => { started = true; return artwork.promise; } });
  page.document.addEventListener('loop:app-ready', () => { notified++; });
  await settle();
  assert.equal(started, true);
  page.fire(650);
  await settle();
  assert.equal(notified, 0);
  assert.equal(page.loader.hidden, false);
  artwork.resolve();
  await page.ready;
  assert.equal(notified, 1);
  assert.equal(page.loader.hidden, true);
  assert.equal(page.timers.size, 0);
});

test('a lazy initial page finishes rendering behind the wordmark before scroll and artwork are prepared', async () => {
  const feature = deferred();
  const page = startup({ initialRender: feature.promise, artwork: () => { page.calls.push('artwork'); } });
  await settle();
  page.fire(650);
  await settle();
  assert.equal(page.loader.hidden, false);
  assert.deepEqual(page.calls, ['logo-start', 'initialize', 'layout']);
  feature.resolve();
  await page.ready;
  assert.deepEqual(page.calls.slice(-3), ['scroll', 'artwork', 'logo-stop']);
  assert.equal(page.loader.hidden, true);
});

test('browser navigation while the first feature loads waits only for the replacement page', async () => {
  const abandoned = deferred(), destination = deferred();
  const page = startup({ initialRender: abandoned.promise, artwork: () => { page.calls.push('artwork'); } });
  await settle();
  page.navigate(destination.promise);
  page.fire(650);
  await settle();
  assert.equal(page.loader.hidden, false);
  destination.resolve();
  await page.ready;
  assert.equal(page.loader.hidden, true);
  abandoned.resolve();
  await settle();
  assert.deepEqual(page.calls, ['logo-start', 'initialize', 'layout', 'artwork', 'logo-stop']);
});

test('artwork cannot hold up startup past the deadline or after switching tabs', async () => {
  for (const hide of [true, false]) {
    let signal;
    const page = startup({ artwork: value => { signal = value; return new Promise(() => {}); } });
    await settle();
    page.fire(650);
    if (hide) {
      page.document.hidden = true;
      page.document.dispatchEvent(new Event('visibilitychange'));
    } else page.fire(2000);
    await page.ready;
    assert.equal(signal.aborted, true);
    assert.equal(signal.reason.name, hide ? 'AbortError' : 'TimeoutError');
    assert.equal(page.loader.hidden, true);
    assert.equal(page.timers.size, 0);
  }
});

test('the full-screen splash stays up until styles and account initialization finish', async () => {
  const cached = stylesheet({ cached: true }), pending = stylesheet(), account = deferred();
  const page = startup({ styles: [cached, pending], account: account.promise });
  await settle();
  assert.deepEqual(page.calls, ['logo-start']);
  assert.equal(page.dataset.shellReady, undefined);
  assert.equal(cached.listening, 0);
  assert.equal(cached.media, 'all');
  page.fire(650);
  assert.equal(page.loader.hidden, false);
  pending.emit('load');
  await settle();
  assert.equal(pending.listening, 0);
  assert.equal(page.dataset.shellReady, undefined);
  assert.equal(page.dataset.appState, 'loading');
  assert.equal(page.loader.hidden, false);
  account.resolve();
  await page.ready;
  assert.equal(page.loader.hidden, true);
  assert.equal(page.dataset.appState, 'ready');
  assert.equal(page.timers.size, 0);
});

test('slow module downloads and account initialization keep the same startup splash', async () => {
  const bundle = deferred(), account = deferred();
  const page = startup({ bundle: bundle.promise, account: account.promise });
  page.elapse(30_000);
  assert.equal(page.loader.hidden, false);
  assert.equal(page.status.textContent, loadingMessage);
  assert.equal(page.dataset.appState, 'loading');
  bundle.resolve();
  await settle();
  page.elapse(30_000);
  assert.equal(page.loader.hidden, false);
  assert.equal(page.status.textContent, loadingMessage);
  assert.equal(page.dataset.appState, 'loading');
  account.resolve();
  await page.ready;
  assert.equal(page.dataset.appState, 'ready');
  assert.equal(page.loader.hidden, true);
});

test('failed bootstrap download or account initialization shows an error in the existing splash', async () => {
  for (const kind of ['bundle', 'account']) {
    const problem = deferred();
    const page = startup({ [kind]: problem.promise });
    await settle();
    problem.reject(new Error('Unavailable'));
    await page.ready;
    assert.equal(page.loader.hidden, false);
    assert.equal(page.dataset.appState, 'error');
    assert.match(page.status.textContent, /unable to load|could not load|couldn.t load/i);
    assert.equal(page.timers.size, 0);
  }
});

test('early and late stylesheet failures show an error before an unstyled page is initialized', async () => {
  for (const early of [true, false]) {
    const failed = stylesheet({ state: early ? 'error' : undefined }), pending = stylesheet();
    const page = startup({ styles: [failed, pending] });
    await settle();
    if (!early) failed.emit('error');
    await page.ready;
    assert.equal(page.dataset.appState, 'error');
    assert.equal(page.calls.includes('initialize'), false);
    assert.equal(pending.listening, 0);
    assert.equal(page.loader.hidden, false);
    assert.match(page.status.textContent, /unable to load|could not load|couldn.t load/i);
  }
});

test('a background tab finishes without waiting for the foreground splash duration', async () => {
  const page = startup({ hidden: true });
  await page.ready;
  assert.equal(page.dataset.appState, 'ready');
  assert.equal(page.dataset.appStarting, undefined);
  assert.equal(page.timers.size, 0);
});
