import { initCoinChooser } from '../public/coin-chooser.js';
import { initPlayerDisplay } from '../public/player-display.js';
import { getFrameLayout, needsLandscapeViewport } from '../public/game-presentation.js';
import { AVATARUX_GAMES } from '../public/avatarux-games.js';
import { THREE_OAKS_GAMES } from '../public/three-oaks-games.js';
import { RELAX_GAMES } from '../public/relax-games.js';
import { getProviderDemoUrl } from '../public/provider-demo-urls.js';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { formatRoute, parseRoute } from '../public/routes.js';

const source = (await readFile(new URL('../public/game-view.js', import.meta.url), 'utf8'))
  .replace(/^import .*;\r?\n/gm, '').replace('export function initGameView', 'function initGameView');

const additionalNativeGames = [
  AVATARUX_GAMES.find(game => new URL(game.url).hostname === 'cdn-demo-eu.avatarux.app'),
  AVATARUX_GAMES.find(game => new URL(game.url).pathname === '/launch/fun'),
  THREE_OAKS_GAMES[0],
  RELAX_GAMES[0],
];

function gamePage({ hash = '', scrollY = 0, routerMode = false, currency = 'GC', preplay = true, viewportWidth = 1280, coarsePointer = viewportWidth <= 1024, signedIn = true, bgamingOrigin = 'https://demo.bgaming-network.com', navigatorInfo = { maxTouchPoints: 0 } } = {}) {
  const frames = [], readiness = [], resizers = [], raf = new Map(), timers = new Map(), scrolls = [], externalOpens = [];
  let nextId = 1, currentHash = hash;
  const document = { activeElement: null };
  class Node {
    constructor(id = '') {
      this.id = id;
      this.dataset = {};
      this.attributes = new Map();
      this.listeners = new Map();
      this.children = [];
      this.hidden = false;
      this.isConnected = true;
      this.style = { removeProperty(name) { delete this[name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())]; } };
    }
    querySelector(selector) {
      for (const child of this.children) {
        if ('.' + child.className === selector) return child;
        const nested = child.querySelector(selector);
        if (nested) return nested;
      }
      return null;
    }
    prepend(child) { child.parent = this; this.children.unshift(child); }
    append(...children) {
      for (const child of children) { child.parent = this; this.children.push(child); }
    }
    replaceChildren(...children) {
      for (const child of this.children) { child.parent = null; child.isConnected = false; }
      this.children = [];
      this.append(...children);
    }
    addEventListener(type, listener) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(listener);
    }
    emit(type, details = {}) {
      const event = { target: this, defaultPrevented: false,
        preventDefault() { this.defaultPrevented = true; }, ...details };
      for (const listener of this.listeners.get(type) || []) listener(event);
      return event;
    }
    focus() { document.activeElement = this; }
    matches(selector) { assert.equal(selector, ':focus-visible'); return this.focusVisible === true; }
    contains(node) {
      for (let candidate = node; candidate; candidate = candidate.parent) if (candidate === this) return true;
      return false;
    }
    closest(selector) {
      assert.equal(selector, '.game-launch[data-game]');
      return this.dataset.game ? this : this.parent?.closest(selector) || null;
    }
    setAttribute(name, value) { this.attributes.set(name, value); }
    removeAttribute(name) { this.attributes.delete(name); }
    getAttribute(name) { return this.attributes.get(name) ?? null; }
    getBoundingClientRect() { return this.bounds || { width: 1000, height: 650 }; }
  }
  const ids = ['lobby-view', 'game-view', 'game-frame-host', 'game-load-status',
    'game-loading', 'game-loading-reveal', 'game-loading-retry', 'game-loading-back', 'catalog-shelves', 'results', 'game-theater', 'game-fullscreen'];
  if (preplay) ids.push('game-preplay', 'game-preplay-guest', 'game-preplay-member', 'game-play-gc', 'game-play-sc', 'game-preplay-fullscreen', 'game-play-confirm', 'game-coin-info', 'game-coin-question', 'game-coin-answer', 'game-coin-info-trigger', 'game-coin-info-anchor');
  const nodes = Object.fromEntries(ids.map(id => [id, new Node(id)]));
  document.body = new Node('body');
  document.body.append(nodes['lobby-view'], nodes['game-view'], nodes.results);
  nodes['lobby-view'].append(nodes['catalog-shelves']);
  nodes['game-view'].append(nodes['game-frame-host'], nodes['game-loading']);
  nodes['game-loading'].append(nodes['game-load-status'], nodes['game-loading-reveal'], nodes['game-loading-retry'], nodes['game-loading-back']);
  if (preplay) {
    const card = new Node();
    card.className = 'game-preplay__card';
    nodes['game-view'].append(nodes['game-preplay']);
    nodes['game-preplay'].append(card);
  }
  const events = new Node();
  document.addEventListener = events.addEventListener.bind(events);
  let modalOpen = false;
  document.querySelector = selector => selector === 'dialog[open]'
    ? modalOpen ? new Node('dialog') : null : nodes[selector.slice(1)] || null;
  document.createElement = tag => {
    if (tag !== 'iframe') return new Node();
    const frame = new Node();
    frames.push(frame);
    return frame;
  };
  const windowEvents = new Node();
  const window = {
    innerWidth: viewportWidth, scrollX: 0, scrollY,
    location: { get hash() { return currentHash; }, set hash(value) { currentHash = value && !value.startsWith('#') ? `#${value}` : value; } },
    addEventListener: windowEvents.addEventListener.bind(windowEvents),
    matchMedia(query) {
      return {
        get matches() {
          if (query === '(width <= 1024px) and (pointer: coarse)') return window.innerWidth <= 1024 && coarsePointer;
          if (query === '(width <= 1024px)') return window.innerWidth <= 1024;
          return query === '(any-pointer: coarse)' && coarsePointer;
        },
        addEventListener() {},
      };
    },
    setTimeout(callback, delay = 0) { const id = nextId++; timers.set(id, { callback, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    requestAnimationFrame(callback) { const id = nextId++; raf.set(id, callback); return id; },
    cancelAnimationFrame(id) { raf.delete(id); },
    scrollTo(options) { scrolls.push(options); window.scrollX = options.left; window.scrollY = options.top; },
    open(...args) { externalOpens.push(args); return {}; },
  };
  let route = parseRoute(hash);
  const subscribers = [];
  const routeChanges = [];
  const router = routerMode ? {
    getRoute: () => route,
    navigate(next) {
      route = next; routeChanges.push(next);
      currentHash = formatRoute(next);
      for (const listener of [...subscribers].sort((a, b) => a.priority - b.priority)) listener.fn(next);
    },
    subscribe(fn, { priority = 0 } = {}) { subscribers.push({ fn, priority }); },
    back(fallback) { this.navigate(fallback); },
  } : undefined;
  const accountListeners = [], gameVisits = [];
  let verificationOpens = 0;
  const account = { async recordGameVisit(game) { gameVisits.push(game.id); }, isSignedIn: () => signedIn, getSnapshot: () => ({ wallet: { currency } }), subscribe: fn => accountListeners.push(fn), async selectCurrency(value) { currency=value; accountListeners.forEach(fn=>fn()); return {ok:true}; } };
  const verifyPhone = () => verificationOpens++;
  const context = {
    initCoinChooser, account, verifyPhone, initPlayerDisplay: options => initPlayerDisplay({ ...options, document, window }),
    document, window, router, formatRoute, parseRoute, navigator: navigatorInfo, Element: Node, URL, URLSearchParams,
    GAMES: [
      { id: 'alpha', title: 'Alpha', providerId: 'red-tiger' },
      { id: 'beta', title: 'Beta', providerId: 'netent' },
      { id: 'nunchucksr96f100', title: 'Nunchucks', providerId: 'netent' },
      { id: 'bgaming-book-of-cats', title: 'Book of Cats', providerId: 'bgaming' },
      { id: 'gamzix-solar-strike-hold-the-spin', title: 'Solar Strike: Hold the Spin', providerId: 'gamzix' },
      ...additionalNativeGames,
    ],
    getLaunchDevice(width) { return width <= 1024 ? 'mobile' : 'desktop'; },
    getLaunchUrl(game, device) {
      return game.providerId === 'bgaming' ? `${bgamingOrigin}/play/BookOfCats/FUN?server=demo`
        : game.providerId === 'gamzix' ? 'https://link.gamzix.com/Solar-Strike-Hold-The-Spin'
        : ['avatarux', '3-oaks', 'relax'].includes(game.providerId) ? getProviderDemoUrl(game, device)
        : `https://demo.example/${game.id}?device=${device}`;
    },
    getFrameLayout, needsLandscapeViewport,
    watchGameReady(frame, game, ready, fail) {
      const watch = { frame, game, ready, fail, stopped: false };
      readiness.push(watch);
      return () => { watch.stopped = true; };
    },
    ResizeObserver: class {
      constructor(callback) { this.callback = callback; resizers.push(this); }
      observe(node) { this.target = node; }
    },
  };
  const api = vm.runInNewContext(`${source}\ninitGameView({ router, account, verifyPhone });`, context);
  const flushHash = () => windowEvents.emit('hashchange');
  function launcher(id) {
    const button = new Node(`launcher-${id}`);
    button.dataset.game = id;
    nodes['catalog-shelves'].append(button);
    return button;
  }
  return { nodes, document, window, frames, externalOpens, gameVisits, readiness, resizers, raf, timers, scrolls, api, router, routeChanges,
    verificationOpens: () => verificationOpens,
    login() { signedIn = true; accountListeners.forEach(fn => fn()); },
    logout() { signedIn = false; accountListeners.forEach(fn => fn()); },
    setCurrency(value) { currency = value; accountListeners.forEach(fn => fn()); },
    flushTimers(through = Infinity) {
      for (const [id, { callback, delay }] of [...timers].sort((a, b) => a[1].delay - b[1].delay)) {
        if (delay <= through && timers.delete(id)) callback();
      }
    },
    play() { nodes['game-play-confirm'].emit('click'); },
    reinitialize: () => context.initGameView(),
    setModal(value) { modalOpen = value; },
    flushHash,
    navigate(value) { if (router) router.navigate(parseRoute(value)); else { window.location.hash = value; flushHash(); } },
    launch(id) { const button = launcher(id); button.focus(); nodes['catalog-shelves'].emit('click', { target: button }); flushHash(); return button; },
    flushPaint() {
      const pending = [...raf.values()]; raf.clear();
      pending.forEach(callback => callback());
    },
    escape(details = {}) { return events.emit('keydown', { key: 'Escape', ...details }); },
  };
}

test('initial lobby and direct game links create a provider frame only on Play', () => {
  const lobby = gamePage();
  assert.equal(lobby.document.querySelector('#back-to-lobby'), null);
  assert.equal(lobby.document.body.dataset.view, 'lobby');
  assert.equal(lobby.nodes['game-view'].hidden, true);
  assert.equal(lobby.reinitialize(), lobby.api);
  assert.equal(lobby.resizers.length, 1);
  assert.equal(lobby.frames.length, 0);

  const page = gamePage({ hash: '#game=alpha' });
  assert.equal(page.document.body.dataset.view, 'game');
  assert.equal(page.nodes['lobby-view'].hidden, true);
  assert.equal(page.frames.length, 0);
  assert.equal(page.readiness.length, 0);
  page.play();
  assert.equal(page.frames.length, 1);
  assert.equal(page.frames[0].title, 'Alpha demo');
  page.flushHash();
  assert.equal(page.frames.length, 1, 'the same hash never restarts a game');
});

test('direct link with missing chooser markup cannot implicitly start a provider', () => {
  const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: false });
  page.flushTimers(); page.resizers[0].callback();
  assert.equal(page.frames.length, 0);
  assert.equal(page.readiness.length, 0);
});

