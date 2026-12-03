import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { ALL_GAMES, GAMES } from '../public/catalog.js';
import { GAME_ARTWORK } from '../public/game-artwork.js';
import { createGameArt } from '../public/game-artwork-view.js';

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
