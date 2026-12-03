import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { ALL_GAMES, GAMES } from '../public/catalog.js';
import { GAME_ARTWORK } from '../public/game-artwork.js';
import { createGameArt, loadCardImage, waitForVisibleCardArtwork } from '../public/game-artwork-view.js';

function documentStub(imageState = {}) {
  return { createElement(tag) { return { tag, dataset: {}, children: [], events: {}, hidden: false,
    ...(tag === 'img' ? { complete: false, naturalWidth: 0, ...imageState } : {}),
    append(child) { child.parentNode = this; this.children.push(child); },
    setAttribute(name, value) { this[name] = value; },
    addEventListener(name, fn) { this.events[name] = fn; },
  }; } };
}

test('the reviewed covers belong to available games and are valid local image files', async () => {
  const active = new Set(GAMES.map(game => game.id));
  assert.equal(Object.keys(GAME_ARTWORK).length, 1519);
  for (const [id, artwork] of Object.entries(GAME_ARTWORK)) {
    assert.ok(active.has(id), `Artwork cannot reintroduce ${id}`);
    assert.ok(artwork.width > 0 && artwork.height > 0);
    assert.match(artwork.src, /^assets\/games\/(?:(?:hacksaw|hacksaw-reviewed|relax)\/)?[A-Za-z0-9-]+\.(?:webp|jpe?g|png|avif)$/);
    const bytes = await readFile(new URL(`../public/${artwork.src}`, import.meta.url));
    if (artwork.src.endsWith('.webp')) {
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    } else if (artwork.src.endsWith('.avif')) {
      assert.equal(bytes.toString('ascii', 4, 8), 'ftyp');
      assert.ok(bytes.subarray(8, bytes.readUInt32BE(0)).includes(Buffer.from('avif')));
    } else if (artwork.src.endsWith('.png')) {
      assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    } else assert.deepEqual([...bytes.subarray(0, 3)], [255, 216, 255]);
  }
});

test('a pending cover reserves its size and only exposes the title fallback on a real error', () => {
  const game = GAMES.find(game => game.id === 'nunchucksr96f100');
  const art = createGameArt(game, { document: documentStub() });
  const [title, image] = art.children;
  assert.equal(title.textContent, game.title);
  assert.equal(title.hidden, true);
  assert.equal(art.dataset.artwork, 'pending');
  assert.equal(art['aria-hidden'], 'true', 'the card button and game headings already supply the accessible name');
  assert.equal(image.src, GAME_ARTWORK[game.id].src);
  assert.equal(image.alt, '');
  assert.equal(image.loading, 'lazy');
  image.events.error();
  assert.equal(title.hidden, false);
  assert.equal(image.hidden, true);
  assert.equal(art.dataset.artwork, 'unavailable');
  assert.equal(image.width, GAME_ARTWORK[game.id].width);
  assert.equal(image.height, GAME_ARTWORK[game.id].height);
});

test('catalog cards select compact WebP sources while detail art keeps its original', async () => {
  const game = GAMES.find(game => game.id === 'nunchucksr96f100');
  const imageFor = options => createGameArt(game, { document: documentStub(), ...options }).children[1];
  const first = imageFor({ thumbnail: true, eager: true }), later = imageFor({ thumbnail: true });
  assert.equal(first.loading, 'eager');
  assert.equal(later.loading, 'lazy');
  assert.ok(later.sizes.startsWith('auto,'));
  assert.equal(first.srcset, later.srcset);
  assert.equal(first.src, `assets/game-thumbnails/160/${game.id}.webp`);
  assert.equal(first.srcset, `${first.src} 160w, assets/game-thumbnails/320/${game.id}.webp 256w`);
  assert.equal(imageFor({ eager: true }).src, GAME_ARTWORK[game.id].src);
  assert.equal(imageFor({ eager: true }).srcset, undefined);
  for (const width of [160, 320]) {
    const names = new Set(await readdir(new URL(`../public/assets/game-thumbnails/${width}/`, import.meta.url)));
    for (const { id } of GAMES) assert.ok(names.has(`${id}.webp`), `Missing ${width}px delivery art for ${id}`);
  }
});

