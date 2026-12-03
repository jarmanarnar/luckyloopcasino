import assert from 'node:assert/strict';
import test from 'node:test';
import { formatRoute, initRouter, parseRoute } from '../public/routes.js';
import { getCatalogPage } from '../public/catalog-page-model.js';
import { CATEGORIES, GAME_FAMILIES } from '../public/collections.js';

test('retired discovery links open Games while preserving usable search filters', () => {
  for (const id of ['popular', 'new-releases']) {
    const route = { type: 'search', query: 'gold', providerId: 'netent', gameTypeId: 'slots', sort: 'newest' };
    for (const hash of [`#/${id}?q=gold&provider=netent&type=slots&sort=newest`,
      `#/search?q=gold&provider=netent&type=slots&category=${id}&sort=newest`]) {
      assert.deepEqual(parseRoute(hash), route);
      assert.equal(formatRoute(parseRoute(hash)), '#/search?q=gold&provider=netent&type=slots&sort=newest');
    }
    const page = getCatalogPage(parseRoute(`#/${id}?sort=featured`));
    assert.equal(page.title, 'Games');
    assert.equal(page.categoryId, '');
    assert.equal(page.sort, 'az');
  }
});

function browser(hash = '', state = null, storage = new Map()) {
  const listeners = new Map(), frames = new Map();
  let frameId = 0, index = 0;
  const entries = [{ url: new URL(`https://example.com/luckyloopcasino/${hash}`), state }];
  const emit = name => { for (const fn of listeners.get(name) || []) fn(); };
  const scope = {
    scrollX: 0, scrollY: 0,
    sessionStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    location: { get href() { return entries[index].url.href; }, get hash() { return entries[index].url.hash; } },
    history: {
      get state() { return entries[index].state; },
      replaceState(state, _title, url) { entries[index] = { state, url: new URL(url, entries[index].url) }; },
      pushState(state, _title, url) {
        const target = new URL(url, entries[index].url);
        entries.splice(index + 1); entries.push({ state, url: target }); index++;
      },
      back() { move(-1); },
    },
    addEventListener(name, fn) { if (!listeners.has(name)) listeners.set(name, []); listeners.get(name).push(fn); },
    requestAnimationFrame(fn) { frames.set(++frameId, fn); return frameId; },
    cancelAnimationFrame(id) { frames.delete(id); },
    scrollTo({ left, top }) { scope.scrollX = left; scope.scrollY = top; emit('scroll'); },
  };
  function move(direction) {
    const target = index + direction;
    if (target < 0 || target >= entries.length) return;
    index = target; emit('popstate'); emit('hashchange');
  }
  return { scope, move, entries, emit,
    flush() { const pending = [...frames.values()]; frames.clear(); pending.forEach(fn => fn()); },
    scroll(y) { scope.scrollY = y; emit('scroll'); },
    manualHash(hash) {
      const url = new URL(hash, scope.location.href);
      entries.splice(index + 1); entries.push({ url, state: null }); index++;
      emit('hashchange');
    },
  };
}

test('session readiness follows the current destination when a previous page is still rendering', async () => {
  const page = browser('#/');
  const router = initRouter({ window: page.scope });
  const first = Promise.withResolvers(), second = Promise.withResolvers();
  router.subscribe(route => route.type === 'favorites' ? first.promise : second.promise);
  router.navigate({ type: 'favorites' });
  const firstRender = router.whenRendered();
  router.navigate({ type: 'recent-games' });
  const secondRender = router.whenRendered();
  let ready = false;
  secondRender.then(() => { ready = true; });
  first.resolve();
  await firstRender;
  assert.equal(ready, false);
  second.resolve();
  await secondRender;
  assert.equal(ready, true);
});

test('reload restores the last page position after rendering without changing the route', () => {
  const first = browser('#/fruit');
  initRouter({ window: first.scope });
  first.scroll(420);
  first.emit('pagehide');
  const refreshed = browser(first.scope.location.hash, first.scope.history.state);
  const router = initRouter({ window: refreshed.scope });
  assert.equal(refreshed.scope.scrollY, 0, 'restoration waits until the page has rendered');
  router.restoreInitialScroll();
  assert.equal(refreshed.scope.scrollY, 420);
  assert.deepEqual(router.getRoute(), { type: 'category', categoryId: 'fruit' });
  assert.equal(refreshed.entries.length, 1, 'reload must not add a navigation');
  router.navigate({ type: 'home' }); refreshed.flush();
  assert.equal(refreshed.scope.scrollY, 0, 'normal page navigation still starts at the top');
});