const nativeLoaders = [
  { gameId: 'bgaming-book-of-cats', reason: 'bgaming-loader', bgamingOrigin: 'https://demo.bgaming-network.com' },
  { gameId: 'bgaming-book-of-cats', reason: 'bgaming-loader', bgamingOrigin: 'https://bgaming-network.com' },
  { gameId: 'gamzix-solar-strike-hold-the-spin', reason: 'gamzix-loader' },
  ...additionalNativeGames.map(game => ({ gameId: game.id, reason: `${game.providerId}-loader` })),
];

test('native provider loaders hand off without claiming complete game readiness', () => {
  for (const { gameId, reason, bgamingOrigin } of nativeLoaders) {
    const page = gamePage({ hash: `#game=${gameId}`, routerMode: true, bgamingOrigin });
    page.play();
    const frame = page.frames[0], view = page.nodes['game-view'];
    page.flushTimers(10_000);
    assert.equal(page.nodes['game-loading'].hidden, false, 'elapsed time does not hand off the loader');
    assert.equal(frame.inert, true);
    frame.emit('load'); page.flushPaint(); page.flushPaint();
    assert.equal(view.dataset.loadState, 'provider');
    assert.equal(view.dataset.readySource, reason);
    assert.equal(frame.inert, false);
    assert.equal(page.nodes['game-loading'].hidden, true);
    assert.equal(page.readiness[0].stopped, true);
    assert.deepEqual(page.gameVisits, [gameId]);
    assert.deepEqual(page.externalOpens, [], 'embedded provider games never open a separate tab');
  }
});

