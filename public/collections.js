import { GAMES } from './catalog.js';
import { GAME_TYPES, getGameTypeId, isTableGame } from './game-types.js';
import { GAME_RELEASES } from './game-releases.js';
import { THEME_GAME_IDS, HACKSAW_CARD_GAME_IDS } from './collection-picks.js';
import { createMerchandising, getNewArrivalGames } from './merchandising.js';
export { GAME_RELEASES, RELEASES_VERIFIED_ON } from './game-releases.js';

// Fixed game formats are independent from the editorial collections below.
export const GAME_FAMILY_DEFINITIONS = [
  { id: 'slots', title: 'Slots', description: 'Browse the slot games in the catalog.' },
  { id: 'table', title: 'Table Games', description: 'Roulette, blackjack, baccarat, poker and card games.' },
  { id: 'scratchcards', title: 'Scratchcards', description: 'Scratch and reveal games from the catalog.' },
  { id: 'tap', title: 'Tap Games', description: 'Tapcards and tap-and-reveal games.' },
  // Retain the existing route ID so saved links and filters continue to work.
  { id: 'arcade', title: 'Casual Games', description: 'Plinko, Mines, Crash, dice, wheel, fishing and other casual games.' },
];

// Keep old links and exact formats available without adding sparse collections
// to the shared lobby/category selector registry.
export const LEGACY_CATEGORIES = [
  { id: 'scratch-tap', title: 'Scratch & Tap', description: 'Scratchcards, Tapcards and tap-and-reveal games.' },
  { id: 'picks', title: 'Editor’s Favorites', description: 'A handpicked selection for you to try and review.' },
  { id: 'instant-games', title: 'Instant Games', description: 'Instant and crash games from the provider catalog.' },
  { id: 'adventure', title: 'Adventure', description: 'Explore temples, jungles, pirates and treasure.' },
  { id: 'spooky', title: 'Spooky Spins', description: 'A handpicked collection of ghosts, witches and spooky themes.' },
  { id: 'jackpot', title: 'Jackpot Picks', description: 'Demo titles from the Jackpot collection.' },
  ...GAME_TYPES,
];

// Known release dates retain per-game source provenance; unknown dates stay unknown.
export function getGameReleaseDate(gameOrId) {
  return GAME_RELEASES[typeof gameOrId === 'string' ? gameOrId : gameOrId?.id]?.date || '';
}

// Candidate picks for the user's own review, not a responsiveness whitelist.
// Nip Tuck stays first as the previously confirmed choice.
const PICK_IDS = [
  'niptuck000000000',
  'bloodsuckerstapa',
  'freakshowrevelat',
  'ouija00000000000',
  'SanQuentin',
  'bonanzatacardsv1',
  'starbursttaparoo',
  'gopnik0000000000',
  'gonzosqumegaways',
  'monopolymneyv196',
  'cashvolttaparoo0',
  'SixFeetUnder',
  'extrachilrdsv186',
  'gonzosquesttapar',
];
const picks = new Set(PICK_IDS);

// Keep this list explicit: a title containing "blood" alone is not enough
// to infer a Halloween theme (e.g. Blood Diamond and Tanked are excluded).
const SPOOKY_IDS = new Set([
  'ouija00000000000', 'bloodsuckerstapa',
  'spookycarnival00', 'transylvanianigh', 'bloodsuckersmega',
  'draculaawakening', 'luckyhalloween00',
  'freakshowrevelat', 'BookOfShadows',
]);
const cardGameIds = new Set(HACKSAW_CARD_GAME_IDS);

// Jackpot membership is based only on the official title naming Jackpot,
// not on a claim that a public demo participates in a funded jackpot pool.
const rules = {
  ...Object.fromEntries(GAME_TYPES.map(type => [type.id, game => getGameTypeId(game) === type.id])),
  table: game => isTableGame(game) || getGameTypeId(game) === 'video-poker' || cardGameIds.has(game.id),
  arcade: game => ['instant-win', 'crash'].includes(getGameTypeId(game)) && !cardGameIds.has(game.id),
  'scratch-tap': game => ['scratchcards', 'tap'].includes(getGameTypeId(game)),
  'instant-games': game => ['instant-win', 'crash'].includes(getGameTypeId(game)),
  picks: game => picks.has(game.id),
  jackpot: game => /\bjackpots?\b/i.test(game.title),
  adventure: game => /gonzo|gonzita|pirate|treasure|jungle|temple|pyramid|aztec|atlantis|tomb of|dungeon quest/i.test(game.title),
  spooky: game => SPOOKY_IDS.has(game.id),
};

const gamesById = new Map(GAMES.map(game => [game.id, game]));
const gamesForIds = ids => ids.map(id => gamesById.get(id)).filter(Boolean);

