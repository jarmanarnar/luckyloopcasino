import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { PAGE_SIZE, pageSlice } from '../public/catalog-page-model.js';

const modules = ['catalog-game-card.js', 'field-actions.js', 'catalog-view.js'];
const source = (await Promise.all(modules.map(file =>
  readFile(new URL(`../public/${file}`, import.meta.url), 'utf8')))).join('\n')
  .replace(/^import .*;\r?\n/gm, '').replaceAll('export function ', 'function ');

test('Show more keeps original cards, announces each batch, and preserves keyboard and pointer continuity', () => {
  const elements = new Map(), document = {};
  class Element {
    children = [];
    dataset = {};
    events = {};
    classList = { toggle() {} };
    style = { setProperty() {} };
    get childElementCount() { return this.children.length; }
    get firstElementChild() { return this.children[0]; }
    append(...items) { this.children.push(...items); }
    replaceChildren(...items) { this.children = items; }
    addEventListener(name, listener) { this.events[name] = listener; }
    setAttribute(name, value) { this[name] = value; }
    closest() { return this; }
    getBoundingClientRect() { return { bottom: 0 }; }
    focus(options) { document.activeElement = this; this.focusOptions = options; }
  }
  document.body = new Element();
  document.createElement = () => new Element();
  document.querySelector = selector => {
    if (!elements.has(selector)) elements.set(selector, new Element());
    return elements.get(selector);
  };
  const records = Array.from({ length: 72 }, (_, i) => ({ id: String(i), title: 'Game ' + i }));
  const route = { type: 'games', query: '' };
  let limit, modelReads = 0, columns = 4, artworkRequest;
  const priority = new Map();
  const router = { getRoute: () => route, getCatalogLimit: () => limit, saveCatalogLimit(value) { limit = value; }, subscribe() {} };
  const context = {
    router, document, PAGE_SIZE, pageSlice, PROVIDERS: [], GAME_FAMILIES: [],
    getLobbySections: () => [], merchandising: { subscribe() {} }, subscribePopularity() {},
    getCatalogPage() {
      modelReads++;
      return { ...route, title: 'Games', games: records };
    },
    createGameArt: (game, options) => {
      priority.set(game.id, options.eager);
      return new Element();
    },
    waitForVisibleCardArtwork(root, options) { artworkRequest = { root, options }; },
    enhanceCatalogSelect: () => ({ refresh() {}, close() {} }),
    ResizeObserver: class { observe() {} },
    window: { innerWidth: 390, innerHeight: 844, scrollY: 0, matchMedia: () => ({}), clearTimeout() {}, getComputedStyle: () => ({ getPropertyValue: () => String(columns) }) },
  };
  const catalog = vm.runInNewContext(source + '\ninitCatalogView({ router });', context);
  const signal = new AbortController().signal;
  document.querySelector('.top-bar').getBoundingClientRect = () => ({ bottom: 64 });
  document.querySelector('#mobile-nav').getBoundingClientRect = () => ({ top: 781, height: 63 });
  catalog.prepareInitialArtwork(signal);
  assert.equal(artworkRequest.root, document.querySelector('#lobby-view'));
  assert.deepEqual({ ...artworkRequest.options.bounds }, { left: 0, right: 390, top: 64, bottom: 781 });
  assert.equal(artworkRequest.options.signal, signal);
  assert.equal(artworkRequest.options.timeoutMs, 1500);
  document.hidden = true;
  artworkRequest = null;
  catalog.prepareInitialArtwork(signal);
  assert.equal(artworkRequest, null);
  document.hidden = false;
  const shelves = elements.get('#catalog-shelves');
  const track = shelves.firstElementChild.firstElementChild;
  const count = elements.get('#catalog-count');
  const more = elements.get('#catalog-more');
  const originalCard = track.firstElementChild;
  assert.equal(track.childElementCount, 35);
  assert.equal(count.children.at(-1), '35 of 72 games');
  assert.equal(priority.get('3'), true);
  assert.equal(priority.get('4'), false);

  columns = 3;
  more.focus();
  more.events.click({ detail: 1 });
  assert.strictEqual(shelves.firstElementChild.firstElementChild, track);
  assert.strictEqual(track.firstElementChild, originalCard);
  assert.equal(track.childElementCount, 70);
  assert.equal(priority.get('37'), true, 'start the first newly requested row immediately at the current width');
  assert.equal(priority.get('38'), false, 'keep the rest of the new batch lazy');
  assert.equal(count.firstElementChild.textContent, '35 games added. ');
  assert.equal(count.children.at(-1), '70 of 72 games');
  assert.equal(document.activeElement, track.children[35].firstElementChild);
  assert.equal(document.activeElement.focusOptions.preventScroll, true);
  assert.equal(limit, 70);

  more.focus();
  more.events.click({ detail: 0 });
  assert.equal(track.childElementCount, 72);
  assert.equal(count.firstElementChild.textContent, '2 games added. ');
  assert.equal(count.children.at(-1), 'All 72 games shown');
  assert.equal(more.hidden, true);
  assert.equal(document.activeElement, track.children[70].firstElementChild);
  assert.equal(document.activeElement.focusOptions.preventScroll, false);
  assert.equal(limit, 72);
  assert.equal(modelReads, 1, 'appending a local batch does not redo filters and sorting');
  assert.equal(new Set(track.children.map(card => card.firstElementChild.dataset.game)).size, 72);
});
