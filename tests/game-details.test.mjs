import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { GAMES, getGameFacts } from '../public/catalog.js';
import { formatRoute, parseRoute } from '../public/routes.js';
import { createGameArt } from '../public/game-artwork-view.js';
import { GAME_ARTWORK } from '../public/game-artwork.js';
import { createGameDetailsCard } from '../public/game-details-card.js';

const source = (await readFile(new URL('../public/game-details-view.js', import.meta.url), 'utf8'))
  .replace(/^import .*;\r?\n/gm, '').replace(/^export function /gm, 'function ');

const games = [
  { id: 'alpha', title: 'Alpha', providerId: 'studio', providerName: 'Studio' },
  { id: 'beta', title: 'Beta', providerId: 'studio', providerName: 'Studio',
    details: { rtp: 95.5, rtpScope: 'published' } },
  { id: 'gamma', title: 'Gamma', providerId: 'other', providerName: 'Other Studio' },
  { id: 'variants', title: 'Variants', providerId: 'studio', providerName: 'Studio',
    details: { rtpVariants: [96.1, 92.01, 94.375] } },
  { id: 'range', title: 'Range', providerId: 'studio', providerName: 'Studio',
    details: { rtpRange: [97.92, 98.33] } },
  { id: 'listed', title: 'Listed', providerId: 'studio', providerName: 'Studio',
    details: { rtp: 96.2, rtpScope: 'distributor' } },
  { id: 'reported', title: 'Reported', providerId: 'studio', providerName: 'Studio',
    details: { rtp: 95.84, rtpScope: 'database', source: 'https://studio.example/game',
      rtpSource: 'https://data.example/games/reported' } },
  GAMES.find(game => game.id === 'hacksaw-1233'),
];

function detailsPage(initialRoute = { type: 'game-details', gameId: 'alpha', from: '#/fruit' }, { playerToolbar = false, signedIn = true } = {}) {
  let route = initialRoute, favorites = [];
  const created = [], subscriptions = [], memberSubscriptions = new Set(), navigations = [], backs = [];
  const document = { activeElement: null, title: '' };
  class Node {
    constructor(tag = 'div') {
      this.ownerDocument = document;
      this.tagName = tag; this.children = []; this.dataset = {}; this.attributes = new Map();
      this.listeners = new Map(); this.hidden = false; this._text = '';
      this.classList = { add: value => { this.className = `${this.className || ''} ${value}`.trim(); } };
    }
    get textContent() { return this._text + this.children.map(child => child.textContent).join(''); }
    set textContent(value) { this._text = String(value); this.children = []; }
    append(...children) { for (const child of children) { child.parent = this; this.children.push(child); } }
    replaceChildren(...children) { this._text = ''; this.children = []; this.append(...children); }
    setAttribute(key, value) { this.attributes.set(key, String(value)); }
    getAttribute(key) { return this.attributes.get(key) ?? null; }
    addEventListener(type, fn) { if (!this.listeners.has(type)) this.listeners.set(type, []); this.listeners.get(type).push(fn); }
    emit(type, properties = {}) {
      const event = { target: this, button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, ...properties };
      for (const fn of this.listeners.get(type) || []) fn(event);
      return event;
    }
    focus() { document.activeElement = this; }
  }
  const root = new Node('main'), categories = new Node('nav');
  root.hidden = true;
  document.body = new Node('body');
  const favoriteToolbar = playerToolbar ? new Node() : null;
  document.querySelector = selector => selector === '#game-details-view' ? root : selector === '#catalog-categories' ? categories
    : selector === '#game-favorite-toolbar' ? favoriteToolbar : null;
  document.createElement = tag => {
    assert.notEqual(tag, 'iframe', 'browsing pre-game details must never start a provider session');
    const element = new Node(tag); created.push(element); return element;
  };
  document.createElementNS = (_, tag) => document.createElement(tag);
  document.createTextNode = text => { const node = new Node('#text'); node.textContent = text; return node; };
  const router = {
    getRoute: () => route,
    navigate(next, options = {}) {
      route = next; navigations.push({ route: next, options });
      subscriptions.forEach(fn => fn(next, { source: 'navigate', ...options }));
    },
    subscribe(fn) { subscriptions.push(fn); },
    back(fallback) { backs.push(fallback); },
  };
  const member = {
    getState: () => ({ favorites: [...favorites] }),
    toggleFavorite(id) { favorites = favorites.includes(id) ? favorites.filter(value => value !== id) : [...favorites, id]; memberSubscriptions.forEach(fn => fn()); },
    subscribe(fn) { memberSubscriptions.add(fn); return () => memberSubscriptions.delete(fn); },
  };
  document.body.dataset.auth = signedIn ? 'member' : 'guest';
  const collections = [{ id: 'fruit', title: 'Fruit Games' }];
  const context = {
    document, router, member, URL, formatRoute, parseRoute, createGameDetailsCard, GAMES: games,
    getGameFacts: game => game.details || getGameFacts(game),
    GAME_ARTWORK, createGameArt: (game, options) => createGameArt(game, { ...options, document }),
    PROVIDERS: [{ id: 'studio', name: 'Studio' }, { id: 'other', name: 'Other Studio' }],
    getCatalogCollections: () => collections,
    LEGACY_CATEGORIES: [], GAME_FAMILIES: [{ id: 'slots', title: 'Slots' }], GAME_TYPES: [{ id: 'slots', title: 'Slots' }],
    getGameTypeId: () => 'slots', getGameCategoryIds: () => ['slots', ...collections.map(collection => collection.id)],
    getGameReleaseDate: game => game.id === 'beta' ? '2026-01-15' : null,
    createShelfIcon: () => document.createElement('svg'),
    fetch() { throw Error('Pre-game details cannot load provider resources'); },
  };
  const api = vm.runInNewContext(`${source}\ninitGameDetails({ router, member });`, context);
  const descendants = (element = root) => [element, ...element.children.flatMap(child => descendants(child))];
  const byText = (tag, text) => descendants().find(node => node.tagName === tag && node.textContent === text);
  const byRole = (role, label) => descendants().find(node => node.getAttribute('role') === role && node.textContent === label);
  return { api, root, categories, collections, favoriteToolbar, document, created, router, member, navigations, backs,
    descendants, byText, byRole,
    byId: id => descendants().find(node => node.id === id),
    get route() { return route; },
  };
}

