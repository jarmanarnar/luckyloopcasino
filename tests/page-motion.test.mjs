import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initPageMotion } from '../public/page-motion.js';

function page(t, { initialRoute = { type: 'home' }, initialWork } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const doc = new EventTarget();
  const indicator = { hidden: true, dataset: {} };
  const region = { dataset: {}, hidden: false, inert: false, querySelectorAll: () => [] };
  doc.body = { dataset: { appState: 'ready' } };
  doc.querySelector = selector => selector === '#page-loading' ? indicator : region;
  const scope = Object.assign(new EventTarget(), {
    setTimeout, clearTimeout, performance: { now: Date.now }, matchMedia: () => new EventTarget()
  });
  let route = initialRoute, listener;
  const router = {
    getRoute: () => route,
    subscribe(fn, options) {
      assert.ok(options.priority > 0, 'renderers register pending work first');
      listener = fn;
      return () => { listener = null; };
    }
  };
  const controller = initPageMotion({ router, initialWork, document: doc, window: scope });
  function navigate(next, meta = {}) {
    const previous = route;
    route = next;
    return listener(next, { previous, pending: [], source: 'navigate', ...meta });
  }
  return { doc, indicator, region, navigate, controller };
}

test('a fast page change and a successful sign-in on the same page each show the header bar', async t => {
  const p = page(t);
  assert.equal(p.indicator.hidden, true);
  for (const activate of [() => p.navigate({ type: 'search' }), () => p.doc.dispatchEvent(new Event('loop:sign-in'))]) {
    activate();
    assert.equal(p.indicator.hidden, false);
    assert.equal(p.region.hidden || p.region.inert, false, 'content remains usable while the bar finishes');
    await Promise.resolve();
    t.mock.timers.tick(399);
    assert.equal(p.indicator.dataset.complete, undefined);
    t.mock.timers.tick(1);
    assert.equal(p.indicator.dataset.complete, '');
    t.mock.timers.tick(199);
    assert.equal(p.indicator.hidden, false);
    t.mock.timers.tick(1);
    assert.equal(p.indicator.hidden, true);
  }
});

test('an older route cannot end the next bar and actual outstanding work outlasts the animation', async t => {
  const p = page(t);
  const obsolete = Promise.withResolvers(), first = Promise.withResolvers(), second = Promise.withResolvers();
  p.navigate({ type: 'feature', pageId: 'settings' }, { pending: [obsolete.promise] });
  t.mock.timers.tick(100);
  p.navigate({ type: 'feature', pageId: 'achievements' }, { source: 'history', focus: false, pending: [first.promise, second.promise] });
  assert.equal(p.indicator.hidden, false);
  obsolete.resolve();
  first.resolve();
  await Promise.allSettled([obsolete.promise, first.promise]);
  t.mock.timers.tick(2400);
  assert.equal(p.indicator.hidden, false);
  assert.equal(p.indicator.dataset.complete, undefined);
  second.reject(new Error('Renderer unavailable'));
  await Promise.allSettled([second.promise]);
  assert.equal(p.indicator.dataset.complete, '');
  t.mock.timers.tick(200);
  assert.equal(p.indicator.hidden, true);
});

test('in-page search, filters, and entering the provider player do not create a page transition', t => {
  const p = page(t, { initialRoute: { type: 'search' } });
  p.navigate({ type: 'search', query: 'gem' }, { preserveScroll: true, focus: false });
  p.navigate({ type: 'search', query: 'gem', providerId: 'netent' });
  assert.equal(p.indicator.hidden, true);
  p.navigate({ type: 'game-details', gameId: 'one' });
  assert.equal(p.indicator.hidden, false);
  p.navigate({ type: 'game', gameId: 'one' });
  assert.equal(p.indicator.hidden, true);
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
  p.controller.destroy();
  pending.resolve();
  await Promise.allSettled([pending.promise]);
  p.doc.dispatchEvent(new Event('loop:sign-in'));
  t.mock.timers.tick(1500);
  assert.equal(p.indicator.hidden, true);
});

test('initial boot on a cached deep link never flashes the route indicator', async t => {
  const initialWork = Promise.resolve();
  const p = page(t, { initialRoute: { type: 'feature', pageId: 'settings' }, initialWork });
  await Promise.allSettled([initialWork]);
  t.mock.timers.tick(500);
  assert.equal(p.indicator.hidden, true);
});

test('the thin red-to-blue bar is a single progressbar in the fixed header and respects reduced motion', async () => {
  const [html, css] = await Promise.all(['index.html', 'styles.css'].map(file =>
    readFile(new URL('../public/' + file, import.meta.url), 'utf8')));
  const header = html.match(/<header class="top-bar"[\s\S]*?<\/header>/)[0];
  assert.match(header, /id="page-loading"[^>]*role="progressbar"/);
  assert.equal(html.match(/id="page-loading"/g).length, 1);
  assert.match(css, /\.page-loading\s*\{[^}]*height:\s*3px/);
  assert.match(css, /\.page-loading::before\s*\{[^}]*linear-gradient\(90deg, var\(--buy-button-gradient-bottom\), var\(--redeem-button-gradient-bottom\)\)/);
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)[\s\S]{0,400}\.page-loading/);
});