test('desktop provider games start only after confirming Gold Coins', async () => {
  for (const { gameId, bgamingOrigin } of nativeLoaders) {
    for (const currency of ['GC', 'SC']) {
      const page = gamePage({ hash: `#/games/${gameId}`, routerMode: true, currency, bgamingOrigin });
      page.flushTimers(); page.flushPaint();
      assert.equal(page.frames.length, 0);
      assert.equal(page.readiness.length, 0);
      assert.equal(page.nodes['game-preplay'].hidden, false);
      page.play();
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(page.frames.length, currency === 'SC' ? 0 : 1);
      assert.equal(page.verificationOpens(), currency === 'SC' ? 1 : 0);
      assert.deepEqual(page.gameVisits, []);
    }
  }
});

test('3 Oaks shares the responsive chooser and starts on confirmed GC Play', async () => {
  const game = THREE_OAKS_GAMES[0];
  for (const viewportWidth of [390, 1280]) for (const currency of ['GC', 'SC']) {
    const page = gamePage({ hash: `#/games/${game.id}`, routerMode: true, preplay: true, viewportWidth, currency });
    const view = page.nodes['game-view'];
    const mobile = viewportWidth <= 1024;
    assert.equal(view.dataset.compactPreplay, String(mobile), 'desktop keeps the standard centered chooser');
    page.flushTimers(); page.flushPaint();
    view.bounds = { width: 400, height: 650 }; page.resizers[0].callback();
    assert.equal(view.dataset.compactPreplay, 'true', 'a narrow lane uses the shared compact layout');
    view.bounds.width = 1200; page.resizers[0].callback();
    assert.equal(page.frames.length, 0, 'resizing the chooser cannot boot a game');
    assert.equal(view.dataset.compactPreplay, String(mobile), 'widening restores the desktop layout');
    assert.equal(page.nodes['game-loading'].hidden, true);
    assert.equal(page.nodes['game-preplay'].hidden, false);
    assert.equal(page.document.body.dataset.playerActive, 'false');
    assert.deepEqual(page.gameVisits, []);
    page.nodes['game-play-confirm'].emit('click');
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(page.externalOpens, []);
    if (currency === 'SC') {
      assert.equal(page.verificationOpens(), 1);
      assert.equal(page.frames.length, 0);
      page.nodes['game-play-gc'].emit('click');
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(page.frames.length, 0, 'selecting GC keeps the chooser open until confirmation');
      assert.equal(view.dataset.compactPreplay, String(mobile));
      page.nodes['game-play-confirm'].emit('click');
      await new Promise(resolve => setImmediate(resolve));
    }
    assert.equal(page.frames.length, 1);
    assert.equal(view.dataset.compactPreplay, 'false');
    assert.equal(page.document.body.dataset.playerActive, 'false', 'the wallet keeps the balance during launch');
    const frame = page.frames[0];
    assert.equal(new URL(frame.src).origin, 'https://betman-demo.head.3oaks.com');
    frame.emit('load'); page.flushPaint(); page.flushPaint();
    assert.equal(page.nodes['game-preplay'].hidden, true);
    assert.equal(view.dataset.readySource, '3-oaks-loader');
    assert.equal(frame.inert, false);
    assert.equal(page.document.body.dataset.playerActive, 'true');
    page.resizers[0].callback();
    assert.equal(page.frames.length, 1, 'resizing after Play keeps the running session');
    assert.deepEqual(page.gameVisits, [game.id]);
  }
});

test('native provider load callbacks cannot revive replaced or failed frames', () => {
  for (const { gameId, bgamingOrigin } of nativeLoaders) {
    const page = gamePage({ hash: `#game=${gameId}`, routerMode: true, bgamingOrigin });
    page.play();
    const oldFrame = page.frames[0];
    page.navigate('#game=beta');
    page.play();
    oldFrame.emit('load'); page.flushPaint(); page.flushPaint();
    assert.equal(page.nodes['game-view'].dataset.loadState, 'loading');
    assert.equal(page.frames[1].inert, true);
    assert.deepEqual(page.gameVisits, []);

    page.navigate(`#game=${gameId}`);
    page.play();
    const failedFrame = page.frames[2];
    failedFrame.emit('error'); failedFrame.emit('load'); page.flushPaint(); page.flushPaint();
    assert.equal(page.nodes['game-view'].dataset.loadState, 'error');
    assert.equal(failedFrame.inert, true);
    assert.deepEqual(page.gameVisits, []);
  }
});