test('pre-game details show actual catalog fields without loading a game or inventing unavailable metrics', () => {
  const page = detailsPage();
  assert.equal(page.root.hidden, false);
  assert.equal(page.byText('h1', 'Alpha').textContent, 'Alpha');
  assert.ok(page.byText('a', 'Studio'));
  assert.equal(page.byText('a', 'Slots').href, '#/slots');
  assert.ok(page.byText('a', 'Fruit Games'));
  assert.equal(page.document.body.dataset.page, 'game-details');
  assert.equal(page.categories.dataset.activeMenu, '', 'a game details page must not falsely select All Games');
  assert.equal(page.navigations.length, 0);
  assert.equal(page.created.some(node => node.tagName === 'iframe'), false);
  assert.equal(page.descendants().some(node => node.tagName === 'dt' && /RTP|Volatility|Max Win|Release date/i.test(node.textContent)), false);
  page.router.navigate({ type: 'game-details', gameId: 'beta' });
  assert.ok(page.byText('dt', 'Release date'));
  assert.equal(page.descendants().find(node => node.tagName === 'time').dateTime, '2026-01-15');
});

test('an unsigned visitor can read game information and open Login in place from its Play button', () => {
  const route = parseRoute('#/games/alpha?from=%23%2Fscratchcards');
  const page = detailsPage(route, { signedIn: false });
  const login = page.byText('button', 'Log in to play');
  assert.ok(login);
  assert.equal(login.hidden, false);
  assert.equal(login.dataset.authOpen, 'login');
  assert.equal(login.getAttribute('aria-haspopup'), 'dialog');
  assert.equal(page.root.hidden, false);
  assert.ok(page.byText('h1', 'Alpha'));
  assert.ok(page.byText('a', 'Studio'));
  login.emit('click');
  assert.deepEqual(page.route, route);
  assert.equal(page.navigations.length, 0);
});

test('game details show the matching artwork, description and verified RTP across game changes', () => {
  const game = games.find(game => game.id === 'hacksaw-1233');
  const page = detailsPage({ type: 'game-details', gameId: game.id });
  const badges = target => page.descendants(target).filter(node => node.className === 'game-details-rtp');
  const summary = page.descendants().find(node => node.className === 'game-details-summary');
  const description = page.byId('game-details-panel-1');
  for (const target of [summary, description]) {
    assert.equal(badges(target).length, 1);
    assert.equal(badges(target)[0].textContent, 'RTP 96.22%');
  }
  const cover = page.descendants(description).find(node => node.tagName === 'img');
  assert.match(cover.src, /hacksaw-1233\.webp$/);
  assert.ok(page.byText('p', getGameFacts(game).description));
  assert.ok(page.byText('dt', 'Volatility'));
  assert.ok(page.byText('dt', 'Paylines'));
  assert.ok(page.byText('dd', '19'));
  assert.match(page.byId('game-details-panel-0').textContent, /12,500/);
  page.router.navigate({ type: 'game-details', gameId: 'beta' });
  assert.deepEqual(badges(page.root).map(badge => badge.textContent), Array(2).fill('RTP 95.50%'));
  page.router.navigate({ type: 'game-details', gameId: 'alpha' });
  assert.equal(badges(page.root).length, 0);
  assert.equal(page.byText('dt', 'Volatility'), undefined);
});