test('initial game routes do not restore shell scrolling over the game viewport', () => {
  const page = browser('#game=SanQuentin', { loopRoute: { id: 1, index: 0, scroll: { x: 0, y: 420 } } });
  initRouter({ window: page.scope }).restoreInitialScroll();
  assert.equal(page.scope.scrollY, 0);
});

test('expanded catalog limits survive Back and reload before scroll restoration, but are scoped to the history entry', () => {
  const page = browser('#/search');
  const router = initRouter({ window: page.scope });
  assert.equal(router.getCatalogLimit(), undefined);
  router.saveCatalogLimit(105);
  page.scroll(1370);
  router.navigate({ type: 'game-details', gameId: 'alpha', from: '#/search' }); page.flush();
  assert.equal(router.getCatalogLimit(), undefined);
  let limitDuringRender;
  router.subscribe(() => { limitDuringRender = router.getCatalogLimit(); });
  router.back();
  assert.equal(limitDuringRender, 105);
  page.flush();
  assert.equal(page.scope.scrollY, 1370);

  const restored = browser(page.scope.location.hash, page.scope.history.state);
  const reloaded = initRouter({ window: restored.scope });
  assert.equal(reloaded.getCatalogLimit(), 105);
  reloaded.restoreInitialScroll();
  assert.equal(restored.scope.scrollY, 1370);
  reloaded.navigate({ type: 'search', query: 'gold' }, { replace: true });
  assert.equal(reloaded.getCatalogLimit(), undefined);

  router.navigate({ type: 'home' });
  router.navigate({ type: 'search', query: '' });
  assert.equal(router.getCatalogLimit(), undefined, 'a new visit to the same URL starts at the first batch');
});

test('reload uses the last active scroll even when history was snapshotted before pagehide', () => {
  const storage = new Map();
  const first = browser('#/fruit', null, storage);
  initRouter({ window: first.scope });
  first.scroll(420);
  const refreshed = browser(first.scope.location.hash, first.scope.history.state, storage);
  initRouter({ window: refreshed.scope }).restoreInitialScroll();
  assert.equal(refreshed.scope.scrollY, 420);
  const otherEntry = browser('#/fruit', { loopRoute: { id: 9, index: 1, scroll: { x: 0, y: 0 } } }, storage);
  initRouter({ window: otherEntry.scope }).restoreInitialScroll();
  assert.equal(otherEntry.scope.scrollY, 0, 'tab cache must not leak to a different history entry at the same URL');
});

test('blocked session storage falls back to history without breaking scroll or navigation', () => {
  const storage = { get() { throw new Error('Blocked'); }, set() { throw new Error('Blocked'); } };
  const page = browser('#/fruit', { loopRoute: { id: 1, index: 0, scroll: { x: 0, y: 120 } } }, storage);
  const router = initRouter({ window: page.scope });
  router.restoreInitialScroll();
  assert.equal(page.scope.scrollY, 120);
  router.navigate({ type: 'home' }); page.flush();
  assert.equal(page.scope.scrollY, 0);
});

test('category, provider and search links retain their page and filters after refresh', () => {
  const routes = [
    { type: 'home' },
    { type: 'search', query: '' },
    { type: 'recent-games', query: 'Dragon', sort: 'recent' },
    { type: 'favorites' },
    { type: 'favorites', query: 'Dragon & luck', providerId: 'netent', sort: 'saved' },
    { type: 'favorites', query: 'Dragon', providerId: 'netent', gameTypeId: 'slots', categoryId: 'asian', sort: 'relevance' },
    { type: 'recent-games', gameTypeId: 'table', providerId: 'netent', sort: 'recent' },
    { type: 'store' },
    { type: 'category', categoryId: 'fruit', providerId: 'netent', query: 'Dragon & luck', sort: 'az' },
    { type: 'category', categoryId: 'megaways' },
    { type: 'providers', query: 'Tiger' },
    { type: 'provider', providerId: 'red-tiger', gameTypeId: 'slots', query: 'gold', sort: 'za' },
    { type: 'search', query: 'מזל & +', providerId: 'netent', gameTypeId: 'slots', sort: 'featured' },
    { type: 'game', gameId: 'SanQuentin', from: '#/fruit?provider=netent' },
  ];
  for (const route of routes) {
    const link = formatRoute(route);
    assert.deepEqual(parseRoute(link), route);
    assert.deepEqual(initRouter({ window: browser(link).scope }).getRoute(), route);
  }
  assert.deepEqual(parseRoute('#game=niptuck000000000'), { type: 'game', gameId: 'niptuck000000000' });
  for (const hash of ['#', '#/', '#/unrecognised', '#/providers/%E0%A4%A', '#/providers/../../x']) {
    assert.deepEqual(parseRoute(hash), { type: 'home' });
  }
});