test('shell destinations unmount the game before rendering and keep their results focus', () => {
  const page = gamePage({ scrollY: 720 });
  page.launch('alpha');
  page.play();
  const frame = page.frames[0];
  let calls = 0;
  page.api.returnToLobby(() => {
    calls++;
    assert.equal(page.window.location.hash, '');
    assert.equal(page.document.body.dataset.view, 'lobby');
    assert.equal(page.nodes['lobby-view'].hidden, false);
    assert.equal(page.nodes['game-view'].hidden, true);
    assert.equal(page.nodes['game-frame-host'].children.length, 0);
    assert.equal(page.nodes['game-frame-host'].getAttribute('aria-busy'), null);
    assert.equal(page.readiness[0].stopped, true);
    assert.equal(page.timers.size, 0);
    page.nodes.results.focus();
    page.window.scrollTo({ left: 0, top: 100 });
  });
  assert.equal(calls, 1, 'the destination runs synchronously');
  assert.equal(frame.isConnected, false);
  page.flushHash();
  page.flushPaint();
  assert.equal(calls, 1);
  assert.equal(page.document.activeElement, page.nodes.results);
  assert.equal(page.window.scrollY, 100);
});

test('returning to the lobby restores scroll and launcher even after the queued hash event', () => {
  const page = gamePage({ scrollY: 620 });
  const launcher = page.launch('alpha');
  page.api.returnToLobby();
  assert.equal(page.document.body.dataset.view, 'lobby');
  page.flushHash();
  page.flushPaint();
  assert.equal(page.window.scrollY, 620);
  assert.equal(page.document.activeElement, launcher);
});

test('a new shell destination cancels a pending native history restoration', () => {
  const page = gamePage({ scrollY: 500 });
  page.launch('alpha');
  page.navigate('');
  page.api.returnToLobby(() => page.nodes.results.focus());
  page.flushHash();
  page.flushPaint();
  assert.equal(page.document.activeElement, page.nodes.results);
  assert.equal(page.window.scrollY, 0);
});

test('Escape respects modal and handled events, then exits without leaving provider resources', () => {
  const page = gamePage();
  page.launch('alpha');
  page.play();
  page.setModal(true);
  assert.equal(page.escape().defaultPrevented, false);
  page.setModal(false);
  page.escape({ defaultPrevented: true });
  assert.equal(page.document.body.dataset.view, 'game');
  assert.equal(page.escape().defaultPrevented, true);
  assert.equal(page.document.body.dataset.view, 'lobby');
  assert.equal(page.readiness[0].stopped, true);
  assert.equal(page.timers.size, 0);
});

test('resize and shell overlays keep the same iframe session and original device selection', () => {
  const page = gamePage();
  page.launch('alpha');
  page.play();
  const frame = page.frames[0];
  const originalUrl = frame.src;
  page.window.innerWidth = 390;
  page.setModal(true);
  page.resizers[0].callback();
  assert.equal(page.frames.length, 1);
  assert.equal(page.nodes['game-frame-host'].children[0], frame);
  assert.equal(frame.src, originalUrl);
  assert.equal(frame.dataset.device, 'desktop');
  assert.equal(page.readiness[0].stopped, false);
});

test('Nunchucks keeps a landscape viewport on portrait iPad without restarting on rotation', () => {
  const page = gamePage({ viewportWidth: 820, navigatorInfo: { platform: 'MacIntel', maxTouchPoints: 5 } });
  page.nodes['game-frame-host'].bounds = { width: 820, height: 1116 };
  page.launch('nunchucksr96f100');
  page.play();
  const frame = page.frames[0], originalUrl = frame.src;
  assert.equal(frame.style.width, '820px');
  assert.equal(frame.style.height, '461.25px');
  assert.equal(frame.style.top, '327.375px');
  assert.equal(page.nodes['game-view'].dataset.presentation, 'landscape-contained');
  assert.equal(frame.allowFullscreen, false, 'the provider cannot expand itself back into portrait');
  assert.equal(frame.allow, "autoplay; fullscreen 'none'");

  page.nodes['game-frame-host'].bounds = { width: 1180, height: 756 };
  page.resizers[0].callback();
  for (const property of ['width', 'height', 'top', 'transform', 'transformOrigin']) {
    assert.equal(frame.style[property], undefined, `reset ${property} in landscape`);
  }
  assert.equal(page.nodes['game-view'].dataset.presentation, 'native');
  page.nodes['game-frame-host'].bounds = { width: 820, height: 1116 };
  page.resizers[0].callback();
  assert.equal(frame.style.height, '461.25px');
  assert.equal(page.frames.length, 1);
  assert.equal(frame.src, originalUrl);
  assert.equal(page.readiness[0].stopped, false);

  page.launch('beta');
  page.play();
  assert.equal(page.frames[1].allowFullscreen, true, 'other games keep fullscreen');
  assert.equal(page.frames[1].style.height, undefined, 'other games keep portrait sizing');
});