test('the header and description show one RTP percentage for each data shape and source', () => {
  const page = detailsPage();
  for (const [gameId, percentage] of [
    ['variants', '96.10%'],
    ['range', '98.33%'],
    ['beta', '95.50%'],
    ['listed', '96.20%'],
    ['reported', '95.84%'],
  ]) {
    page.router.navigate({ type: 'game-details', gameId });
    const card = page.descendants().find(node => node.className === 'game-details-card');
    const badges = page.descendants(card).filter(node => node.className === 'game-details-rtp');
    const badgeText = 'RTP ' + percentage;
    assert.deepEqual(badges.map(node => node.textContent), [badgeText, badgeText]);
    for (const badge of badges) {
      for (const element of page.descendants(badge)) {
        const help = [element.title, element.getAttribute('aria-label')].filter(Boolean).join(' ');
        assert.doesNotMatch(help, /published|distributor|reported|cited source|variants|range/i);
      }
    }
    const information = page.byId('game-details-panel-0');
    assert.doesNotMatch(information.textContent, /RTP (?:variants|range|source)|(?:published|listed|reported) RTP|data\.example|studio\.example/i);
    const links = page.descendants(card).filter(node => node.tagName === 'a');
    assert.ok(links.every(link => link.href !== 'https://data.example/games/reported' && link.href !== 'https://studio.example/game'));
  }
});

test('the pre-game Back button opens the lobby for browsing origins', () => {
  for (const from of ['#/fruit', '#/providers/studio', '#/profile', undefined]) {
    const page = detailsPage({ type: 'game-details', gameId: 'alpha', ...(from ? { from } : {}) });
    const back = page.byText('button', 'Back');
    assert.equal(back.getAttribute('aria-label'), 'Back to lobby');
    back.emit('click');
    assert.equal(page.route.type, 'home');
    assert.equal(page.backs.length, 0, 'the page control must not traverse browsing history');
  }
});

test('the pre-game Back button returns to the originating global search results', () => {
  const from = '#/search?q=alpha&from=%23%2Fslots';
  const page = detailsPage({ type: 'game-details', gameId: 'alpha', from });
  const back = page.byText('button', 'Back');
  assert.equal(back.getAttribute('aria-label'), 'Back to search results');
  back.emit('click');
  assert.deepEqual(page.backs, [parseRoute(from)]);
  assert.equal(page.navigations.length, 0);
});

test('a provider link opens its provider page', () => {
  const page = detailsPage();
  const provider = page.byText('a', 'Studio');
  assert.equal(provider.href, '#/providers/studio');
  const modified = provider.emit('click', { ctrlKey: true });
  assert.equal(modified.defaultPrevented, false);
  assert.equal(page.navigations.length, 0, 'modified clicks retain native link behavior');
  const click = provider.emit('click');
  assert.equal(click.defaultPrevented, true);
  assert.equal(page.route.type, 'provider');
  assert.equal(page.route.providerId, 'studio');
  assert.equal(page.root.hidden, true);
});

test('collection links reflect current membership and open the collection page', () => {
  const page = detailsPage();
  assert.ok(page.byText('dt', 'Collections'));
  page.collections[0].title = 'Fruit Selection';
  page.router.navigate({ type: 'game-details', gameId: 'beta' });
  assert.equal(page.byText('a', 'Fruit Games'), undefined);
  const link = page.byText('a', 'Fruit Selection');
  assert.equal(link.href, '#/collections/fruit');
  link.emit('click');
  assert.equal(page.route.type, 'category');
  assert.equal(page.route.categoryId, 'fruit');
});

