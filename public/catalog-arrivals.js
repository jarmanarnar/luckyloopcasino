// Catalog commit d50dcc7 first added these 126 games on November 23, 2026.
// Other games restored in that update already belonged to earlier catalogs.
const novemberImport = new Set([
  'relax-money-train-5', 'relax-money-train-4', 'relax-temple-tumble', 'relax-book-of-99',
  'relax-beast-mode', 'relax-iron-bank', 'relax-money-plane', 'relax-money-train-3',
  'relax-money-train-2', 'relax-book-of-power', 'relax-bill-coin', 'relax-iron-bank-2',
  'relax-net-gains', 'relax-banana-town', 'relax-bill-coin-2', 'relax-nuclear-tumble',
  'relax-ancient-tumble', 'relax-immortal-5', 'relax-templar-tumble', 'relax-snake-arena',
  'relax-tnt-tumble', 'relax-money-train', 'relax-dead-man-s-trail', 'relax-joker-split',
  'relax-wild-chapo-2', 'relax-space-miners', 'relax-santa-s-stack', 'relax-epic-joker',
  'relax-money-cart-4', 'relax-sloth-tumble', 'relax-hex', 'relax-beast-gains',
  'relax-hellcatraz', 'relax-wild-yield', 'relax-money-cart-2', 'relax-kraken-s-cove',
  'relax-midnight-marauder', 'relax-top-dawg', 'relax-treasure-tumble', 'relax-wild-chapo',
  'relax-marching-legions', 'relax-snake-arena-2', 'relax-the-great-pigsby-megaways', 'relax-bone-raiders',
  'relax-cluster-tumble', 'relax-volatile-vikings', 'relax-money-cart', 'relax-mega-flip',
  'relax-kluster-krystals-megaclusters', 'relax-cloudforge', 'relax-epic-dreams', 'relax-mega-heist',
  'relax-dead-riders-trail', 'relax-money-cart-3', 'relax-napoleon-vs-rabbits', 'relax-torii-tumble',
  'relax-horror-hotel', 'relax-midnight-marauder-clusterbreaker', 'relax-chip-spin', 'relax-ramses-revenge',
  'relax-tower-tumble', 'relax-conquer-babylon', 'relax-it-s-time', 'relax-tiger-shrine',
  'relax-atlantis-crush', 'relax-necromancer-s-gate', 'relax-pharaoh-s-last-wish', 'relax-agroculture',
  'relax-guitar-quest', 'relax-wild-hike', 'relax-bonsai-dragon-blitz', 'relax-multiplier-odyssey',
  'relax-helios-fury', 'relax-la-fiesta', 'relax-powerspin', 'relax-titan-strike',
  'relax-glyph-of-gods', 'relax-plunderland', 'relax-curse-of-the-mummies', 'relax-bounty-county',
  'relax-aura-god', 'relax-nugget-ridge', 'relax-shark-wash', 'relax-cash-in-transit',
  'relax-dragons-awakening', 'relax-hot-rod-racers', 'relax-the-great-pigsby', 'relax-aussies-vs-emus',
  'relax-money-sleigh', 'relax-emerald-s-infinity-reels', 'relax-frank-s-diner', 'relax-lure-of-fortune',
  'relax-bacon-bankroll', 'relax-mega-mine', 'relax-tiger-kingdom-infinity-reels', 'relax-mega-masks',
  'relax-zombie-circus', 'relax-king-of-kings', 'relax-let-s-get-ready-to-rumble', 'relax-ignite-the-night',
  'relax-blender-blitz', 'relax-hazakura-ways', 'relax-caveman-bob', 'relax-purrrminator',
  'relax-sweetopia-royale', 'relax-troll-s-gold', 'relax-heroes-gathering', 'relax-st-louis-1904',
  'relax-sails-of-fortune', 'relax-fang-s-inferno', 'relax-winter-champions', 'relax-feather-fury',
  'relax-firewins-factory', 'relax-wildchemy', 'relax-deep-descent', 'relax-frequent-flyer',
  'relax-erik-the-red', 'relax-jumbo-juicy', 'relax-the-tumbles', 'relax-camelot-cash',
  'relax-masked-treasures', 'relax-giants-sheep', 'relax-spirit-of-the-beast', 'relax-sultan-spins',
  'relax-freaked-out-fish', 'relax-quackin-reels',
]);
const importedAt = Date.parse('2026-11-23T16:29:02+02:00');

export function getCatalogAddedAt(game) {
  if (!game.catalogAddedAt) return novemberImport.has(game.id) ? importedAt : null;
  const timestamp = Date.parse(game.catalogAddedAt);
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function getDatedCatalogGames(games) {
  const dated = [];
  for (const game of games) {
    const added = getCatalogAddedAt(game);
    if (added !== null) dated.push({ game, added });
  }
  // Imports often share a timestamp. Preserve their catalog order in both the
  // bounded collection and the full catalog's Recently added ordering.
  dated.sort((a, b) => b.added - a.added);
  return dated.map(entry => entry.game);
}

export function getNewArrivalGames(games) {
  return getDatedCatalogGames(games).slice(0, 35);
}