// Collection metadata also keeps existing direct links available. The lobby
// chooses its featured collections separately from the fixed game types.
export const CATEGORIES = [
  { id: 'megaways', title: 'Megaways', description: 'Explore the Megaways collection.', games: GAMES.filter(game => /\bmegaways\b/i.test(game.title)) },
  { id: 'wild-west', title: 'Wild West', description: 'Outlaws, saloons and frontier adventures.', games: gamesForIds(THEME_GAME_IDS['wild-west']) },
  { id: 'gold-rush', title: 'Gold Rush', description: 'Gold, treasure and mining-themed games.', games: gamesForIds(THEME_GAME_IDS['gold-rush']) },
  { id: 'egypt', title: 'Egyptian Treasures', description: 'Pharaohs, pyramids and ancient Egyptian treasures.', games: gamesForIds(THEME_GAME_IDS.egypt) },
  { id: 'asian', title: 'Asian Fortune', description: 'Explore games inspired by Asian settings and legends.', games: gamesForIds(THEME_GAME_IDS.asian) },
  { id: 'fruit', title: 'Fruit Games', description: 'Fruit-themed slots and tap games.', games: gamesForIds(THEME_GAME_IDS.fruit) },
];
export const FILTER_CATEGORIES = CATEGORIES;
// Compatibility exports for existing imports; these do not define a second
// taxonomy or separate copies of collection metadata.
export const SLOT_THEMES = CATEGORIES.filter(category => Object.hasOwn(THEME_GAME_IDS, category.id));
// Lobby navigation and shelves share this order. Add future featured collections
// here without making search depend on a growing list of themes.
const allCategories = [...GAME_FAMILY_DEFINITIONS, ...CATEGORIES,
  ...LEGACY_CATEGORIES.filter(category => ![...GAME_FAMILY_DEFINITIONS, ...CATEGORIES].some(item => item.id === category.id))];
const collections = new Map(allCategories.map(category => [category.id,
  category.games || (category.id === 'picks' ? gamesForIds(PICK_IDS) : GAMES.filter(rules[category.id])),
]));
const memberships = new Map([...collections].map(([id, games]) => [id, new Set(games.map(game => game.id))]));

// Keep empty formats addressable through existing links, but do not advertise
// them in navigation or filters until the visible catalog has games for them.
export const GAME_FAMILIES = GAME_FAMILY_DEFINITIONS.filter(family => collections.get(family.id).length > 0);
export const merchandising = createMerchandising({
  games: GAMES,
  families: GAME_FAMILIES.map(family => ({ ...family, games: collections.get(family.id) })),
  collections: CATEGORIES,
  topPickIds: PICK_IDS,
});

const arrivals = getNewArrivalGames(GAMES);
const familyIds = new Set(GAME_FAMILIES.map(family => family.id));
const layoutCategories = new Set(CATEGORIES.map(category => category.id));
const fixedCategories = allCategories.filter(category => !layoutCategories.has(category.id));
let layout = merchandising.read();
const rankedGames = new Map();
const alphabeticalGames = [...GAMES].sort((a, b) => a.title.localeCompare(b.title));
merchandising.subscribe(() => {
  layout = merchandising.read();
  rankedGames.clear();
});

export function getCatalogCollections() {
  return layout.collections;
}

export function getVisibleCatalogCollections() {
  const byId = new Map(layout.collections.map(collection => [collection.id, collection]));
  return layout.rows.filter(row => row.visible && byId.has(row.id)).map(row => byId.get(row.id));
}

export function getRecommendedGames() {
  if (!rankedGames.has('all')) {
    const pins = new Set(layout.featured.all);
    rankedGames.set('all', [...gamesForIds([...pins]), ...alphabeticalGames.filter(game => !pins.has(game.id))]);
  }
  return rankedGames.get('all');
}

export function getGamesForCategory(id) {
  if (id === 'all') return getRecommendedGames();
  if (id === 'new-arrivals') return arrivals;
  if (rankedGames.has(id)) return rankedGames.get(id);
  const base = collections.get(id) || [];
  const category = layout.collections.find(item => item.id === id);
  let games = base;
  if (familyIds.has(id)) {
    const pinned = new Set(layout.featured[id] || []);
    if (pinned.size) games = [...gamesForIds([...pinned]), ...base.filter(game => !pinned.has(game.id))];
  } else if (category?.kind === 'manual') {
    if (base.length !== category.gameIds.length || base.some((game, i) => game.id !== category.gameIds[i])) {
      games = gamesForIds(category.gameIds);
    }
  }
  rankedGames.set(id, games);
  return games;
}

export function getGameCategoryIds(game) {
  const fixed = fixedCategories.filter(category => memberships.get(category.id).has(game.id));
  const editable = layout.collections.filter(category => getGamesForCategory(category.id).some(item => item.id === game.id));
  return [...fixed, ...editable].map(category => category.id);
}

export function getLobbySections() {
  const sections = new Map([...GAME_FAMILIES, ...layout.collections,
    { id: 'popular', title: 'Popular' }, { id: 'providers', title: 'Game Providers' }]
    .map(section => [section.id, section]));
  return layout.rows.filter(row => row.visible).map(row => sections.get(row.id))
    .filter(section => section && (section.id === 'providers' ||
      (section.id === 'popular' ? GAMES : getGamesForCategory(section.id)).length));
}

// Snapshot of the initial game rows for callers that only inspect the default lobby.
export const LOBBY_SECTIONS = getLobbySections().filter(section => section.id !== 'providers');