test('game-to-game and native history changes clean up replaced frames and ignore stale readiness', () => {
  const page = gamePage({ scrollY: 350 });
  const launcher = page.launch('alpha');
  page.play();
  page.navigate('#game=beta');
  page.play();
  assert.equal(page.frames.length, 2);
  assert.equal(page.readiness[0].stopped, true);
  page.readiness[0].ready('old-provider');
  assert.equal(page.raf.size, 0);
  assert.equal(page.nodes['game-view'].dataset.loadState, 'loading');
  page.navigate('');
  page.flushPaint();
  assert.equal(page.frames.every(frame => !frame.isConnected), true);
  assert.equal(page.readiness[1].stopped, true);
  assert.equal(page.window.scrollY, 350);
  assert.equal(page.document.activeElement, launcher);
});

test('invalid or removed links stay in the lobby and cannot create a frame', () => {
  const page = gamePage({ hash: '#game=removed' });
  assert.equal(page.frames.length, 0);
  assert.equal(page.document.body.dataset.view, 'lobby');
  page.navigate('#game=alpha');
  page.navigate('#game=removed');
  assert.equal(page.nodes['game-frame-host'].children.length, 0);
  assert.equal(page.document.body.dataset.view, 'lobby');
});


test('catalog cards open one integrated details/player and preserve the details origin', () => {
  const page = gamePage({ hash: '#/providers/red-tiger?q=luck&sort=az', routerMode: true });
  assert.equal(page.document.body.dataset.view, 'lobby');
  page.launch('alpha');
  assert.equal(page.router.getRoute().type, 'game-details');
  assert.equal(page.router.getRoute().from, '#/providers/red-tiger?q=luck&sort=az');
  assert.equal(page.frames.length, 0);
  page.router.navigate({ type: 'game', gameId: 'alpha', from: formatRoute(page.router.getRoute()) });
  assert.equal(parseRoute(page.router.getRoute().from).type, 'game-details');
  assert.equal(page.frames.length, 0);
  page.play();
  const frame = page.frames[0];
  let rendered = false;
  page.router.subscribe(route => {
    if (route.type !== 'search') return;
    assert.equal(page.nodes['game-frame-host'].children.length, 0);
    assert.equal(page.readiness[0].stopped, true);
    assert.equal(page.nodes['lobby-view'].hidden, false);
    assert.equal(page.nodes['game-view'].hidden, true);
    rendered = true;
    page.nodes.results.focus();
  });
  page.router.navigate({ type: 'search', query: 'gold' });
  page.flushPaint();
  assert.equal(rendered, true);
  assert.equal(frame.isConnected, false);
  assert.equal(page.document.activeElement, page.nodes.results);
  assert.equal(page.timers.size, 0);
});

test('returning from legacy play to same details keeps the existing iframe', () => {
 const page = gamePage({ hash: '#game=alpha&from=%23%2Fgames%2Falpha', routerMode: true });
 page.play();
 const frame = page.frames[0]; page.escape();
 assert.equal(page.router.getRoute().type, 'game-details');
 assert.equal(page.nodes['game-frame-host'].children[0], frame);
 assert.equal(page.frames.length, 1);
});

test('Escape from a refreshed game returns to the originating category route without resetting home', () => {
  const page = gamePage({ hash: '#game=alpha&from=%23%2Ffruit%3Fprovider%3Dred-tiger', routerMode: true });
  assert.equal(page.frames.length, 0);
  page.play();
  page.escape();
  assert.equal(page.router.getRoute().type, 'category');
  assert.equal(page.router.getRoute().categoryId, 'fruit');
  assert.equal(page.router.getRoute().providerId, 'red-tiger');
  assert.equal(page.nodes['game-frame-host'].children.length, 0);
});

test('Escape from a direct game details link can return to its originating search', () => {
  const page = gamePage({ hash: '#/games/alpha?from=%23%2Fsearch%3Fq%3Dalpha', routerMode: true });
  page.escape();
  assert.equal(page.router.getRoute().type, 'search');
  assert.equal(page.router.getRoute().query, 'alpha');
});

test('a removed game deep link canonicalizes to home without allocating a provider session', () => {
  const page = gamePage({ hash: '#game=removed', routerMode: true });
  assert.equal(page.router.getRoute().type, 'home');
  assert.equal(page.frames.length, 0);
  assert.equal(page.nodes['game-view'].hidden, true);
  assert.equal(page.nodes['lobby-view'].hidden, false);
});


test('SC direct game route blocks frame creation and opens phone preview on details', () => {
  const page = gamePage({ hash: '#game=alpha', routerMode: true, currency: 'SC' });
  assert.equal(page.frames.length, 0);
  page.flushTimers();
  assert.equal(page.verificationOpens(), 1);
  assert.equal(page.router.getRoute().type, 'game-details');
});

test('SC play navigation is blocked; GC still mounts its independent demo', () => {
  const page = gamePage({ routerMode: true, currency: 'SC' });
  page.router.navigate({ type: 'game', gameId: 'alpha' });
  page.flushTimers();
  assert.equal(page.frames.length, 0);
  assert.equal(page.verificationOpens(), 1);
  page.setCurrency('GC');
  page.router.navigate({ type: 'game', gameId: 'alpha' });
  assert.equal(page.frames.length, 0);
  page.play();
  assert.equal(page.frames.length, 1);
  page.setCurrency('SC');
  assert.equal(page.nodes['game-frame-host'].children.length, 0);
  page.flushTimers();
  assert.equal(page.verificationOpens(), 2);
  assert.equal(page.frames.length, 1);
});


test('GC Play starts the provider immediately and waits for readiness before enabling it', () => {
 const page = gamePage({ hash: '#game=alpha', routerMode: true, preplay: true });
 assert.equal(page.frames.length, 0);
 assert.equal(page.nodes['game-preplay'].hidden, false);
 page.play();
 assert.equal(page.frames.length, 1);
 assert.equal(page.frames[0].inert, true);
 assert.equal(page.frames[0].getAttribute('aria-hidden'), 'true');
 assert.equal(page.nodes['game-preplay'].hidden, true);
 page.readiness[0].ready('test'); page.flushPaint(); page.flushPaint();
 assert.equal(page.frames[0].inert, false);
});