test('new browse groups and existing exact-format links remain refresh-safe destinations', () => {
  for (const categoryId of ['scratch-tap', 'arcade',
    'megaways', 'adventure', 'spooky', 'jackpot', 'table',
    'instant-win', 'crash', 'blackjack', 'roulette', 'baccarat', 'poker', 'video-poker', 'picks']) {
    const route = { type: 'category', [GAME_FAMILIES.some(type => type.id === categoryId) ? 'gameTypeId' : 'categoryId']: categoryId };
    const hash = `#/${categoryId}`;
    assert.equal(formatRoute(route), hash);
    assert.deepEqual(parseRoute(hash), route);
    const refreshed = initRouter({ window: browser(hash).scope }).getRoute();
    assert.deepEqual(refreshed, route);
    const page = getCatalogPage(refreshed);
    assert.equal(page.type, 'category', categoryId);
    assert.ok(page.games.length > 0, categoryId);
  }
  const filtered = { type: 'search', providerId: 'hacksaw-gaming', query: 'Moneyplane' };
  assert.deepEqual(parseRoute(formatRoute(filtered)), filtered);
  assert.deepEqual(getCatalogPage(parseRoute(formatRoute(filtered))).games, [], 'hidden provider links do not broaden to unrelated games');
});

test('removed All Games addresses resolve to Search and preserve their filters on refresh', () => {
  assert.deepEqual(parseRoute('#/'), { type: 'home' });
  assert.equal(formatRoute({ type: 'home' }), '#/');
  assert.equal(formatRoute({ type: 'category', categoryId: 'all' }), '#/search');
  assert.equal(formatRoute({ type: 'search', query: '', categoryId: 'all' }), '#/search');
  const search = { type: 'search', query: 'coin', providerId: 'netent', sort: 'za' };
  for (const alias of ['all-games', 'all']) {
    assert.deepEqual(parseRoute(`#/${alias}`), { type: 'search', query: '' });
    const hash = `#/${alias}?provider=netent&q=coin&sort=za`;
    assert.deepEqual(parseRoute(hash), search);
    const page = browser(hash);
    assert.deepEqual(initRouter({ window: page.scope }).getRoute(), search);
    assert.equal(page.scope.location.hash, formatRoute(search));
    assert.equal(page.entries.length, 1, 'legacy links are replaced without adding a history entry');
  }
});

test('legacy All Games hash navigation canonicalizes in place and details return to Search', () => {
  const page = browser('#/fruit');
  const router = initRouter({ window: page.scope });
  const seen = [];
  router.subscribe(route => seen.push(route));
  page.manualHash('#/all-games?q=gold&provider=netent'); page.flush();
  const search = { type: 'search', query: 'gold', providerId: 'netent' };
  assert.deepEqual(router.getRoute(), search);
  assert.equal(page.scope.location.hash, '#/search?q=gold&provider=netent');
  assert.equal(page.entries.length, 2);
  page.emit('popstate'); page.emit('hashchange');
  assert.equal(seen.length, 1, 'normalization does not duplicate the native route events');
  page.move(-1); page.flush();
  assert.deepEqual(router.getRoute(), { type: 'category', categoryId: 'fruit' });
  const details = parseRoute(`#/games/niptuck000000000?${new URLSearchParams({ from: '#/all-games?q=nip' })}`);
  assert.equal(details.from, '#/search?q=nip');
});

