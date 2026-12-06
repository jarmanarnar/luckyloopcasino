import assert from 'node:assert/strict';
import test from 'node:test';
import { formatRoute, initRouter, parseRoute } from '../public/routes.js';
import { getCatalogPage } from '../public/catalog-page-model.js';
import { changeCatalogGameType, resetCatalogFilters } from '../public/catalog-filter-state.js';
import { CATEGORIES, GAME_FAMILIES } from '../public/collections.js';
import { routeBrowser as browser } from './helpers/route-browser.mjs';

test('retired discovery links open Games while preserving usable search filters', () => {
  for (const id of ['new-releases']) {
    const route = { type: 'games', query: 'gold', providerId: 'netent', gameTypeId: 'slots', sort: 'added' };
    for (const hash of [`#/${id}?q=gold&provider=netent&type=slots&sort=newest`,
      `#/search?q=gold&provider=netent&type=slots&category=${id}&sort=newest`]) {
      assert.deepEqual(parseRoute(hash), route);
      assert.equal(formatRoute(parseRoute(hash)), '#/games?q=gold&provider=netent&type=slots&sort=added');
    }
    const page = getCatalogPage(parseRoute(`#/${id}?sort=featured`));
    assert.equal(page.title, 'All Games');
    assert.equal(page.categoryId, '');
    assert.equal(page.sort, 'featured');
  }
});

test('discovery collections and popular ordering survive navigation, reload and return from game details', () => {
  for (const categoryId of ['new-arrivals', 'top-picks', 'christmas-special']) {
    const selection = { type: 'games', query: 'gold', categoryId, gameTypeId: 'slots', sort: 'popular' };
    const hash = formatRoute(selection);
    assert.deepEqual(parseRoute(hash), selection);
    const fromDetails = parseRoute(formatRoute({ type: 'game-details', gameId: 'starburst', from: hash }));
    assert.equal(fromDetails.from, hash);
    assert.equal(parseRoute('#/' + categoryId).categoryId, categoryId);
    assert.deepEqual(resetCatalogFilters(selection, { preserveQuery: true }), { type: 'games', query: 'gold' });
  }
});

test('old Popular category links open the full Games scope ordered by measured popularity', () => {
  for (const hash of ['#/popular', '#/search?category=popular&sort=popular']) {
    const router = initRouter({ window: browser(hash).scope });
    assert.equal(formatRoute(router.getRoute()), '#/games?sort=popular');
    const page = getCatalogPage(router.getRoute());
    assert.equal(page.categoryId, '');
    assert.equal(page.games.length, getCatalogPage({ type: 'games' }).games.length);
    assert.ok(page.collectionFacets.every(collection => collection.id !== 'popular'));
  }
  assert.equal(formatRoute(parseRoute('#/popular?q=gold&type=slots&provider=netent')),
    '#/games?q=gold&provider=netent&type=slots&sort=popular');
  assert.equal(formatRoute({ type: 'category', categoryId: 'popular' }), '#/games?sort=popular');
});