test('Gold Coins reveals directly in details without route change or frame replacement', () => {
 const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: true });
 const route = page.router.getRoute();
 page.play();
 const frame = page.frames[0];
 page.readiness[0].ready('test'); page.flushPaint(); page.flushPaint();
 assert.equal(page.router.getRoute(), route);
 assert.equal(page.frames.length, 1);
 assert.equal(page.nodes['game-frame-host'].children[0], frame);
 assert.equal(frame.inert, false);
 assert.equal(page.document.body.dataset.playerActive, 'true');
});

test('the currency chooser stays idle while waiting for Play, even if the page is left open', () => {
  const page = gamePage({ hash: '#/games/alpha', routerMode: true });
  const { nodes } = page;
  page.flushTimers();
  page.flushPaint(); page.flushPaint();
  nodes['game-loading-retry'].emit('click');
  nodes['game-loading-reveal'].emit('click');
  assert.equal(nodes['game-preplay'].hidden, false);
  assert.equal(nodes['game-loading'].hidden, true);
  assert.equal(nodes['game-frame-host'].children.length, 0);
  assert.equal(page.frames.length, 0);
  assert.equal(page.readiness.length, 0);
  assert.equal(page.document.body.dataset.playerActive, 'false');
  assert.deepEqual(page.gameVisits, []);

  page.play();
  page.play();
  assert.equal(page.frames.length, 1);
  assert.equal(page.readiness.length, 1);
  assert.equal(nodes['game-preplay'].hidden, true);
  assert.equal(nodes['game-loading'].hidden, false);
  assert.equal(nodes['game-frame-host'].children[0], page.frames[0]);
});

test('browsing between games before Play only boots the final selection', () => {
  const page = gamePage({ hash: '#/games/alpha', routerMode: true });
  page.navigate('#/games/beta');
  page.flushTimers(); page.flushPaint();
  assert.equal(page.frames.length, 0);
  page.play();
  assert.equal(page.frames.length, 1);
  assert.equal(page.frames[0].title, 'Beta demo');
  assert.equal(page.nodes['game-loading'].hidden, false);
  assert.deepEqual(page.gameVisits, []);
});


test('Recent Games records an opened game once, even without leaving its details route', () => {
 const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: true });
 const route = page.router.getRoute();
 assert.deepEqual(page.gameVisits, []);
 page.play();
 assert.deepEqual(page.gameVisits, [], 'an unrevealed frame does not count');
 const watch = page.readiness[0];
 watch.ready('test'); page.flushPaint(); page.flushPaint();
 assert.deepEqual(page.gameVisits, ['alpha']);
 assert.equal(page.router.getRoute(), route);
 watch.ready('test'); page.flushPaint(); page.flushPaint();
 assert.deepEqual(page.gameVisits, ['alpha'], 'repeated provider callbacks do not duplicate history');
});

test('a legacy game route does not record until its player is revealed', () => {
 const page = gamePage({ hash: '#game=alpha', routerMode: true });
 assert.deepEqual(page.gameVisits, []);
 page.play();
 page.readiness[0].ready('test'); page.flushPaint(); page.flushPaint();
 assert.deepEqual(page.gameVisits, ['alpha']);
});

test('failed provider offers local retry and return to the same details without revealing the failed frame', () => {
  const page = gamePage({ hash: '#/games/alpha', routerMode: true });
  const { nodes } = page;
  const route = page.router.getRoute();
  page.play();
  const oldFrame = page.frames[0];
  oldFrame.emit('error');
  assert.equal(nodes['game-loading-reveal'].hidden, true);
  assert.equal(nodes['game-loading-retry'].hidden, false);
  assert.equal(nodes['game-loading-back'].hidden, false);
  nodes['game-loading-reveal'].emit('click');
  assert.equal(oldFrame.inert, true);
  assert.deepEqual(page.gameVisits, []);

  nodes['game-loading-retry'].emit('click');
  assert.equal(page.frames.length, 2);
  assert.equal(oldFrame.isConnected, false);
  const retried = page.frames[1];
  assert.equal(nodes['game-frame-host'].children[0], retried);
  assert.equal(retried.inert, true);
  page.readiness[0].ready('stale'); page.flushPaint(); page.flushPaint();
  assert.equal(nodes['game-loading'].hidden, false);
  assert.equal(retried.inert, true);

  retried.emit('error');
  nodes['game-loading-back'].emit('click');
  assert.deepEqual(page.router.getRoute(), route);
  assert.equal(nodes['game-frame-host'].children.length, 0);
  assert.equal(nodes['game-preplay'].hidden, false);
  page.readiness[1].ready('stale'); page.flushPaint(); page.flushPaint();
  assert.equal(page.frames.length, 2);
  assert.equal(nodes['game-loading'].hidden, true);
  assert.deepEqual(page.gameVisits, []);
  page.play();
  assert.equal(page.frames.length, 3);
});

test('slow provider and elapsed deadline offer explicit actions without marking it ready', () => {
  const page = gamePage({ hash: '#/games/alpha', routerMode: true });
  page.play();
  const { nodes } = page;
  assert.equal(nodes['game-loading-reveal'].hidden, true);
  assert.equal(nodes['game-loading-retry'].hidden, true);
  page.flushTimers(10_000);
  assert.equal(nodes['game-loading-reveal'].hidden, false);
  assert.equal(nodes['game-loading-retry'].hidden, false);
  assert.equal(nodes['game-loading-back'].hidden, false);
  assert.match(nodes['game-load-status'].textContent, /longer|still|wait|taking/i);
  const slowStatus = nodes['game-load-status'].textContent;
  page.flushTimers();
  assert.notEqual(nodes['game-load-status'].textContent, slowStatus);
  assert.equal(nodes['game-loading'].hidden, false);
  assert.equal(page.frames[0].inert, true);
  assert.deepEqual(page.gameVisits, []);
  page.readiness[0].ready('late-provider'); page.flushPaint(); page.flushPaint();
  assert.equal(nodes['game-loading'].hidden, true);
  assert.equal(page.frames[0].inert, false);
  assert.deepEqual(page.gameVisits, ['alpha']);
});