test('favorite controls share member state and reflect changes made elsewhere without rerendering the page', () => {
  const page = detailsPage();
  const favorite = page.descendants().find(node => node.getAttribute('aria-label') === 'Save Alpha to favorites');
  assert.equal(favorite.getAttribute('aria-pressed'), 'false');
  favorite.emit('click');
  assert.deepEqual(page.member.getState().favorites, ['alpha']);
  assert.equal(favorite.getAttribute('aria-pressed'), 'true');
  assert.equal(favorite.getAttribute('aria-label'), 'Remove Alpha from favorites');
  page.member.toggleFavorite('alpha');
  assert.equal(favorite.getAttribute('aria-pressed'), 'false');
  assert.equal(favorite.textContent, 'Favorite');
});

test('information and description use one keyboard-operable selected tab and matching visible panel', () => {
  const page = detailsPage();
  const information = page.byRole('tab', 'Information'), description = page.byRole('tab', 'Description');
  assert.equal(information.getAttribute('aria-selected'), 'true');
  assert.equal(description.tabIndex, -1);
  const key = information.emit('keydown', { key: 'ArrowRight' });
  assert.equal(key.defaultPrevented, true);
  assert.equal(page.document.activeElement, description);
  assert.equal(description.getAttribute('aria-selected'), 'true');
  assert.equal(information.tabIndex, -1);
  assert.equal(page.byId(information.getAttribute('aria-controls')).hidden, true);
  assert.equal(page.byId(description.getAttribute('aria-controls')).hidden, false);
  description.emit('keydown', { key: 'Home' });
  assert.equal(page.document.activeElement, information);
  assert.equal(information.getAttribute('aria-selected'), 'true');
});

test('removed game links cannot start a session', () => {
  const page = detailsPage();
  page.router.navigate({ type: 'game-details', gameId: 'removed' });
  assert.equal(page.route.type, 'home');
  assert.equal(page.navigations.at(-1).options.replace, true);
  assert.equal(page.root.hidden, true);
  assert.equal(page.created.some(node => node.tagName === 'iframe'), false);
});

test('collapsed details identify the game without a retired discovery shelf', () => {
  const page = detailsPage();
  const summary = page.descendants().find(node => node.className === 'game-details-summary');
  assert.equal(summary.textContent, 'AlphaBy Studio');
  const providerLink = page.descendants(summary).find(node => node.tagName === 'a');
  assert.equal(providerLink.href, '#/providers/studio');
  assert.equal(providerLink.textContent, 'Studio');
  const toggle = page.descendants(summary).find(node => node.tagName === 'button');
  const panel = page.byId(toggle.getAttribute('aria-controls'));
  summary.emit('click');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(panel.hidden, true);
  toggle.emit('click');
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(panel.hidden, false);
  toggle.emit('click');
  assert.equal(panel.hidden, true);
  assert.equal(page.descendants().some(node => node.className === 'game-shelf'), false);
  assert.equal(page.byText('a', 'All'), undefined);
});

test('collapsed game provider is independently navigable without opening the disclosure', () => {
  const page = detailsPage();
  const summary = page.descendants().find(node => node.className === 'game-details-summary');
  const link = page.descendants(summary).find(node => node.tagName === 'a');
  assert.equal(link.emit('click', { ctrlKey: true }).defaultPrevented, false);
  assert.equal(link.emit('click').defaultPrevented, true);
  assert.equal(page.route.type, 'provider');
  assert.equal(page.route.providerId, 'studio');
});

test('one player toolbar favorite follows the current game', async () => {
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.deepEqual([...html.matchAll(/id="(game-favorite-[^"]+)"/g)].map(match => match[1]), ['game-favorite-toolbar']);
  const page = detailsPage(undefined, { playerToolbar: true });
  const toolbar = page.favoriteToolbar;
  assert.equal(toolbar.children.length, 1);
  const alpha = toolbar.children[0];
  assert.equal(alpha.getAttribute('aria-label'), 'Save Alpha to favorites');
  assert.equal(alpha.getAttribute('aria-pressed'), 'false');
  alpha.emit('click');
  assert.equal(alpha.getAttribute('aria-pressed'), 'true');
  assert.equal(alpha.getAttribute('aria-label'), 'Remove Alpha from favorites');
  page.router.navigate({ type: 'game-details', gameId: 'beta' });
  assert.equal(toolbar.children.length, 1);
  const beta = toolbar.children[0];
  assert.equal(beta.getAttribute('aria-label'), 'Save Beta to favorites');
  assert.equal(beta.getAttribute('aria-pressed'), 'false');
  beta.emit('click');
  assert.deepEqual(page.member.getState().favorites, ['alpha', 'beta']);
  assert.equal(beta.getAttribute('aria-pressed'), 'true');
});
