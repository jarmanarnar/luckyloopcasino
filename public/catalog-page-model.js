import { GAMES, PROVIDERS } from './catalog.js';
import { GAME_FAMILIES, GAME_FAMILY_DEFINITIONS, LEGACY_CATEGORIES, LOBBY_SECTIONS, getCatalogCollections, getGamesForCategory, getRecommendedGames } from './collections.js';
import { getDatedCatalogGames } from './catalog-arrivals.js';
import { createCatalogSearch } from './catalog-search.js';
import { getPopularityScores } from './catalog-popularity.js';

export const PAGE_SIZE = 35;
// Lobby navigation and shelves share the same discovery and game-type sections.
export const LOBBY_COLLECTIONS = LOBBY_SECTIONS;
export const LOBBY_CATEGORIES = LOBBY_COLLECTIONS.map(category => category.id);
const families = new Map(GAME_FAMILY_DEFINITIONS.map(family => [family.id, family]));
const legacyCategories = new Map(LEGACY_CATEGORIES.filter(category => !families.has(category.id)).map(category => [category.id, category]));
const familyByGame = new Map(GAME_FAMILIES.flatMap(family => getGamesForCategory(family.id).map(game => [game.id, family.id])));
const gamesById = new Map(GAMES.map(game => [game.id, game]));
const additionRanks = new Map(getDatedCatalogGames(GAMES).map((game, index) => [game.id, index]));
const byName = (a, b) => a.title.localeCompare(b.title);
const pageTitles = { games: 'All Games', search: 'Search', favorites: 'Favorite Games', 'recent-games': 'Recent Games' };

export function getFavoriteGames(favoriteIds = []) {
  return [...new Set(favoriteIds)].reverse().map(id => gamesById.get(id)).filter(Boolean);
}

export function getRecentGames(history = []) {
  const played = history.filter(entry => entry?.type === 'game').map(entry => entry.gameId).reverse();
  return [...new Set(played)].map(id => gamesById.get(id)).filter(Boolean);
}

export function getCatalogDestination(route) {
  if (route.type === 'home') return { type: 'home', title: 'Lobby', activeMenu: 'lobby' };
  if (route.type === 'providers') return { type: 'providers', title: 'Game Providers', activeMenu: 'providers' };
  // Compatibility for earlier callers: a family formerly occupied categoryId,
  // and a theme is now an ordinary collection rather than a separate facet.
  const requestedCategory = route.categoryId === 'all' ? '' : route.categoryId || '';
  const gameTypeId = (route.gameTypeId === 'all' ? '' : route.gameTypeId) || (families.has(requestedCategory) ? requestedCategory : '');
  const categoryId = families.has(requestedCategory) ? '' : requestedCategory;
  const family = families.get(gameTypeId);
  const requestedCollection = categoryId || ((!gameTypeId || gameTypeId === 'slots') && route.themeId);
  const category = requestedCollection ? getCatalogCollections().find(item => item.id === requestedCollection) || legacyCategories.get(requestedCollection) : undefined;
  const provider = PROVIDERS.find(item => item.id === route.providerId);
  if (!['games', 'family', 'category', 'provider', 'search', 'favorites', 'recent-games'].includes(route.type)
    || (gameTypeId && !family) || (categoryId && !category)
    || (route.type === 'family' && !family)
    || (route.type === 'category' && !category && !family)
    || (route.type === 'provider' && !provider)) {
    return { type: 'not-found', title: 'Page not found', activeMenu: '' };
  }
  if (route.type === 'category' && category) {
    return { type: 'category', title: category.title, activeMenu: category.id, family, category, provider };
  }
  if (route.type === 'family' || route.type === 'category') {
    return { type: 'family', title: family.title, activeMenu: family.id, family, category, provider };
  }
  const type = route.type;
  if (type === 'provider') return { type, title: provider.name, activeMenu: 'providers', family, category, provider };
  return { type, title: pageTitles[type], activeMenu: type === 'search' ? '' : type, family, category, provider };
}