test('each cover reveals independently as soon as its native image is ready', () => {
  const game = GAMES.find(game => game.id === 'nunchucksr96f100');
  const art = createGameArt(game, { document: documentStub() });
  const [title, image] = art.children;
  assert.equal(title.hidden, true);
  assert.equal(art.dataset.artwork, 'pending');
  const cached = createGameArt(game, { document: documentStub({ complete: true, naturalWidth: 300 }) });
  assert.equal(cached.dataset.artwork, 'ready', 'warm cards never wait for a neighboring cover');
  assert.equal(art.dataset.artwork, 'pending');
  image.complete = true;
  image.naturalWidth = GAME_ARTWORK[game.id].width;
  image.events.load();
  assert.equal(title.hidden, true);
  assert.equal(art.dataset.artwork, 'ready');
  assert.equal(image.width, GAME_ARTWORK[game.id].width);
  assert.equal(image.height, GAME_ARTWORK[game.id].height);
});

test('an observed thumbnail only exposes a request URL when its clipped card enters view', () => {
  const game = GAMES.find(game => game.id === 'nunchucksr96f100');
  const observed = new Set();
  const observer = { observe: image => observed.add(image), unobserve: image => observed.delete(image) };
  const create = () => createGameArt(game, { document: documentStub(), thumbnail: true, observer }).children[1];
  const near = create(), clipped = create();
  assert.equal(near.srcset, undefined);
  assert.equal(clipped.src, undefined);
  assert.equal(observed.size, 2);
  loadCardImage(near);
  assert.equal(near.src, `assets/game-thumbnails/160/${game.id}.webp`);
  assert.match(near.srcset, /320\//);
  assert.equal(clipped.srcset, undefined);
  assert.equal(clipped.src, undefined);
  assert.deepEqual([...observed], [clipped]);
  near.src = 'already-requested';
  loadCardImage(near);
  assert.equal(near.src, 'already-requested');
});

test('constrained connections use the compact thumbnail even on a high-density display', () => {
  const game = GAMES.find(game => game.id === 'nunchucksr96f100');
  function candidates(connection) {
    const doc = documentStub();
    doc.defaultView = { navigator: { connection }, devicePixelRatio: 3 };
    return createGameArt(game, { document: doc, thumbnail: true }).children[1].srcset;
  }
  for (const connection of [{ effectiveType: '3g' }, { effectiveType: '2g' }, { effectiveType: '4g', saveData: true }]) {
    assert.equal(candidates(connection), `assets/game-thumbnails/160/${game.id}.webp 160w`);
  }
  assert.match(candidates({ effectiveType: '4g' }), /320\//);
});

test('a valid cached cover skips extra decoding and an unresolved responsive candidate stays pending', () => {
  const game = GAMES.find(game => game.id === 'nunchucksr96f100');
  const art = createGameArt(game, { document: documentStub({ complete: true, naturalWidth: 300,
    decode: () => assert.fail('The browser can paint a complete image without a second decode promise') }) });
  assert.equal(art.dataset.artwork, 'ready');
  assert.equal(art.children[0].hidden, true);
  assert.equal(art.children[1].hidden, false);

  const unresolved = createGameArt(game, { document: documentStub({ complete: true, naturalWidth: 0 }) });
  assert.equal(unresolved.dataset.artwork, 'pending');
  assert.equal(unresolved.children[0].hidden, true);
  unresolved.children[1].events.error();
  assert.equal(unresolved.dataset.artwork, 'unavailable');
  assert.equal(unresolved.children[0].hidden, false);
  assert.equal(unresolved.children[1].hidden, true);
});

test('a responsive image recovers after a broken candidate once the replacement loads', () => {
  const game = GAMES.find(game => game.id === 'nunchucksr96f100');
  const art = createGameArt(game, { document: documentStub(), thumbnail: true });
  const [title, image] = art.children;
  image.events.error();
  image.events.load();
  assert.equal(art.dataset.artwork, 'unavailable');
  assert.equal(title.hidden, false);
  image.complete = true;
  image.naturalWidth = 160;
  image.events.load();
  assert.equal(art.dataset.artwork, 'ready');
  assert.equal(title.hidden, true);
  assert.equal(image.hidden, false);
});

test('games without reviewed covers use visible names without requesting images', () => {
  const fixtures = [
    { game: { id: 'no-cover', title: 'Existing title' } },
    ...['hacksaw-1632', 'hacksaw-2491'].map(id => {
      const game = ALL_GAMES.find(game => game.id === id);
      assert.ok(game, id);
      return { game, eager: true };
    }),
  ];
  for (const { game, eager } of fixtures) {
    const { id } = game;
    assert.equal(GAME_ARTWORK[id], undefined, id);
    const art = createGameArt(game, { document: documentStub(), eager });
    assert.equal(art.children.length, 1, id);
    assert.equal(art.children[0].tag, 'span', id);
    assert.equal(art.children[0].textContent, game.title, id);
    assert.equal(art.children[0].hidden, false, id);
    assert.equal(art.dataset.artwork, 'unavailable', id);
  }
});

function navigationArt(positions) {
  let timeout;
  const bounds = { left: 40, right: 300, top: 60, bottom: 300 };
  const view = {
    setTimeout(callback) { timeout = callback; return 1; },
    clearTimeout() { timeout = undefined; },
  };
  const cards = positions.map(([left, top]) => {
    const image = Object.assign(new EventTarget(), { loading: 'lazy', complete: false, naturalWidth: 0 });
    const title = { hidden: true };
    const art = { children: [title, image], dataset: { artwork: 'pending' } };
    image.closest = () => art;
    return { image, art, title,
      querySelector(selector) { return selector === 'button' ? {} : image; },
      getBoundingClientRect: () => ({ left, top, right: left + 70, bottom: top + 90 }),
    };
  });
  const track = { children: cards, getBoundingClientRect: () => ({ left: 40, right: 240, top: 0, bottom: 900 }) };
  const root = { ownerDocument: { defaultView: view }, querySelectorAll: () => [track] };
  return { cards, root, bounds, expire: () => timeout(), scheduled: () => Boolean(timeout) };
}

test('navigation waits for decoded visible covers and skips images clipped by the rail or content viewport', async () => {
  const page = navigationArt([[50, 90], [245, 90], [50, 310]]);
  const [visible, clipped, below] = page.cards;
  let decoded;
  visible.image.decode = () => new Promise(resolve => { decoded = resolve; });
  const ready = waitForVisibleCardArtwork(page.root, { bounds: page.bounds });
  assert.equal(visible.image.loading, 'eager');
  assert.equal(clipped.image.loading, 'lazy');
  assert.equal(below.image.loading, 'lazy');
  visible.image.dispatchEvent(new Event('load'));
  assert.ok(page.scheduled());
  decoded();
  assert.deepEqual(await ready, [visible]);
  assert.equal(page.scheduled(), false);
});

test('a slow visible cover reveals its name at the deadline and a cancelled route leaves its artwork alone', async () => {
  const page = navigationArt([[50, 90]]);
  const [card] = page.cards;
  const oldRoute = new AbortController();
  const cancelled = waitForVisibleCardArtwork(page.root, { bounds: page.bounds, signal: oldRoute.signal });
  oldRoute.abort();
  assert.deepEqual(await cancelled, []);
  assert.equal(page.scheduled(), false);
  assert.equal(card.art.dataset.artwork, 'pending');

  const ready = waitForVisibleCardArtwork(page.root, { bounds: page.bounds });
  page.expire();
  assert.deepEqual(await ready, [card]);
  assert.equal(card.art.dataset.artwork, 'unavailable');
  assert.equal(card.title.hidden, false);
});

test('the shared cold-load deadline reveals the title of a pending visible cover', async () => {
  const page = navigationArt([[60, 80]]);
  const controller = new AbortController();
  const ready = waitForVisibleCardArtwork(page.root, { bounds: page.bounds, signal: controller.signal, timeoutMs: 1500 });
  controller.abort(new DOMException('Artwork deadline', 'TimeoutError'));
  assert.deepEqual(await ready, []);
  assert.equal(page.cards[0].title.hidden, false);
  assert.equal(page.scheduled(), false);
});