test('game details have their own refresh-safe address and retain a valid shell origin', () => {
  const origins = ['#/', '#/search?q=gold&provider=netent&type=slots&category=fruit&sort=relevance', '#/fruit?provider=netent', '#/providers/netent?q=gold&sort=az',
    '#/search?q=nip+%26+tuck&type=slots', '#/favorites?q=gold&provider=netent&sort=az', '#/recent-games', '#/store', '#/history'];
  for (const from of origins) {
    const details = { type: 'game-details', gameId: 'niptuck000000000', from };
    const hash = formatRoute(details);
    assert.equal(hash, `#/games/niptuck000000000?${new URLSearchParams({ from })}`);
    assert.deepEqual(parseRoute(hash), details);
    assert.deepEqual(initRouter({ window: browser(hash).scope }).getRoute(), details);
  }
  assert.equal(formatRoute({ type: 'game-details', gameId: 'SanQuentin' }), '#/games/SanQuentin');
  assert.deepEqual(parseRoute('#/games/%53anQuentin'), { type: 'game-details', gameId: 'SanQuentin' });
  assert.deepEqual(parseRoute('#/games/SanQuentin?q=ignored&provider=netent'), { type: 'game-details', gameId: 'SanQuentin' });
});

test('game details reject invalid IDs and discard recursive or unknown origins', () => {
  for (const hash of ['#/games', '#/games/', '#/games/../../x', '#/games/%E0%A4%A',
    '#/games/%ZZ', '#/games/a%2Fb', '#/games/a%3Fb', '#/games/%20', '#/games/_invalid']) {
    assert.deepEqual(parseRoute(hash), { type: 'home' }, hash);
  }
  for (const gameId of ['', null, '../x', 'a/b', 'bad id', '?game=valid']) {
    assert.equal(formatRoute({ type: 'game-details', gameId }), '#/');
  }
  const details = { type: 'game-details', gameId: 'SanQuentin' };
  for (const from of ['#game=niptuck000000000', '#/games/niptuck000000000',
    '#/%67ames/niptuck000000000?from=%23%2Ffruit', '#/not-a-page',
    '#/not-a-page?q=gold', '#/games/SanQuentin?from=%23%2F%3Fq%3Dgold',
    '#/providers/%E0%A4%A', 'https://example.com/#/fruit', '/fruit', '#/fruit/extra']) {
    assert.equal(formatRoute({ ...details, from }), '#/games/SanQuentin', from);
    assert.deepEqual(parseRoute(`#/games/SanQuentin?${new URLSearchParams({ from })}`), details, from);
  }
});

test('active game URLs remain compatible and may return to their pre-game details page', () => {
  const details = { type: 'game-details', gameId: 'niptuck000000000', from: '#/search?q=nip' };
  const game = { type: 'game', gameId: details.gameId, from: formatRoute(details) };
  assert.deepEqual(parseRoute(formatRoute(game)), game);
  assert.deepEqual(parseRoute(parseRoute(formatRoute(game)).from), details);
  assert.deepEqual(parseRoute('#game=SanQuentin&from=%23%2Ffruit'),
    { type: 'game', gameId: 'SanQuentin', from: '#/fruit' });
  assert.equal(formatRoute({ type: 'game', gameId: 'SanQuentin' }), '#game=SanQuentin');
  const page = browser(formatRoute(game));
  const router = initRouter({ window: page.scope });
  router.back(parseRoute(router.getRoute().from)); page.flush();
  assert.deepEqual(router.getRoute(), details);
});

test('provider Back restores the source entry and falls back to the lobby on direct entry', () => {
  const details = { type: 'game-details', gameId: 'nunchucksr96f100', from: '#/fruit' };
  const provider = { type: 'provider', providerId: 'netent' };
  const home = { type: 'home' };
  for (const source of [details, { type: 'providers' }]) {
    const page = browser(formatRoute(source));
    const router = initRouter({ window: page.scope });
    router.navigate(provider);
    router.navigate({ ...provider, query: 'gold' }, { replace: true });
    router.back(home); page.flush();
    assert.deepEqual(router.getRoute(), source);
  }
  const direct = initRouter({ window: browser(formatRoute(provider)).scope });
  direct.back(home);
  assert.deepEqual(direct.getRoute(), home);
});