test('filtering Games keeps its destination on apply, clear, Back and reload', () => {
  const page = browser('#/games?q=gold&provider=netent&sort=az');
  const router = initRouter({ window: page.scope });
  const identity = route => {
    const { title, activeMenu } = getCatalogPage(route);
    return [title, activeMenu];
  };
  router.navigate(changeCatalogGameType(router.getRoute(), 'slots'));
  const filtered = router.getRoute();
  const filteredUrl = page.scope.location.hash;
  assert.equal(filtered.gameTypeId, 'slots');
  assert.equal(filtered.providerId, 'netent');
  assert.deepEqual(identity(filtered), ['All Games', 'games']);
  assert.deepEqual(identity(initRouter({ window: browser(filteredUrl).scope }).getRoute()), ['All Games', 'games']);

  router.navigate(resetCatalogFilters(filtered));
  assert.equal(page.scope.location.hash, '#/games');
  assert.deepEqual(identity(router.getRoute()), ['All Games', 'games']);
  page.move(-1);
  assert.deepEqual(router.getRoute(), filtered);
  assert.deepEqual(identity(router.getRoute()), ['All Games', 'games']);

  router.navigate({ type: 'category', gameTypeId: 'slots' });
  assert.equal(page.scope.location.hash, '#/slots');
  assert.deepEqual(identity(router.getRoute()), ['Slots', 'slots']);
  page.move(-1);
  assert.deepEqual(identity(router.getRoute()), ['All Games', 'games']);
});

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
  const page = browser('#/games');
  const router = initRouter({ window: page.scope });
  assert.equal(router.getCatalogLimit(), undefined);
  router.saveCatalogLimit(105);
  page.scroll(1370);
  router.navigate({ type: 'game-details', gameId: 'alpha', from: '#/games' }); page.flush();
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
  reloaded.navigate({ type: 'games', query: 'gold' }, { replace: true });
  assert.equal(reloaded.getCatalogLimit(), undefined);

  router.navigate({ type: 'home' });
  router.navigate({ type: 'games' });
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
    { type: 'games' },
    { type: 'family', gameTypeId: 'slots' },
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
    { type: 'games', query: 'מזל & +', providerId: 'netent', gameTypeId: 'slots', sort: 'featured' },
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
  for (const categoryId of ['scratch-tap',
    'megaways', 'adventure', 'spooky', 'jackpot',
    'instant-win', 'crash', 'blackjack', 'roulette', 'baccarat', 'poker', 'video-poker', 'picks']) {
    const route = { type: 'category', categoryId };
    const hash = `#/collections/${categoryId}`;
    assert.deepEqual(parseRoute(`#/${categoryId}`), route);
    assert.equal(formatRoute(route), hash);
    assert.deepEqual(parseRoute(hash), route);
    const refreshed = initRouter({ window: browser(hash).scope }).getRoute();
    assert.deepEqual(refreshed, route);
    const page = getCatalogPage(refreshed);
    assert.equal(page.type, 'category', categoryId);
    assert.ok(page.games.length > 0, categoryId);
  }
  const filtered = { type: 'games', providerId: 'hacksaw-gaming', query: 'Moneyplane' };
  assert.deepEqual(parseRoute(formatRoute(filtered)), filtered);
  assert.deepEqual(getCatalogPage(parseRoute(formatRoute(filtered))).games, [], 'hidden provider links do not broaden to unrelated games');
});

test('legacy All Games addresses resolve to Games and preserve their filters on refresh', () => {
  assert.deepEqual(parseRoute('#/'), { type: 'home' });
  assert.equal(formatRoute({ type: 'home' }), '#/');
  assert.equal(formatRoute({ type: 'category', categoryId: 'all' }), '#/games');
  assert.equal(formatRoute({ type: 'games', categoryId: 'all' }), '#/games');
  const search = { type: 'games', query: 'coin', providerId: 'netent', sort: 'za' };
  for (const alias of ['all-games', 'all']) {
    assert.deepEqual(parseRoute(`#/${alias}`), { type: 'games' });
    const hash = `#/${alias}?provider=netent&q=coin&sort=za`;
    assert.deepEqual(parseRoute(hash), search);
    const page = browser(hash);
    assert.deepEqual(initRouter({ window: page.scope }).getRoute(), search);
    assert.equal(page.scope.location.hash, formatRoute(search));
    assert.equal(page.entries.length, 1, 'legacy links are replaced without adding a history entry');
  }
});

test('legacy All Games hash navigation canonicalizes in place and details return to Games', () => {
  const page = browser('#/fruit');
  const router = initRouter({ window: page.scope });
  const seen = [];
  router.subscribe(route => seen.push(route));
  page.manualHash('#/all-games?q=gold&provider=netent'); page.flush();
  const search = { type: 'games', query: 'gold', providerId: 'netent' };
  assert.deepEqual(router.getRoute(), search);
  assert.equal(page.scope.location.hash, '#/games?q=gold&provider=netent');
  assert.equal(page.entries.length, 2);
  page.emit('popstate'); page.emit('hashchange');
  assert.equal(seen.length, 1, 'normalization does not duplicate the native route events');
  page.move(-1); page.flush();
  assert.deepEqual(router.getRoute(), { type: 'category', categoryId: 'fruit' });
  const details = parseRoute(`#/games/niptuck000000000?${new URLSearchParams({ from: '#/all-games?q=nip' })}`);
  assert.equal(details.from, '#/games?q=nip');
});