test('slow provider window can be opened explicitly to reach a provider prompt', () => {
  const page = gamePage({ hash: '#/games/beta', routerMode: true });
  page.play();
  page.flushTimers(10_000);
  page.nodes['game-loading-reveal'].emit('click');
  assert.equal(page.frames[0].inert, false);
  assert.equal(page.nodes['game-loading'].hidden, true);
  assert.equal(page.nodes['game-view'].dataset.readySource, 'manual');
});

test('mobile GC chooser stays outside immersive mode until Play', () => {
 const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: true, viewportWidth: 390 });
 const route = page.router.getRoute(), view = page.nodes['game-view'];
 assert.equal(page.frames.length, 0);
 assert.equal(view.dataset.compactPreplay, 'true');
 assert.equal(page.document.body.dataset.playerMobile, 'false');
 assert.equal(page.nodes['game-preplay'].hidden, false);
 page.window.scrollY = 144;
 page.nodes['game-play-confirm'].emit('click');
 const play = page.frames[0];
 assert.equal(page.frames.length, 1);
 assert.equal(view.dataset.compactPreplay, 'false');
 assert.equal(page.window.scrollY, 0);
 assert.equal(page.nodes['game-frame-host'].children[0], play);
 assert.equal(page.document.body.dataset.playerMobile, 'true');
 assert.equal(page.nodes['game-preplay'].hidden, true);
 assert.equal(page.nodes['game-loading'].hidden, false);
 assert.equal(play.inert, true);
 page.readiness[0].ready('test'); page.flushPaint(); page.flushPaint();
 assert.equal(play.inert, false);
 assert.deepEqual(page.gameVisits, ['alpha']);
 assert.equal(page.router.getRoute(), route);
});

test('narrow content uses the compact chooser without disturbing a running desktop game', () => {
 const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: true });
 const view = page.nodes['game-view'], host = page.nodes['game-frame-host'];
 assert.equal(view.dataset.compactPreplay, 'false');
 view.bounds = { width: 550, height: 500 }; page.resizers[0].callback();
 assert.equal(view.dataset.compactPreplay, 'true');
 assert.equal(host.children.length, 0);
 assert.equal(page.readiness.length, 0);
 view.bounds.width = 600; page.resizers[0].callback();
 assert.equal(view.dataset.compactPreplay, 'false');
 assert.equal(page.frames.length, 0);
 page.nodes['game-play-confirm'].emit('click');
 const mounted = page.frames[0];
 view.bounds.width = 550; page.resizers[0].callback();
 assert.equal(view.dataset.compactPreplay, 'false');
 assert.equal(host.children[0], mounted);
});

test('a narrow window with a mouse keeps desktop player controls during play', () => {
  const page = gamePage({ hash: '#/games/alpha', routerMode: true, viewportWidth: 621, coarsePointer: false });
  assert.equal(page.nodes['game-view'].dataset.mobile, 'false');
  page.play();
  assert.equal(page.document.body.dataset.playerMobile, 'false');
  assert.equal(page.nodes['game-theater'].hidden, false);
  assert.equal(page.frames.length, 1);
});

test('desktop currency changes require a new confirmation to start a GC session', async () => {
 const viewportWidth = 1440;
 const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: true, viewportWidth });
 const route = page.router.getRoute();
 page.nodes['game-play-sc'].emit('click'); await new Promise(resolve => setImmediate(resolve));
 const view = page.nodes['game-view'];
 assert.equal(page.frames.length, 0);
 assert.equal(page.nodes['game-frame-host'].children.length, 0);
 assert.equal(page.verificationOpens(), 0);
 assert.equal(page.nodes['game-preplay'].hidden, false);
 assert.equal(page.nodes['game-play-confirm'].textContent, 'Play with Super Coins');
 assert.equal(view.dataset.mode, 'SC');
 page.nodes['game-play-confirm'].emit('click'); await new Promise(resolve => setImmediate(resolve));
 assert.equal(page.verificationOpens(), 1);
 assert.equal(page.nodes['game-preplay'].hidden, false);
 assert.equal(page.document.body.dataset.playerActive, 'false');
 assert.equal(page.frames.length, 0);
 assert.deepEqual(page.gameVisits, []);
 page.nodes['game-play-gc'].emit('click'); await new Promise(resolve => setImmediate(resolve));
 assert.equal(page.frames.length, 0);
 assert.equal(view.dataset.mode, 'GC');
 assert.equal(page.nodes['game-preplay'].hidden, false);
 page.play();
 assert.equal(page.frames.length, 1);
 assert.equal(view.dataset.sessionKind, 'public-demo');
 assert.equal(page.frames[0].inert, true);
 assert.equal(page.router.getRoute(), route);
 page.setCurrency('SC');
 assert.equal(page.nodes['game-frame-host'].children.length, 0);
 page.setCurrency('GC');
 assert.equal(page.frames.length, 1, 'returning to GC waits for Play');
 page.play();
 assert.equal(page.frames.length, 2);
});