test('Store has an independent refresh-safe address and returns through browser history', () => {
  const page = browser('#/providers/netent');
  const router = initRouter({ window: page.scope });
  const calls = [];
  router.subscribe(route => calls.push(`render:${route.type}`));
  router.subscribe(route => calls.push(`cleanup:${route.type}`), { priority: -100 });
  router.navigate({ type: 'store' }); page.flush();
  assert.equal(page.scope.location.hash, '#/store');
  assert.deepEqual(router.getRoute(), { type: 'store' });
  assert.deepEqual(calls, ['cleanup:store', 'render:store']);
  assert.deepEqual(initRouter({ window: browser('#/store').scope }).getRoute(), { type: 'store' });
  assert.deepEqual(parseRoute('#/store?q=gold&provider=netent'), { type: 'store' }, 'catalog filters do not leak into Store');
  router.back(); page.flush();
  assert.deepEqual(router.getRoute(), { type: 'provider', providerId: 'netent' });
  const fresh = initRouter({ window: browser('#/store').scope });
  fresh.back();
  assert.deepEqual(fresh.getRoute(), { type: 'home' });
});

test('routed navigation synchronously cleans the game before a destination renders and deduplicates native events', () => {
  const page = browser('#/fruit');
  const router = initRouter({ window: page.scope });
  const calls = [];
  router.subscribe(route => calls.push(`render:${route.type}`));
  router.subscribe(route => calls.push(`cleanup:${route.type}`), { priority: -100 });
  router.navigate({ type: 'game', gameId: 'niptuck000000000', from: '#/fruit' });
  assert.deepEqual(calls, ['cleanup:game', 'render:game']);
  router.navigate({ type: 'providers' });
  assert.deepEqual(calls.slice(-2), ['cleanup:providers', 'render:providers']);
  assert.equal(page.scope.location.hash, '#/providers');
  router.navigate({ type: 'providers' });
  assert.equal(calls.length, 4, 'choosing the same destination does not reset the page');
  page.move(-1);
  assert.deepEqual(calls.slice(-2), ['cleanup:game', 'render:game']);
  assert.equal(calls.length, 6, 'popstate plus hashchange emits only once');
});

test('Back and Forward restore independent page scroll while search typing replaces only its own history entry', () => {
  const page = browser('#/');
  const router = initRouter({ window: page.scope });
  page.scroll(680);
  router.navigate({ type: 'category', gameTypeId: 'slots' }); page.flush();
  assert.equal(page.scope.scrollY, 0);
  page.scroll(420);
  router.navigate({ type: 'search', query: '' }); page.flush();
  router.navigate({ type: 'search', query: 'gold' }, { replace: true, preserveScroll: true }); page.flush();
  router.navigate({ type: 'search', query: 'gold coins' }, { replace: true, preserveScroll: true }); page.flush();
  assert.equal(page.entries.length, 3, 'keystrokes must not fill browser history');
  router.back(); page.flush();
  assert.deepEqual(router.getRoute(), { type: 'category', gameTypeId: 'slots' });
  assert.equal(page.scope.scrollY, 420);
  router.back(); page.flush();
  assert.deepEqual(router.getRoute(), { type: 'home' });
  assert.equal(page.scope.scrollY, 680);
  page.move(1); page.flush();
  assert.equal(page.scope.scrollY, 420);
  page.move(1); page.flush();
  assert.equal(router.getRoute().query, 'gold coins');
});

test('manual hash links are routable and direct game links have an explicit Back fallback', () => {
  const page = browser('#game=niptuck000000000&from=%23%2Fslots');
  const router = initRouter({ window: page.scope });
  router.back(parseRoute(router.getRoute().from)); page.flush();
  assert.deepEqual(router.getRoute(), { type: 'category', gameTypeId: 'slots' });
  page.manualHash('#/providers/red-tiger'); page.flush();
  assert.deepEqual(router.getRoute(), { type: 'provider', providerId: 'red-tiger' });
  const seen = [];
  const unsubscribe = router.subscribe(route => seen.push(route.type));
  router.navigate({ type: 'home' });
  unsubscribe();
  router.navigate({ type: 'providers' });
  assert.deepEqual(seen, ['home']);
});

test('distinct history entries with identical search URLs still restore their own scroll', () => {
  const page = browser('#/search?q=gold');
  const router = initRouter({ window: page.scope });
  page.scroll(320);
  router.navigate({ type: 'search', query: 'silver' }); page.flush();
  router.navigate({ type: 'search', query: 'gold' }, { replace: true }); page.flush();
  page.scroll(100);
  const seen = [];
  router.subscribe(route => seen.push(route.query));
  router.back(); page.flush();
  assert.equal(page.scope.scrollY, 320);
  assert.deepEqual(seen, ['gold'], 'deduplicate event pairs, not separate history entries');
});


