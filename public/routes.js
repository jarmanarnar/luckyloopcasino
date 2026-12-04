import { isFeaturePage } from './feature-pages.js';
import { GAME_FAMILY_DEFINITIONS as GAME_FAMILIES, getCatalogCollections, LEGACY_CATEGORIES, SLOT_THEMES } from './collections.js';

// Hash routes work on both localhost and static GitHub Pages without rewrites.
const gameTypeIds = new Set(GAME_FAMILIES.map(type => type.id));
const legacyCategoryIds = new Set(LEGACY_CATEGORIES
  .map(category => category.id).filter(id => !gameTypeIds.has(id)));
// A shared collection link can reach an open tab before its catalog update.
const customCollectionId = /^custom-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const isCollection = id => Boolean(id && (customCollectionId.test(id) || legacyCategoryIds.has(id) || getCatalogCollections().some(collection => collection.id === id)));
const legacyStudioIds = new Set(['nolimit-city', 'hacksaw-gaming']);
const retiredCategoryIds = new Set(['new-releases']);
const slotThemeIds = new Set(SLOT_THEMES.map(theme => theme.id));
const sortIds = new Set(['featured', 'popular', 'added', 'az', 'za', 'saved', 'recent', 'relevance']);
const canonicalSort = sort => sort === 'newest' ? 'added' : sort;
const gameCatalogTypes = new Set(['home', 'games', 'family', 'category', 'search', 'provider', 'favorites', 'recent-games']);
const legacySearchFilters = ['provider', 'type', 'category', 'theme', 'sort'];
const validId = value => /^[a-z0-9][a-z0-9_-]*$/i.test(value || '');
const decode = value => { try { return decodeURIComponent(value); } catch { return ''; } };
const isLegacyHash = hash => {
  const source = String(hash).replace(/^#/, '');
  if (source.startsWith('game=')) return false;
  const route = parseRoute(hash);
  const path = source.split('?')[0];
  // Preserve unknown addresses rather than silently rewriting them as home.
  return (route.type !== 'home' || path === '/' || path === '') && `#${source}` !== formatRoute(route);
};

// The lobby is always the homepage. Temporary filtered-lobby links now open
// the Games catalog while retaining their effective filters.
export function normalizeCatalogRoute(route) {
  if (route.type === 'search') {
    const search = { type: 'search', query: String(route.query || '') };
    if (validId(route.providerId) && route.providerId !== 'all') search.providerId = route.providerId;
    if (gameTypeIds.has(route.gameTypeId)) search.gameTypeId = route.gameTypeId;
    const sort = canonicalSort(route.sort);
    if (sortIds.has(sort) && sort !== 'saved' && sort !== 'recent' && (sort !== 'relevance' || search.query.trim())) search.sort = sort;
    if (route.from) search.from = route.from;
    return search;
  }
  const { themeId, gameTypeId, categoryId, ...normalized } = route;
  if (normalized.sort) normalized.sort = canonicalSort(normalized.sort);
  if (!gameCatalogTypes.has(route.type)) return normalized;
  const family = gameTypeIds.has(gameTypeId) ? gameTypeId
    : gameTypeIds.has(categoryId) ? categoryId : '';
  const category = isCollection(categoryId) ? categoryId
    : (!categoryId || gameTypeIds.has(categoryId)) && slotThemeIds.has(themeId) ? themeId : '';
  if (family) normalized.gameTypeId = family;
  if (category) normalized.categoryId = category;
  if (categoryId === 'popular') normalized.sort = 'popular';
  if (legacyStudioIds.has(categoryId)) {
    if (route.type === 'category') normalized.type = 'provider';
    if (!normalized.providerId) normalized.providerId = categoryId;
  }
  if (normalized.type === 'category' && !category) normalized.type = family ? 'family' : 'games';
  if (normalized.type === 'family' && !family) normalized.type = 'games';
  if (normalized.type === 'home') {
    const filtered = String(normalized.query || '').trim() || validId(normalized.providerId)
      || family || category || sortIds.has(normalized.sort);
    if (!filtered) return { type: 'home' };
    normalized.type = 'games';
  }
  if (normalized.type === 'games' && !normalized.query) delete normalized.query;
  return normalized;
}

function canonicalOrigin(value, destination, depth) {
  // Search can open a game whose info page can open Search again. Limit only
  // the embedded fallback chain. Browser history still retains every visit.
  if (depth >= 4 || typeof value !== 'string' || value.length > 16384) return '';
  const fromPlayer = destination === 'search' && value.startsWith('#game=');
  if (!fromPlayer && !/^#(?:\/|$)/.test(value)) return '';
  const path = value.slice(1).split('?')[0];
  const route = readRoute(value, depth + 1);
  if (route.type === destination) return '';
  if (route.type === 'home' && path !== '/' && path !== '') return '';
  if (destination === 'search' && route.type === 'home') return '';
  return formatCanonicalRoute(route);
}

export function parseRoute(hash = '') {
  return readRoute(hash, 0);
}

function readRoute(hash, depth) {
  const source = String(hash).replace(/^#/, '');
  if (!source || source === '/') return { type: 'home' };
  if (source.startsWith('game=')) {
    const params = new URLSearchParams(source);
    const gameId = params.get('game');
    if (!validId(gameId)) return { type: 'home' };
    const from = params.get('from');
    return { type: 'game', gameId, ...(from && !from.includes('game=') ? { from } : {}) };
  }
  const [path, search = ''] = source.split('?');
  const segments = path.replace(/^\//, '').replace(/\/$/, '').split('/').map(decode);
  const params = new URLSearchParams(search);
  let route;
  if (segments[0] === 'games' && segments.length === 2 && validId(segments[1])) {
    const from = canonicalOrigin(params.get('from'), 'game-details', depth);
    return { type: 'game-details', gameId: segments[1], ...(from ? { from } : {}) };
  }
  if (path === '/' || path === '') route = { type: 'home' };
  else if (segments.length === 1 && segments[0] === 'popular') route = { type: 'games', categoryId: 'popular' };
  else if (segments.length === 1 && (['games', 'all-games', 'all'].includes(segments[0]) || retiredCategoryIds.has(segments[0]))) route = { type: 'games' };
  else if (segments.length === 1 && segments[0] === 'recent-games') route = { type: 'recent-games' };
  else if (segments.length === 1 && segments[0] === 'favorites') route = { type: 'favorites' };
  else if (segments.length === 1 && legacyStudioIds.has(segments[0])) route = { type: 'provider', providerId: segments[0] };
  else if (segments.length === 1 && gameTypeIds.has(segments[0])) route = { type: 'family', gameTypeId: segments[0] };
  else if (segments[0] === 'collections' && segments.length === 2 && isCollection(segments[1])) route = { type: 'category', categoryId: segments[1] };
  else if (segments.length === 1 && isCollection(segments[0])) route = { type: 'category', categoryId: segments[0] };
  else if (segments.length === 1 && segments[0] === 'free-money') return { type: 'feature', pageId: 'achievements' };
  else if (segments.length === 1 && isFeaturePage(segments[0])) return { type: 'feature', pageId: segments[0] };
  else if (segments[0] === 'store' && segments.length === 1) return { type: 'store' };
  else if (segments[0] === 'providers' && segments.length === 1) route = { type: 'providers' };
  else if (segments[0] === 'providers' && segments.length === 2 && validId(segments[1])) route = { type: 'provider', providerId: segments[1] };
  else if (segments[0] === 'search' && segments.length === 1) {
    // Filtered URLs created before global search referred to the Games grid.
    if (params.get('scope') !== 'all' && legacySearchFilters.some(key => params.has(key))) route = { type: 'games' };
    else {
      const from = canonicalOrigin(params.get('from'), 'search', depth);
      return normalizeCatalogRoute({ type: 'search', query: params.get('q'), providerId: params.get('provider'),
        gameTypeId: params.get('type'), sort: params.get('sort'), from });
    }
  }
  else return { type: 'home' };
  const query = params.get('q');
  if (query) route.query = query;
  const providerId = params.get('provider');
  if (route.type !== 'provider' && validId(providerId)) route.providerId = providerId;
  const gameTypeId = params.get('type');
  if (!route.gameTypeId && gameTypeIds.has(gameTypeId)) route.gameTypeId = gameTypeId;
  const categoryId = params.get('category');
  if (gameCatalogTypes.has(route.type) && legacyStudioIds.has(categoryId) && !route.providerId) route.providerId = categoryId;
  // Former category=slots links referred to the format, not an editorial category.
  if (!route.gameTypeId && gameTypeIds.has(categoryId)) route.gameTypeId = categoryId;
  if (!route.categoryId && (categoryId === 'popular' || isCollection(categoryId))) route.categoryId = categoryId;
  const sort = canonicalSort(params.get('sort'));
  if (sortIds.has(sort)) route.sort = sort;
  const themeId = params.get('theme');
  if (!route.categoryId && slotThemeIds.has(themeId) && (!categoryId || gameTypeIds.has(categoryId))) route.categoryId = themeId;
  return normalizeCatalogRoute(route);
}

export function formatRoute(route = { type: 'home' }) {
  route = normalizeCatalogRoute(route);
  if (route.type === 'search' || route.type === 'game-details') {
    route.from = canonicalOrigin(route.from, route.type, 0);
  }
  return formatCanonicalRoute(route);
}

function formatCanonicalRoute(route) {
  if (route.type === 'home') return '#/';
  if (route.type === 'feature' && route.pageId === 'free-money') return '#/achievements';
  if (route.type === 'feature') return isFeaturePage(route.pageId) ? `#/${route.pageId}` : '#/';
  if (route.type === 'store') return '#/store';
  if (route.type === 'game-details') {
    if (!validId(route.gameId)) return '#/';
    const params = new URLSearchParams();
    if (route.from) params.set('from', route.from);
    return `#/games/${encodeURIComponent(route.gameId)}${params.size ? `?${params}` : ''}`;
  }
  if (route.type === 'game') {
    const params = new URLSearchParams({ game: route.gameId });
    if (route.from && !route.from.includes('game=')) params.set('from', route.from);
    return `#${params}`;
  }
  const path = ['games', 'favorites', 'recent-games'].includes(route.type) ? route.type
    : route.type === 'family' ? route.gameTypeId
    : route.type === 'category' ? `collections/${route.categoryId}`
    : route.type === 'provider' ? `providers/${encodeURIComponent(route.providerId)}`
      : route.type === 'providers' ? 'providers' : 'search';
  const params = new URLSearchParams();
  if (route.type === 'search' && (route.providerId || route.gameTypeId || route.sort)) params.set('scope', 'all');
  if (route.query) params.set('q', route.query);
  if (route.type === 'search' && route.from) params.set('from', route.from);
  if (route.providerId && route.type !== 'provider') params.set('provider', route.providerId);
  if (route.gameTypeId && route.type !== 'family') params.set('type', route.gameTypeId);
  if (route.categoryId && route.type !== 'category') params.set('category', route.categoryId);
  if (route.sort && sortIds.has(route.sort)) params.set('sort', route.sort);
  return `#/${path}${params.size ? `?${params}` : ''}`;
}

export function initRouter({ window: scope = window, popupNavigation } = {}) {
  const { history, location } = scope;
  const subscribers = new Set();
  const positions = new Map();
  let serial = 0;
  let currentRoute = parseRoute(location.hash);
  let currentUrl = location.href;
  let frame = 0;
  let rendered = Promise.resolve();
  const position = () => ({ x: scope.scrollX || 0, y: scope.scrollY || 0 });
  let entry = history.state?.loopRoute || { id: ++serial, index: 0, scroll: position() };
  const scrollStorageKey = 'luckyloop-scroll-v1';
  let initialScroll = { ...(entry.scroll || position()) };
  try {
    const saved = JSON.parse(scope.sessionStorage?.getItem(scrollStorageKey) || 'null');
    if (saved?.url === currentUrl && saved.id === entry.id
      && Number.isFinite(saved.scroll?.x) && Number.isFinite(saved.scroll?.y)) initialScroll = saved.scroll;
  } catch { /* History remains the fallback when session storage is unavailable. */ }
  serial = Math.max(serial, entry.id);
  history.replaceState({ ...history.state, loopRoute: entry }, '',
    isLegacyHash(location.hash) ? formatRoute(currentRoute) : location.href);
  currentUrl = location.href;
  history.scrollRestoration = 'manual';

  function savePosition() {
    if (currentUrl !== location.href) return;
    const scroll = position();
    positions.set(entry.id, scroll);
    // Save while the page is active: browser reload can snapshot history state
    // before pagehide. This small, tab-local record belongs to one history entry.
    try { scope.sessionStorage?.setItem(scrollStorageKey, JSON.stringify({ url: location.href, id: entry.id, scroll })); }
    catch { /* Native navigation and in-memory scroll still work. */ }
  }
  scope.addEventListener('scroll', savePosition, { passive: true });
  scope.addEventListener('pagehide', () => {
    // A session restart may already have installed the next page's history entry.
    if (currentUrl !== location.href) return;
    savePosition();
    history.replaceState({ ...history.state, loopRoute: { ...entry, scroll: position() } }, '', location.href);
  });
  function emit(previous, options) {
    scope.cancelAnimationFrame(frame);
    const destination = currentRoute;
    const pending = [];
    const meta = { ...options, previous, pending };
    for (const listener of [...subscribers].sort((a, b) => a.priority - b.priority)) {
      const work = listener.fn(destination, meta);
      if (currentRoute !== destination) return;
      if (work && typeof work.then === 'function') pending.push(work);
    }
    rendered = Promise.allSettled(pending);
    if (currentRoute.type === 'game') return;
    const target = options.restore ? positions.get(entry.id) || entry.scroll || { x: 0, y: 0 }
      : options.preserveScroll ? position() : { x: 0, y: 0 };
    const restore = () => {
      if (destination !== currentRoute) return;
      frame = scope.requestAnimationFrame(() => {
        scope.scrollTo({ left: target.x, top: target.y, behavior: 'instant' });
      });
    };
    if (options.restore && pending.length) rendered.then(restore);
    else restore();
  }
  function navigate(route, options = {}) {
    if (popupNavigation?.beforeNavigate(() => navigate(route, options))) return;
    savePosition();
    const hash = formatRoute(route);
    const next = parseRoute(hash);
    if (formatRoute(currentRoute) === hash && !options.force) return;
    const previous = currentRoute;
    const old = entry;
    entry = options.replace ? { ...entry } : { id: ++serial, index: old.index + 1, scroll: { x: 0, y: 0 } };
    // The grid beneath global search keeps all pages the visitor has loaded.
    if (next.type === 'search' && old.catalogLimit) entry.catalogLimit = old.catalogLimit;
    else if (options.replace && formatRoute(previous) !== hash) delete entry.catalogLimit;
    history.replaceState({ ...history.state, loopRoute: { ...old, scroll: position() } }, '', location.href);
    history[options.replace ? 'replaceState' : 'pushState']({ ...history.state, loopRoute: entry }, '', hash);
    currentRoute = next;
    currentUrl = location.href;
    emit(previous, { ...options, source: 'navigate' });
  }
  function fromHistory() {
    if (popupNavigation?.handleHistory({ url: currentUrl, routeId: entry.id })) return;
    if (currentUrl === location.href && history.state?.loopRoute?.id === entry.id) return;
    const previous = currentRoute;
    entry = history.state?.loopRoute || { id: ++serial, index: 0, scroll: { x: 0, y: 0 } };
    serial = Math.max(serial, entry.id);
    currentRoute = parseRoute(location.hash);
    history.replaceState({ ...history.state, loopRoute: entry }, '',
      isLegacyHash(location.hash) ? formatRoute(currentRoute) : location.href);
    currentUrl = location.href;
    emit(previous, { restore: true, source: 'history', focus: false });
  }
  scope.addEventListener('popstate', fromHistory);
  scope.addEventListener('hashchange', fromHistory);
  popupNavigation?.attachRouter();
  return {
    getRoute: () => currentRoute,
    whenRendered: () => rendered,
    getCatalogLimit: () => Number.isSafeInteger(entry.catalogLimit) && entry.catalogLimit > 0 ? entry.catalogLimit : undefined,
    saveCatalogLimit(limit) {
      entry = { ...entry, catalogLimit: limit, scroll: position() };
      history.replaceState({ ...history.state, loopRoute: entry }, '', location.href);
    },
    restoreInitialScroll() {
      if (currentRoute.type !== 'game') scope.scrollTo({ left: initialScroll.x, top: initialScroll.y, behavior: 'instant' });
    },
    navigate,
    subscribe(fn, { priority = 0 } = {}) {
      const listener = { fn, priority };
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    },
    back(fallback = { type: 'home' }) {
      if (popupNavigation?.back()) return;
      if (entry.index > 0) history.back();
      else navigate(fallback, { replace: true });
    },
  };
}