test('game details have their own refresh-safe address and retain a valid shell origin', () => {
  const origins = ['#/', '#/games?q=gold&provider=netent&type=slots&category=fruit&sort=relevance', '#/games', '#/slots', '#/collections/fruit?provider=netent', '#/search?q=nip', '#/providers/netent?q=gold&sort=az',
    '#/games?q=nip+%26+tuck&type=slots', '#/favorites?q=gold&provider=netent&sort=az', '#/recent-games', '#/store', '#/history'];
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

test('global Search preserves its source across text edits, details and a refresh', () => {
  const sources = ['#/slots?provider=netent', '#/games?type=slots', '#/collections/top-picks?type=tap',
    '#/games/starburst?from=%23%2Ffavorites', '#/providers/netent'];
  for (const from of sources) {
    const page = browser(from);
    const router = initRouter({ window: page.scope });
    page.scroll(350);
    router.navigate({ type: 'search', query: '', from }); page.flush();
    const search = { type: 'search', query: 'blackjack', gameTypeId: 'table', providerId: 'netent', sort: 'az', from };
    router.navigate(search, { replace: true });
    assert.deepEqual(router.getRoute(), search);
    assert.deepEqual(initRouter({ window: browser(page.scope.location.hash).scope }).getRoute(), search);
    const info = { type: 'game-details', gameId: 'blackjack3ne0000', from: formatRoute(search) };
    assert.deepEqual(parseRoute(formatRoute(info)), info);
    router.navigate(info); page.flush();
    router.back(); page.flush();
    assert.deepEqual(router.getRoute(), search);
    router.back(); page.flush();
    assert.equal(page.scope.location.hash, from);
    assert.equal(page.scope.scrollY, 350);
  }
});

test('opening global search over an active player keeps the same game underneath', () => {
  const from = '#game=SanQuentin&from=%23%2Fslots';
  const search = { type: 'search', query: '', from };
  assert.deepEqual(parseRoute(formatRoute(search)), search);
  assert.deepEqual(parseRoute(parseRoute(formatRoute(search)).from), parseRoute(from));
});

test('filtered global links and legacy Games links retain distinct destinations even when opened from home', () => {
  const search = { type: 'search', query: 'poker', providerId: 'netent', gameTypeId: 'table', sort: 'added' };
  const globalHash = '#/search?scope=all&q=poker&provider=netent&type=table&sort=added';
  const legacyHash = '#/search?q=poker&provider=netent&type=table&sort=newest';
  assert.equal(formatRoute(search), globalHash);
  assert.deepEqual(initRouter({ window: browser(globalHash).scope }).getRoute(), search);
  assert.deepEqual(parseRoute(legacyHash), { ...search, type: 'games' });
  assert.equal(formatRoute(parseRoute(legacyHash)), '#/games?q=poker&provider=netent&type=table&sort=added');
  assert.equal(formatRoute(parseRoute('#/search?scope=all&q=poker&category=top-picks&type=all&provider=all')), '#/search?q=poker');
  assert.equal(formatRoute(parseRoute('#/search?scope=all&sort=relevance')), '#/search');
  assert.equal(formatRoute(parseRoute('#/search?scope=all&sort=newest')), '#/search?scope=all&sort=added');
  assert.equal(formatRoute(parseRoute('#/games?sort=newest')), '#/games?sort=added');
  assert.equal(formatRoute({ type: 'games', sort: 'newest' }), '#/games?sort=added');
});

test('game details reject invalid IDs and discard recursive or unknown origins', () => {
  for (const hash of ['#/games/../../x', '#/games/%E0%A4%A',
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
  const details = { type: 'game-details', gameId: 'nunchucksr96f100', from: '#/collections/fruit' };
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
  assert.deepEqual(router.getRoute(), { type: 'family', gameTypeId: 'slots' });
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
  assert.deepEqual(router.getRoute(), { type: 'family', gameTypeId: 'slots' });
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
  const expected = { type: 'games', query: 'Moneyplane', providerId: 'hacksaw-gaming', sort: 'az' };
  const oldHash = '#/search?category=hacksaw-gaming&q=Moneyplane&sort=az';
  assert.deepEqual(parseRoute(oldHash), expected);
  assert.equal(formatRoute({ ...expected, categoryId: 'hacksaw-gaming' }), formatRoute(expected));
  const page = browser(oldHash);
  initRouter({ window: page.scope });
  assert.equal(page.scope.location.hash, formatRoute(expected));
  assert.deepEqual(getCatalogPage(parseRoute(oldHash)).games, [], 'legacy links keep hidden games excluded');
  assert.deepEqual(parseRoute('#/games?category=hacksaw-gaming&provider=netent'), { type: 'games', providerId: 'netent' });
  assert.equal(formatRoute({ type: 'games', categoryId: 'hacksaw-gaming', providerId: 'netent' }), '#/games?provider=netent');
});

test('game family destinations and Games filters retain their own identities and history entries', () => {
  for (const family of GAME_FAMILIES) {
    const fixed = { type: 'family', gameTypeId: family.id, query: 'gold', providerId: 'netent', sort: 'za' };
    const filtered = { ...fixed, type: 'games' };
    const familyHash = `#/${family.id}?q=gold&provider=netent&sort=za`;
    const gamesHash = `#/games?q=gold&provider=netent&type=${family.id}&sort=za`;
    assert.equal(formatRoute({ ...fixed, type: 'category' }), familyHash);
    assert.deepEqual(parseRoute(familyHash), fixed);
    assert.deepEqual(parseRoute(gamesHash), filtered);
    const page = browser(familyHash);
    const router = initRouter({ window: page.scope });
    router.navigate(filtered);
    assert.equal(page.scope.location.hash, gamesHash);
    router.back();
    assert.deepEqual(router.getRoute(), fixed);
    assert.equal(page.scope.location.hash, familyHash);
    const details = parseRoute(`#/games/alpha?${new URLSearchParams({ from: familyHash })}`);
    assert.equal(details.from, familyHash);
  }
});

test('registered categories retain their own refresh-safe destination paths', () => {
  for (const category of CATEGORIES) {
    const route = { type: 'category', categoryId: category.id };
    assert.equal(formatRoute(route), `#/collections/${category.id}`);
    assert.deepEqual(parseRoute(formatRoute(route)), route);
    assert.deepEqual(initRouter({ window: browser(formatRoute(route)).scope }).getRoute(), route);
    assert.equal(route.gameTypeId, undefined, 'a category does not implicitly become a game type');
  }
});

test('game type and category combine independently in catalog, provider and personal routes', () => {
  for (const type of ['category', 'games', 'provider', 'favorites', 'recent-games']) {
    for (const categoryId of CATEGORIES.map(category => category.id)) {
      const route = { type, gameTypeId: 'slots', categoryId, query: 'Gold & luck', providerId: 'netent', sort: 'added' };
      const hash = formatRoute(route);
      assert.ok(hash.includes('type=slots'));
      assert.equal(hash.includes('theme='), false);
      assert.deepEqual(parseRoute(hash), route);
      assert.deepEqual(initRouter({ window: browser(hash).scope }).getRoute(), route);
    }
  }
  assert.deepEqual(parseRoute('#/slots?category=fruit'), { type: 'family', gameTypeId: 'slots', categoryId: 'fruit' });
  assert.equal(formatRoute({ type: 'category', gameTypeId: 'slots', categoryId: 'fruit' }), '#/collections/fruit?type=slots');
  const tapFruit = { type: 'games', gameTypeId: 'tap', categoryId: 'fruit' };
  assert.deepEqual(parseRoute(formatRoute(tapFruit)), tapFruit, 'fruit can narrow Tap Games without becoming Slots');
});

test('legacy format and theme filters migrate to independent fields without forcing Slots', () => {
  const cases = [
    ['#/search?category=slots&theme=fruit&q=gold&sort=relevance',
      { type: 'games', query: 'gold', gameTypeId: 'slots', categoryId: 'fruit', sort: 'relevance' }],
    ['#/slots?theme=egypt&provider=netent',
      { type: 'family', gameTypeId: 'slots', categoryId: 'egypt', providerId: 'netent' }],
    ['#/search?category=fruit', { type: 'games', categoryId: 'fruit' }],
    ['#/fruit?q=gold', { type: 'category', categoryId: 'fruit', query: 'gold' }],
    ['#/search?theme=fruit', { type: 'games', categoryId: 'fruit' }],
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
  const formerObject = { type: 'games', categoryId: 'slots', themeId: 'fruit' };
  assert.equal(formatRoute(formerObject), '#/games?type=slots&category=fruit');
});

test('invalid filters are discarded and explicit path or new filters win over conflicting legacy fields', () => {
  assert.deepEqual(parseRoute('#/search?type=missing&category=missing&theme=missing&sort=missing'), { type: 'games' });
  assert.deepEqual(parseRoute('#/search?type=tap&category=slots&theme=fruit'),
    { type: 'games', gameTypeId: 'tap', categoryId: 'fruit' });
  assert.deepEqual(parseRoute('#/search?category=megaways&theme=egypt'),
    { type: 'games', categoryId: 'megaways' });
  assert.deepEqual(parseRoute('#/fruit?category=egypt&type=tap&theme=asian'),
    { type: 'category', categoryId: 'fruit', gameTypeId: 'tap' });
  assert.deepEqual(parseRoute('#/slots?type=table&category=fruit'),
    { type: 'family', gameTypeId: 'slots', categoryId: 'fruit' });
  assert.deepEqual(parseRoute('#/search?type=all&category=all&theme=fruit'), { type: 'games' });
  assert.deepEqual(parseRoute('#/providers?type=slots&category=fruit&theme=egypt'), { type: 'providers' });
  assert.equal(formatRoute({ type: 'games', gameTypeId: 'bad', categoryId: 'bad', themeId: 'bad' }), '#/games');
  assert.equal(formatRoute({ type: 'category', gameTypeId: 'all', categoryId: 'all' }), '#/games');
});

test('an editor collection link keeps its scope while the current layout is missing the collection', () => {
  const categoryId = 'custom-41d84614-64b6-4884-9b3d-e973913347e8';
  const hash = '#/games?type=slots&category=' + categoryId;
  const route = parseRoute(hash);
  assert.deepEqual(route, { type: 'games', gameTypeId: 'slots', categoryId });
  assert.equal(formatRoute(route), hash);
  assert.equal(getCatalogPage(route).type, 'not-found');
  assert.equal(parseRoute('#/' + categoryId).categoryId, categoryId);
  assert.equal(parseRoute('#/games?category=custom-invalid').categoryId, undefined);
});

test('manual legacy links canonicalize and details Back restores both independent filters', () => {
  const page = browser('#/');
  const router = initRouter({ window: page.scope });
  const seen = [];
  router.subscribe(route => seen.push(route));
  const oldHash = '#/slots?q=dead&provider=nolimit-city&theme=wild-west&sort=az';
  page.manualHash(oldHash); page.flush();
  const route = { type: 'family', gameTypeId: 'slots', categoryId: 'wild-west', query: 'dead', providerId: 'nolimit-city', sort: 'az' };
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
  const filtered = { type: 'games', query: 'gold', providerId: 'netent', gameTypeId: 'slots', categoryId: 'fruit', sort: 'relevance' };
  assert.deepEqual(parseRoute(oldHash), filtered);
  assert.equal(formatRoute({ ...filtered, type: 'home' }), formatRoute(filtered));
  const page = browser(oldHash);
  const router = initRouter({ window: page.scope });
  assert.equal(page.entries.length, 1);
  assert.deepEqual(router.getRoute(), filtered);
  page.scroll(260);
  assert.equal(page.scope.location.hash, '#/games?q=gold&provider=netent&type=slots&category=fruit&sort=relevance');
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
  for (const filters of [{ query: 'gold' }, { providerId: 'taparoo' }, { gameTypeId: 'slots', categoryId: 'fruit' }, { categoryId: 'fruit' }, { sort: 'added' }]) {
    const source = { type: 'home', ...filters };
    const expected = { type: 'games', ...filters };
    assert.deepEqual(parseRoute(formatRoute(source)), expected);
    const oldHash = formatRoute(source).replace('#/games', '#/');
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
  router.navigate({ type: 'games', query: 'gold' }); page.flush();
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