test('former studio categories redirect to provider pages without adding history entries', () => {
  for (const providerId of ['nolimit-city', 'hacksaw-gaming']) {
    const expected = { type: 'provider', providerId, query: 'gold', sort: 'az' };
    const oldHash = `#/${providerId}?q=gold&sort=az`;
    assert.deepEqual(parseRoute(oldHash), expected);
    assert.equal(formatRoute({ type: 'category', categoryId: providerId }), `#/providers/${providerId}`);
    const page = browser(oldHash);
    assert.deepEqual(initRouter({ window: page.scope }).getRoute(), expected);
    assert.equal(page.scope.location.hash, formatRoute(expected));
    assert.equal(page.entries.length, 1);
    const model = getCatalogPage(expected);
    assert.equal(model.activeMenu, 'providers');
  }
});

test('old studio search filters migrate to provider filters and retain an explicit provider', () => {
  const expected = { type: 'search', query: 'Moneyplane', providerId: 'hacksaw-gaming', sort: 'az' };
  const oldHash = '#/search?category=hacksaw-gaming&q=Moneyplane&sort=az';
  assert.deepEqual(parseRoute(oldHash), expected);
  assert.equal(formatRoute({ ...expected, categoryId: 'hacksaw-gaming' }), formatRoute(expected));
  const page = browser(oldHash);
  initRouter({ window: page.scope });
  assert.equal(page.scope.location.hash, formatRoute(expected));
  assert.deepEqual(getCatalogPage(parseRoute(oldHash)).games, [], 'legacy links keep hidden games excluded');
  assert.deepEqual(parseRoute('#/search?category=hacksaw-gaming&provider=netent'), { type: 'search', query: '', providerId: 'netent' });
  assert.equal(formatRoute({ type: 'search', categoryId: 'hacksaw-gaming', providerId: 'netent' }), '#/search?provider=netent');
});

test('registered game types and flexible categories each have refresh-safe destination paths', () => {
  for (const family of GAME_FAMILIES) {
    const route = { type: 'category', gameTypeId: family.id };
    assert.equal(formatRoute(route), `#/${family.id}`);
    assert.deepEqual(parseRoute(formatRoute(route)), route);
  }
  for (const category of CATEGORIES) {
    const route = { type: 'category', categoryId: category.id };
    assert.equal(formatRoute(route), `#/${category.id}`);
    assert.deepEqual(parseRoute(formatRoute(route)), route);
    assert.deepEqual(initRouter({ window: browser(formatRoute(route)).scope }).getRoute(), route);
    assert.equal(route.gameTypeId, undefined, 'a category does not implicitly become a game type');
  }
});

test('game type and category combine independently in catalog, provider and personal routes', () => {
  for (const type of ['category', 'search', 'provider', 'favorites', 'recent-games']) {
    for (const categoryId of CATEGORIES.map(category => category.id)) {
      const route = { type, gameTypeId: 'slots', categoryId, query: 'Gold & luck', providerId: 'netent', sort: 'newest' };
      const hash = formatRoute(route);
      assert.ok(hash.includes('type=slots'));
      assert.equal(hash.includes('theme='), false);
      assert.deepEqual(parseRoute(hash), route);
      assert.deepEqual(initRouter({ window: browser(hash).scope }).getRoute(), route);
    }
  }
  assert.deepEqual(parseRoute('#/slots?category=fruit'), { type: 'category', gameTypeId: 'slots', categoryId: 'fruit' });
  assert.equal(formatRoute({ type: 'category', gameTypeId: 'slots', categoryId: 'fruit' }), '#/fruit?type=slots');
  const tapFruit = { type: 'search', query: '', gameTypeId: 'tap', categoryId: 'fruit' };
  assert.deepEqual(parseRoute(formatRoute(tapFruit)), tapFruit, 'fruit can narrow Tap Games without becoming Slots');
});