test('preplay explanation follows the selected currency without changing play behavior', async () => {
 const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: true, viewportWidth: 390 });
 const { nodes } = page;
 assert.equal(nodes['game-coin-question'].textContent, 'What are Gold Coins?');
 assert.match(nodes['game-coin-answer'].textContent, /no cash value/);
 nodes['game-coin-info-trigger'].emit('click');
 assert.equal(nodes['game-coin-answer'].hidden, false);
 nodes['game-play-sc'].emit('click'); await new Promise(resolve => setImmediate(resolve));
 assert.equal(nodes['game-coin-question'].textContent, 'What are Super Coins?');
 assert.match(nodes['game-coin-answer'].textContent, /play is unavailable/);
 assert.equal(nodes['game-coin-answer'].hidden, true);
 nodes['game-coin-info-trigger'].emit('pointerenter', { pointerType: 'mouse' });
 assert.equal(nodes['game-coin-answer'].hidden, false);
 nodes['game-play-confirm'].emit('click'); await new Promise(resolve => setImmediate(resolve));
 assert.equal(nodes['game-coin-answer'].hidden, true);
 assert.equal(page.verificationOpens(), 1);
 assert.equal(page.nodes['game-frame-host'].children.length, 0);
});

test('coin tooltip supports hover, keyboard dismissal and the first touch tap', () => {
 const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: true });
 const trigger = page.nodes['game-coin-info-trigger'], answer = page.nodes['game-coin-answer'];
 assert.equal(answer.hidden, true);
 trigger.emit('pointerenter', { pointerType: 'touch' });
 assert.equal(answer.hidden, true);
 trigger.emit('focus');
 assert.equal(answer.hidden, true, 'touch focus alone must not reveal the tooltip');
 trigger.emit('click');
 assert.equal(answer.hidden, false, 'focus preceding a touch click must not immediately close it');
 trigger.emit('click');
 assert.equal(answer.hidden, true);
 trigger.focusVisible = true;
 trigger.emit('focus');
 assert.equal(answer.hidden, false, 'keyboard focus still reveals the help without a click');
 trigger.emit('blur', { relatedTarget: null });
 trigger.focusVisible = false;
 assert.equal(answer.hidden, true);
 trigger.emit('pointerenter', { pointerType: 'mouse' });
 assert.equal(answer.hidden, false);
 assert.equal(page.escape().defaultPrevented, true);
 assert.equal(answer.hidden, true);
 assert.equal(page.nodes['game-view'].hidden, false, 'Escape dismisses help before leaving the game');
});

test('mobile Super Coins opens verification with only the chooser visible', async () => {
 const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: true, viewportWidth: 390 });
 page.nodes['game-play-sc'].emit('click'); await new Promise(resolve => setImmediate(resolve));
 page.nodes['game-play-confirm'].emit('click'); await new Promise(resolve => setImmediate(resolve));
 assert.equal(page.nodes['game-frame-host'].children.length, 0);
 assert.equal(page.verificationOpens(), 1);
 assert.equal(page.nodes['game-preplay'].hidden, false);
 assert.equal(page.document.body.dataset.playerMobile, 'false');
});

test('direct Super Coins details display without contacting the provider or opening verification', () => {
 const page = gamePage({ hash: '#/games/alpha', routerMode: true, preplay: true, currency: 'SC' });
 assert.equal(page.frames.length, 0);
 assert.equal(page.readiness.length, 0);
 assert.equal(page.nodes['game-preplay'].hidden, false);
 assert.equal(page.verificationOpens(), 0);
});

for (const hash of ['#/games/alpha', '#game=alpha']) {
  test(`guest cannot mount a provider through ${hash}, even without the route guard`, () => {
    const page = gamePage({ hash, routerMode: true, signedIn: false, preplay: true });
    assert.equal(page.frames.length, 0);
    assert.equal(page.nodes['game-view'].hidden, false);
    assert.equal(page.nodes['game-view'].dataset.access, 'guest');
    assert.equal(page.nodes['game-preplay'].hidden, false);
    assert.equal(page.nodes['game-preplay-guest'].hidden, false);
    assert.equal(page.nodes['game-preplay-member'].hidden, true);
    page.play();
    page.setCurrency('SC');
    page.setCurrency('GC');
    assert.equal(page.frames.length, 0);
  });
}

test('signing in on public game details restores the normal coin chooser and signing out removes the provider', () => {
  const page = gamePage({ hash: '#/scratchcards', routerMode: true, signedIn: false, preplay: true });
  page.launch('alpha');
  page.nodes['lobby-view'].hidden = true; // The catalog has left its route.
  const details = page.router.getRoute();
  assert.equal(details.type, 'game-details');
  assert.equal(details.gameId, 'alpha');
  assert.equal(details.from, '#/scratchcards');
  assert.equal(page.frames.length, 0);
  assert.deepEqual(page.gameVisits, []);

  page.login();
  assert.deepEqual(page.router.getRoute(), details);
  assert.equal(page.nodes['game-view'].hidden, false);
  assert.equal(page.nodes['game-preplay'].hidden, false);
  assert.equal(page.nodes['game-preplay-guest'].hidden, true);
  assert.equal(page.nodes['game-preplay-member'].hidden, false);
  assert.equal(page.frames.length, 0, 'sign-in returns to the chooser');
  assert.equal(page.readiness.length, 0);
  assert.deepEqual(page.gameVisits, [], 'preparing the chooser does not count as playing');
  page.play();
  assert.equal(page.frames.length, 1);
  assert.equal(page.frames[0].inert, true);

  page.logout();
  assert.deepEqual(page.router.getRoute(), details);
  assert.equal(page.nodes['game-frame-host'].children.length, 0);
  assert.equal(page.nodes['game-view'].hidden, false);
  assert.equal(page.nodes['game-view'].dataset.access, 'guest');
  assert.equal(page.nodes['game-preplay'].hidden, false);
  page.readiness[0].ready('expired'); page.flushPaint(); page.flushPaint();
  assert.equal(page.document.body.dataset.playerActive, 'false');
  assert.equal(page.nodes['lobby-view'].hidden, true, 'the lobby cannot cover the public details after logout');
  page.setCurrency('SC'); page.setCurrency('GC');
  assert.equal(page.frames.length, 1);
  assert.deepEqual(page.gameVisits, []);
});