export function getCatalogPage(route, { favoriteIds = [], history = [], popularityScores } = {}) {
  const { family, category, provider, ...destination } = getCatalogDestination(route);
  if (destination.type === 'home' || destination.type === 'not-found') return destination;
  const query = String(route.query || '').trim();
  const search = createCatalogSearch(query);
  if (destination.type === 'providers') return { ...destination, query,
    providers: PROVIDERS.filter(provider => search.score({ title: provider.name }) !== null) };
  const collection = route.type === 'favorites' ? getFavoriteGames(favoriteIds)
    : route.type === 'recent-games' ? getRecentGames(history)
    : route.type === 'provider' ? GAMES.filter(game => game.providerId === provider.id) : GAMES;
  const personal = ['favorites', 'recent-games'].includes(route.type);
  const selectedGames = category ? getGamesForCategory(category.id) : null;
  const categoryGames = selectedGames && new Set(selectedGames.map(game => game.id));
  let orderedCollection = collection;
  if (!personal) {
    if (category) orderedCollection = selectedGames;
    else if (family) orderedCollection = getGamesForCategory(family.id);
    else orderedCollection = getRecommendedGames();
  }
  const scores = new Map();
  const familyCounts = new Map();
  const providerCounts = new Map();
  const hasCollectionFilter = destination.type === 'games' || (destination.type === 'family' && Boolean(category));
  const collectionCandidates = new Set();
  const count = (counts, id) => counts.set(id, (counts.get(id) || 0) + 1);
  // Each selector counts games matching the query and the other selectors.
  // This leaves a way to switch or clear a selection even for an empty link.
  for (const game of collection) {
    const score = search.score(game);
    if (score === null) continue;
    const gameFamily = familyByGame.get(game.id);
    const matchesFamily = !family || gameFamily === family.id;
    const matchesCategory = !categoryGames || categoryGames.has(game.id);
    const matchesProvider = !route.providerId || game.providerId === route.providerId;
    if (matchesCategory && matchesProvider && gameFamily) count(familyCounts, gameFamily);
    if (matchesFamily && matchesCategory) count(providerCounts, game.providerId);
    if (matchesFamily && matchesProvider) {
      if (hasCollectionFilter) collectionCandidates.add(game.id);
      if (matchesCategory) scores.set(game.id, score);
    }
  }
  const gameTypeFacets = GAME_FAMILY_DEFINITIONS.filter(item => familyCounts.has(item.id) || item.id === family?.id)
    .map(({ id, title }) => ({ id, title, count: familyCounts.get(id) || 0 }));
  const providerFacets = PROVIDERS.filter(item => providerCounts.has(item.id) || item.id === route.providerId)
    .map(({ id, name }) => ({ id, name, count: providerCounts.get(id) || 0 }));
  if (route.providerId && !provider) {
    providerFacets.push({ id: route.providerId, name: route.providerId, count: 0 });
  }
  const collectionFacets = [];
  if (hasCollectionFilter) {
    const choices = getCatalogCollections();
    const withSelection = category && !choices.some(item => item.id === category.id) ? [...choices, category] : choices;
    for (const { id, title } of withSelection) {
      const count = getGamesForCategory(id).reduce((total, game) => total + Number(collectionCandidates.has(game.id)), 0);
      if (count || id === category?.id) collectionFacets.push({ id, title, count });
    }
  }
  const games = orderedCollection.filter(game => scores.has(game.id));
  const browseSorts = route.type === 'favorites' ? ['saved', 'added'] : route.type === 'recent-games' ? ['recent', 'added']
    : category?.id === 'new-arrivals' ? ['added', 'popular'] : ['featured', 'popular', 'added'];
  const allowedSorts = [...(search.active ? ['relevance'] : []), ...browseSorts, 'az', 'za'];
  const requestedSort = route.sort === 'newest' ? 'added' : route.sort;
  const sort = allowedSorts.includes(requestedSort) ? requestedSort : allowedSorts[0];
  let noPopularityData = false;
  if (sort === 'popular') {
    const plays = popularityScores || getPopularityScores();
    games.sort((a, b) => {
      const left = plays.get(a.id) || 0, right = plays.get(b.id) || 0;
      return right - left || (left ? byName(a, b) || a.id.localeCompare(b.id) : 0);
    });
    noPopularityData = games.length > 0 && !plays.has(games[0].id);
  }
  if (sort === 'relevance') games.sort((a, b) => scores.get(a.id) - scores.get(b.id));
  if (sort === 'az') games.sort(byName);
  if (sort === 'za') games.sort((a, b) => byName(b, a));
  if (sort === 'added') games.sort((a, b) =>
    (additionRanks.get(a.id) ?? additionRanks.size) - (additionRanks.get(b.id) ?? additionRanks.size));
  return { ...destination, collectionTitle: (category || family)?.title, collectionFacets, noPopularityData,
    games, provider, gameTypeFacets, providerFacets, query, sort, allowedSorts, gameTypeId: family?.id || '', categoryId: category?.id || '',
    ...(route.type === 'favorites' ? { savedCount: collection.length } : route.type === 'recent-games' ? { recentCount: collection.length } : {}) };
}

export function pageSlice(items, limit = PAGE_SIZE, start = 0) {
  const visible = items.slice(start, limit);
  return { visible, total: items.length, hasMore: start + visible.length < items.length };
}