test('legacy format and theme filters migrate to independent fields without forcing Slots', () => {
  const cases = [
    ['#/search?category=slots&theme=fruit&q=gold&sort=relevance',
      { type: 'search', query: 'gold', gameTypeId: 'slots', categoryId: 'fruit', sort: 'relevance' }],
    ['#/slots?theme=egypt&provider=netent',
      { type: 'category', gameTypeId: 'slots', categoryId: 'egypt', providerId: 'netent' }],
    ['#/search?category=fruit', { type: 'search', query: '', categoryId: 'fruit' }],
    ['#/fruit?q=gold', { type: 'category', categoryId: 'fruit', query: 'gold' }],
    ['#/search?theme=fruit', { type: 'search', query: '', categoryId: 'fruit' }],
    ['#/favorites?category=slots&theme=asian', { type: 'favorites', gameTypeId: 'slots', categoryId: 'asian' }],
    ['#/providers/netent?type=table&theme=egypt', { type: 'provider', providerId: 'netent', gameTypeId: 'table', categoryId: 'egypt' }],
  ];
  for (const [hash, expected] of cases) {
    assert.deepEqual(parseRoute(hash), expected, hash);
    const page = browser(hash);
    assert.deepEqual(initRouter({ window: page.scope }).getRoute(), expected);
    assert.equal(page.scope.location.hash, formatRoute(expected));
    assert.equal(page.entries.length, 1, 'legacy conversion does not create an extra history entry');
  }
  const formerObject = { type: 'search', query: '', categoryId: 'slots', themeId: 'fruit' };
  assert.equal(formatRoute(formerObject), '#/search?type=slots&category=fruit');
});

test('invalid filters are discarded and explicit path or new filters win over conflicting legacy fields', () => {
  assert.deepEqual(parseRoute('#/search?type=missing&category=missing&theme=missing&sort=missing'), { type: 'search', query: '' });
  assert.deepEqual(parseRoute('#/search?type=tap&category=slots&theme=fruit'),
    { type: 'search', query: '', gameTypeId: 'tap', categoryId: 'fruit' });
  assert.deepEqual(parseRoute('#/search?category=megaways&theme=egypt'),
    { type: 'search', query: '', categoryId: 'megaways' });
  assert.deepEqual(parseRoute('#/fruit?category=egypt&type=tap&theme=asian'),
    { type: 'category', categoryId: 'fruit', gameTypeId: 'tap' });
  assert.deepEqual(parseRoute('#/slots?type=table&category=fruit'),
    { type: 'category', gameTypeId: 'slots', categoryId: 'fruit' });
  assert.deepEqual(parseRoute('#/search?type=all&category=all&theme=fruit'), { type: 'search', query: '' });
  assert.deepEqual(parseRoute('#/providers?type=slots&category=fruit&theme=egypt'), { type: 'providers' });
  assert.equal(formatRoute({ type: 'search', query: '', gameTypeId: 'bad', categoryId: 'bad', themeId: 'bad' }), '#/search');
  assert.equal(formatRoute({ type: 'category', gameTypeId: 'all', categoryId: 'all' }), '#/search');
});

test('manual legacy links canonicalize and details Back restores both independent filters', () => {
  const page = browser('#/');
  const router = initRouter({ window: page.scope });
  const seen = [];
  router.subscribe(route => seen.push(route));
  const oldHash = '#/slots?q=dead&provider=nolimit-city&theme=wild-west&sort=az';
  page.manualHash(oldHash); page.flush();
  const route = { type: 'category', gameTypeId: 'slots', categoryId: 'wild-west', query: 'dead', providerId: 'nolimit-city', sort: 'az' };
  assert.deepEqual(router.getRoute(), route);
  assert.equal(page.scope.location.hash, formatRoute(route));
  page.emit('popstate'); page.emit('hashchange');
  assert.equal(seen.length, 1, 'canonicalization deduplicates native route events');
  page.scroll(320);
  const details = { type: 'game-details', gameId: 'Deadwood', from: formatRoute(route) };
  router.navigate(details); page.flush();
  assert.deepEqual(parseRoute(formatRoute(details)), details);
  assert.deepEqual(initRouter({ window: browser(formatRoute(details)).scope }).getRoute(), details);
  assert.equal(parseRoute(`#/games/Deadwood?${new URLSearchParams({ from: oldHash })}`).from, formatRoute(route));
  router.back(); page.flush();
  assert.deepEqual(router.getRoute(), route);
  assert.equal(page.scope.scrollY, 320);
});

