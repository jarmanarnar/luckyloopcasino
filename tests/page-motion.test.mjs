import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initPageMotion } from '../public/page-motion.js';

function page(t, { initialRoute = { type: 'home' }, initialWork, prepareArtwork = async () => [], onRender } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const doc = new EventTarget();
  const indicator = { hidden: true, dataset: {} };
  const brand = { src: 'data:image/webp;base64,example' }, routeImage = {};
  const overlay = {
    hidden: true, dataset: {},
    querySelector: selector => selector === 'img' ? routeImage : null,
    getBoundingClientRect: () => ({ top: 60, bottom: 900, left: 240, right: 1400 })
  };
  const views = new Map(['lobby', 'feature', 'store', 'game-details', 'game'].map(type => [`#${type}-view`, {
    dataset: {}, hidden: true, inert: false, attributes: new Map(),
    contains(node) { return node?.parentElement === this; },
    setAttribute(name, value) { this.attributes.set(name, String(value)); },
    getAttribute(name) { return this.attributes.get(name) ?? null; },
    removeAttribute(name) { this.attributes.delete(name); }
  }]));
  let region;
  function renderRoute(route) {
    if (region) region.hidden = true;
    region = views.get(`#${route.type}-view`) ?? views.get('#lobby-view');
    region.hidden = false;
  }
  renderRoute(initialRoute);
  doc.body = { dataset: { appState: 'ready' } };
  doc.activeElement = doc.body;
  doc.querySelector = selector => {
    if (selector === '.app-loader__image') return brand;
    if (selector === '#page-loading') return indicator;
    if (selector === '#content-loading') return overlay;
    if (selector === 'body > main.page-content:not([hidden])') return region;
    return views.get(selector) ?? null;
  };
  const frames = new Map();
  let frameId = 0;
  const scope = Object.assign(new EventTarget(), {
    setTimeout, clearTimeout, performance: { now: Date.now },
    matchMedia: () => Object.assign(new EventTarget(), { matches: false }),
    requestAnimationFrame(fn) { frames.set(++frameId, fn); return frameId; },
    cancelAnimationFrame(id) { frames.delete(id); }
  });
  const prepared = [], animated = [];
  let route = initialRoute;
  const listeners = new Set();
  const router = {
    getRoute: () => route,
    subscribe(fn, { priority = 0 } = {}) {
      const listener = { fn, priority };
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
  router.subscribe((next, meta) => {
    renderRoute(next);
    onRender?.(next, meta);
  });
  const controller = initPageMotion({
    router, initialWork, document: doc, window: scope,
    prepareArtwork(...args) { prepared.push(args[0]); return prepareArtwork(...args); },
    animateCards(...args) { animated.push(args[0]); }
  });
  assert.equal(routeImage.src, brand.src, 'page navigation reuses the embedded startup artwork');
  function navigate(next, meta = {}) {
    const previous = route;
    route = next;
    const update = { previous, pending: [], source: 'navigate', ...meta };
    for (const { fn } of [...listeners].sort((a, b) => a.priority - b.priority)) fn(next, update);
  }
  async function paint() {
    await settle();
    const callbacks = [...frames.values()];
    frames.clear();
    for (const callback of callbacks) callback(Date.now());
    await settle();
  }
  return { doc, indicator, overlay, get region() { return region; }, navigate, controller, paint, prepared, animated };
}

const settle = () => new Promise(resolve => setImmediate(resolve));

test('a sign-in on the current page leaves feedback to the session loader', t => {
  const p = page(t);
  p.doc.dispatchEvent(new Event('loop:sign-in'));
  assert.equal(p.indicator.hidden, true);
  assert.equal(p.overlay.hidden, true);
  assert.equal(p.region.inert, false);
});

test('redirecting a signed-out member home runs no second loader and later navigation still works', async t => {
  const p = page(t, { initialRoute: { type: 'favorites' } });
  p.doc.body.dataset.sessionLoading = 'true';
  p.navigate({ type: 'home' }, { replace: true });
  await p.paint();
  await p.paint();
  assert.equal(p.indicator.hidden, true);
  assert.equal(p.overlay.hidden, true);
  assert.deepEqual(p.prepared, []);
  delete p.doc.body.dataset.sessionLoading;
  p.navigate({ type: 'category', gameTypeId: 'slots' });
  assert.equal(p.overlay.hidden, false);
  assert.equal(p.indicator.hidden, false);
});

test('history waits for rendering and first-screen artwork before revealing and animating the page', async t => {
  const covers = Promise.withResolvers(), first = Promise.withResolvers(), second = Promise.withResolvers();
  const p = page(t, { prepareArtwork: () => covers.promise });
  p.navigate({ type: 'favorites' }, { source: 'history', focus: false, pending: [first.promise, second.promise] });
  assert.equal(p.indicator.hidden, false);
  assert.equal(p.overlay.hidden, false);
  assert.ok('contentLoading' in p.doc.body.dataset);
  first.resolve();
  t.mock.timers.tick(700);
  await p.paint();
  assert.equal(p.prepared.length, 0, 'the second renderer is still running');
  second.reject(new Error('Renderer unavailable'));
  await settle();
  assert.equal(p.prepared.length, 0, 'measurement waits for the rendered DOM');
  await p.paint();
  assert.equal(p.prepared.length, 0, 'the browser can restore scroll before measuring artwork');
  await p.paint();
  assert.deepEqual(p.prepared, [p.region]);
  assert.equal(p.region.getAttribute('aria-busy'), 'true');
  assert.equal(p.overlay.hidden, false);
  assert.deepEqual(p.animated, []);
  const cards = [{ id: 'favorite-game' }];
  covers.resolve(cards);
  await p.paint();
  t.mock.timers.tick(200);
  await p.paint();
  assert.equal(p.overlay.hidden, true);
  assert.equal(p.region.inert, false);
  assert.notEqual(p.region.getAttribute('aria-busy'), 'true');
  assert.ok(!('contentLoading' in p.doc.body.dataset));
  assert.deepEqual(p.animated, [cards]);
});

test('an empty collection becomes usable once the short transition completes', async t => {
  const p = page(t);
  p.navigate({ type: 'recent-games' });
  await p.paint();
  await p.paint();
  t.mock.timers.tick(399);
  assert.equal(p.overlay.hidden, false);
  t.mock.timers.tick(1);
  await p.paint();
  t.mock.timers.tick(200);
  await p.paint();
  assert.equal(p.overlay.hidden, true);
  assert.equal(p.region.inert, false);
  assert.deepEqual(p.animated, [[]]);
});

test('failed artwork releases the page and preserves focus a user moved into the menu', async t => {
  const covers = Promise.withResolvers();
  const p = page(t, { prepareArtwork: () => covers.promise });
  const heading = { isConnected: true, parentElement: p.region, focus() { p.doc.activeElement = this; } };
  p.doc.activeElement = heading;
  p.navigate({ type: 'favorites' });
  await p.paint();
  await p.paint();
  const menu = { id: 'menu-search' };
  p.doc.activeElement = menu;
  covers.reject(new Error('Cover unavailable'));
  await settle();
  t.mock.timers.tick(400);
  t.mock.timers.tick(200);
  assert.equal(p.overlay.hidden, true);
  assert.equal(p.doc.activeElement, menu);
  assert.deepEqual(p.animated, [[]]);
});

test('finishing artwork on an abandoned page cannot reveal the next page', async t => {
  const previous = Promise.withResolvers(), current = Promise.withResolvers();
  let count = 0;
  const p = page(t, { prepareArtwork: () => ++count === 1 ? previous.promise : current.promise });
  p.navigate({ type: 'feature', pageId: 'settings' });
  await p.paint();
  await p.paint();
  const abandoned = p.region;
  p.navigate({ type: 'search' });
  assert.equal(abandoned.inert, false);
  assert.notEqual(abandoned.getAttribute('aria-busy'), 'true');
  await p.paint();
  await p.paint();
  previous.resolve([{ id: 'obsolete' }]);
  t.mock.timers.tick(750);
  await p.paint();
  assert.equal(p.overlay.hidden, false);
  assert.deepEqual(p.animated, []);
  const cards = [{ id: 'new-game' }];
  current.resolve(cards);
  await p.paint();
  t.mock.timers.tick(200);
  await p.paint();
  assert.equal(p.overlay.hidden, true);
  assert.deepEqual(p.animated, [cards]);
});

test('rapid navigation lets the new renderer focus its heading and restores it after the loader', async t => {
  let heading;
  const p = page(t, { onRender(route) {
    if (route.type !== 'store') return;
    assert.equal(p.overlay.hidden, false, 'the transition remains covered during rendering');
    heading = {
      isConnected: true, parentElement: p.region,
      focus() {
        if (!('contentLoading' in p.doc.body.dataset)) p.doc.activeElement = this;
      }
    };
    heading.focus();
  } });
  p.navigate({ type: 'favorites' });
  assert.ok('contentLoading' in p.doc.body.dataset);
  p.navigate({ type: 'store' });
  assert.equal(p.doc.activeElement, heading, 'the destination was focusable when its renderer ran');
  assert.ok('contentLoading' in p.doc.body.dataset);
  // When CSS hides the destination during the next paint, the browser clears its focus.
  p.doc.activeElement = p.doc.body;
  await p.paint();
  await p.paint();
  t.mock.timers.tick(400);
  t.mock.timers.tick(200);
  assert.equal(p.overlay.hidden, true);
  assert.equal(p.doc.activeElement, heading);
});

test('in-page search, filters, and entering the provider player do not create a page transition', t => {
  const p = page(t, { initialRoute: { type: 'search' } });
  p.navigate({ type: 'search', query: 'gem' }, { preserveScroll: true, focus: false });
  p.navigate({ type: 'search', query: 'gem', providerId: 'netent' });
  assert.equal(p.indicator.hidden, true);
  assert.equal(p.overlay.hidden, true);
  p.navigate({ type: 'game-details', gameId: 'one' });
  assert.equal(p.overlay.hidden, false);
  p.navigate({ type: 'game', gameId: 'one' });
  assert.equal(p.indicator.hidden, true);
  assert.equal(p.overlay.hidden, true);
  assert.equal(p.region.inert, false);
  t.mock.timers.tick(1000);
  assert.equal(p.indicator.hidden, true);
});

test('a slow initial deep link shows the header bar and destroying the view cancels it', async t => {
  const pending = Promise.withResolvers();
  const p = page(t, { initialRoute: { type: 'feature', pageId: 'settings' }, initialWork: pending.promise });
  t.mock.timers.tick(249);
  assert.equal(p.indicator.hidden, true);
  t.mock.timers.tick(1);
  assert.equal(p.indicator.hidden, false);
  assert.equal(p.overlay.hidden, true);
  assert.equal(p.region.inert, false);
  p.controller.destroy();
  pending.resolve();
  await Promise.allSettled([pending.promise]);
  p.doc.dispatchEvent(new Event('loop:sign-in'));
  t.mock.timers.tick(1500);
  assert.equal(p.indicator.hidden, true);
});

test('switching to a hidden tab clears the section loader and ignores late rendering work', async t => {
  const pending = Promise.withResolvers();
  const p = page(t);
  p.navigate({ type: 'feature', pageId: 'settings' }, { pending: [pending.promise] });
  p.doc.hidden = true;
  p.doc.dispatchEvent(new Event('visibilitychange'));
  assert.equal(p.overlay.hidden, true);
  assert.equal(p.region.inert, false);
  pending.resolve();
  await p.paint();
  t.mock.timers.tick(1000);
  assert.equal(p.indicator.hidden, true);
  assert.deepEqual(p.animated, []);
});

test('initial boot on a cached deep link never flashes the route indicator', async t => {
  const initialWork = Promise.resolve();
  const p = page(t, { initialRoute: { type: 'feature', pageId: 'settings' }, initialWork });
  await Promise.allSettled([initialWork]);
  t.mock.timers.tick(500);
  assert.equal(p.indicator.hidden, true);
  assert.equal(p.overlay.hidden, true);
});

test('the route progress bar spans the sidebar and header and respects reduced motion', async () => {
  const [html, css] = await Promise.all(['index.html', 'styles.css'].map(file =>
    readFile(new URL('../public/' + file, import.meta.url), 'utf8')));
  assert.match(html, /<\/aside>\s*<div id="page-loading"[^>]*role="progressbar"[^>]*><\/div>\s*<header class="top-bar"/);
  assert.equal(html.match(/id="page-loading"/g).length, 1);
  assert.match(css, /\.page-loading\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*calc\(var\(--top-bar-height\) - var\(--progress-height\)\) 0 auto/);
  assert.match(css, /\.page-loading::before\s*\{[^}]*linear-gradient\(90deg, var\(--buy-button-gradient-bottom\), var\(--redeem-button-gradient-bottom\)\)/);
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]{0,400}\.page-loading/);
});

test('the section loader is a separate status between the header, sidebar and bottom navigation', async () => {
  const [html, css] = await Promise.all(['index.html', 'styles.css'].map(file =>
    readFile(new URL('../public/' + file, import.meta.url), 'utf8')));
  assert.match(html, /<\/header>\s*<div id="content-loading"[^>]*role="status"[^>]*hidden>/);
  assert.match(css, /\.content-loading\s*\{[^}]*inset:\s*var\(--top-bar-height\) 0 0 var\(--sidebar-width\)/);
  assert.match(css, /\[data-mobile-nav="true"\][^{}]*\.content-loading\s*\{[^}]*bottom:\s*var\(--mobile-nav-height\)/);
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.content-loading img\s*\{\s*animation:\s*none/);
});
