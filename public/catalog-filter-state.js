import { GAME_FAMILIES, SLOT_THEMES } from './collections.js';
import { getCatalogPage } from './catalog-page-model.js';

const gameTypeIds = new Set(GAME_FAMILIES.map(family => family.id));
const legacyThemeIds = new Set(SLOT_THEMES.map(theme => theme.id));

function copyCollectionScope(route) {
  const next = { ...route };
  // Older callers used categoryId for game families. Separate that field from
  // named collections before changing or clearing the selected family.
  if (gameTypeIds.has(next.categoryId)) {
    next.gameTypeId ||= next.categoryId;
    delete next.categoryId;
  }
  // Keep a legacy theme effective even when filtering for a non-slot type.
  if (!next.categoryId && legacyThemeIds.has(next.themeId)) next.categoryId = next.themeId;
  if (next.type === 'category' && !next.categoryId) next.type = next.gameTypeId ? 'family' : 'games';
  return next;
}

// A dropdown narrows its current destination; it does not silently remove a
// named collection, provider or personal-library constraint to find results.
export function changeCatalogGameType(route, gameTypeId, { favoriteIds = [], history = [] } = {}) {
  const selectedType = gameTypeId === 'all' ? '' : gameTypeId || '';
  if (selectedType && !gameTypeIds.has(selectedType)) return { ...route };

  const next = copyCollectionScope(route);
  if (next.type === 'family') return next;
  delete next.gameTypeId;
  if (selectedType) next.gameTypeId = selectedType;
  if (next.sort && !getCatalogPage(next, { favoriteIds, history }).allowedSorts?.includes(next.sort)) delete next.sort;
  return next;
}

export function resetCatalogFilters(route, { preserveQuery = false } = {}) {
  const next = copyCollectionScope(route);
  if (!preserveQuery) delete next.query;
  if (next.type !== 'family') delete next.gameTypeId;
  delete next.sort;
  if (['games', 'family', 'search'].includes(next.type)) {
    delete next.categoryId;
    delete next.themeId;
  }
  if (next.type !== 'provider') delete next.providerId;
  return next;
}