test('temporary filtered lobby links migrate to Games and retain both dimensions through details and Back', () => {
  const oldHash = '#/?q=gold&provider=netent&category=slots&theme=fruit&sort=relevance';
  const filtered = { type: 'search', query: 'gold', providerId: 'netent', gameTypeId: 'slots', categoryId: 'fruit', sort: 'relevance' };
  assert.deepEqual(parseRoute(oldHash), filtered);
  assert.equal(formatRoute({ ...filtered, type: 'home' }), formatRoute(filtered));
  const page = browser(oldHash);
  const router = initRouter({ window: page.scope });
  assert.equal(page.entries.length, 1);
  assert.deepEqual(router.getRoute(), filtered);
  page.scroll(260);
  assert.equal(page.scope.location.hash, '#/search?q=gold&provider=netent&type=slots&category=fruit&sort=relevance');
  const refreshed = browser(page.scope.location.hash, page.scope.history.state);
  assert.deepEqual(initRouter({ window: refreshed.scope }).getRoute(), filtered);
  const details = { type: 'game-details', gameId: 'fruitshopgrr96f1', from: formatRoute(filtered) };
  assert.deepEqual(parseRoute(formatRoute({ ...details, from: oldHash })), details);
  router.navigate(details); page.flush();
  router.back(); page.flush();
  assert.deepEqual(router.getRoute(), filtered);
  assert.equal(page.scope.scrollY, 260);
  page.move(1); page.flush();
  assert.deepEqual(router.getRoute(), details);
  const directDetails = initRouter({ window: browser(formatRoute(details)).scope });
  directDetails.back(parseRoute(directDetails.getRoute().from));
  assert.deepEqual(directDetails.getRoute(), filtered);
});

test('home stays an overview while every effective legacy home filter opens Games', () => {
  for (const filters of [{ query: 'gold' }, { providerId: 'taparoo' }, { gameTypeId: 'slots', categoryId: 'fruit' }, { categoryId: 'fruit' }, { sort: 'newest' }]) {
    const source = { type: 'home', ...filters };
    const expected = { type: 'search', query: '', ...filters };
    assert.deepEqual(parseRoute(formatRoute(source)), expected);
    const oldHash = formatRoute(source).replace('#/search', '#/');
    const page = browser(oldHash);
    assert.deepEqual(initRouter({ window: page.scope }).getRoute(), expected);
    assert.equal(page.scope.location.hash, formatRoute(expected));
  }
  for (const route of [{ type: 'home' }, { type: 'home', query: '  ', categoryId: 'all', gameTypeId: 'all' },
    { type: 'home', categoryId: 'unknown', gameTypeId: 'unknown', sort: 'invalid', themeId: 'invalid' }]) {
    assert.equal(formatRoute(route), '#/');
  }
  for (const hash of ['#/', '#/?q=', '#/?q=++&category=all&type=all', '#/?category=unknown&type=unknown&sort=invalid&theme=invalid']) {
    assert.deepEqual(parseRoute(hash), { type: 'home' });
  }
  const page = browser('#/');
  const router = initRouter({ window: page.scope });
  page.scroll(410);
  router.navigate({ type: 'search', query: 'gold' }); page.flush();
  router.back(); page.flush();
  assert.deepEqual(router.getRoute(), { type: 'home' });
  assert.equal(page.scope.scrollY, 410);
});

test('changing or clearing one filter preserves the other dimension and personal collection identity', () => {
  for (const type of ['favorites', 'recent-games']) {
    const page = browser(formatRoute({ type }));
    const router = initRouter({ window: page.scope });
    const filtered = { type, gameTypeId: 'slots', categoryId: 'egypt', providerId: 'netent', query: 'book', sort: 'relevance' };
    page.scroll(180);
    router.navigate(filtered, { replace: true, preserveScroll: true }); page.flush();
    router.navigate({ type: 'game-details', gameId: 'SanQuentin', from: formatRoute(filtered) }); page.flush();
    router.back(); page.flush();
    assert.deepEqual(router.getRoute(), filtered);
    assert.equal(page.scope.scrollY, 180);
    router.navigate({ ...filtered, gameTypeId: 'table' }, { replace: true, preserveScroll: true }); page.flush();
    assert.deepEqual(router.getRoute(), { ...filtered, gameTypeId: 'table' });
    router.navigate({ ...filtered, gameTypeId: undefined }, { replace: true, preserveScroll: true }); page.flush();
    const { gameTypeId, ...categoryOnly } = filtered;
    assert.deepEqual(router.getRoute(), categoryOnly);
    router.navigate({ ...filtered, categoryId: undefined }, { replace: true, preserveScroll: true }); page.flush();
    const { categoryId, ...typeOnly } = filtered;
    assert.deepEqual(router.getRoute(), typeOnly);
  }
});
