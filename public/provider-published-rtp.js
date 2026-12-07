// Each game's scope identifies whether its RTP comes from the studio, a distributor or a database.
import { THREE_OAKS_RTP } from './three-oaks-rtp.js';
import { RELAX_REGISTRY_RTP } from './relax-registry-rtp.js';
import { RELAX_REVIEW_RTP } from './relax-review-rtp.js';

// Exact studio and edition matches from slot.report, licensed CC BY 4.0.
// Attribution and revision are in SLOT-DATA-LICENSE.txt.
const SLOT_DATASET = 'https://huggingface.co/datasets/slreport/slot-database';

export const PROVIDER_PUBLISHED_RTP = Object.freeze({
  ...RELAX_REVIEW_RTP,
  ...RELAX_REGISTRY_RTP,
  ...THREE_OAKS_RTP,
  "relax-money-cart-3": {
    rtp: 96,
    rtpScope: 'published',
    rtpSource: 'https://www.relax-gaming.com/news/2023/04/relax-continues-money-cart-success-with-its-latest-uk-release-money-cart-3',
  },
  "relax-beast-gains": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-bill-coin": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-blender-blitz": { rtp: 96.16, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-book-of-power": { rtp: 96.11, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-bounty-county": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-chip-spin": {
    rtp: 96.36,
    rtpScope: 'published',
    rtpSource: 'https://clientzone.betconstruct.com/media/download/k9k7ty/RG_Chip_Spin_GameSheet%281%29.pdf#page=1',
  },
  "relax-conquer-babylon": { rtp: 96.5, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-dead-man-s-trail": { rtp: 96.29, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-dead-riders-trail": { rtp: 96.2, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-deep-descent": { rtp: 95, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-frank-s-diner": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-glyph-of-gods": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-hazakura-ways": { rtp: 96.29, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-hex": { rtp: 96.43, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-hot-rod-racers": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-immortal-5": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-iron-bank-2": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-kraken-s-cove": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-lure-of-fortune": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-mega-heist": { rtp: 96.19, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-mega-mine": { rtp: 96.15, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-midnight-marauder": { rtp: 96.19, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-money-cart-2": { rtp: 98, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-money-train-3": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-money-train-4": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-necromancer-s-gate": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-pharaoh-s-last-wish": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-purrrminator": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-sloth-tumble": { rtp: 96.11, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-snake-arena-2": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-space-miners": { rtp: 96.47, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-spirit-of-the-beast": { rtp: 96.52, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-sweetopia-royale": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-the-great-pigsby-megaways": { rtp: 96.26, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-titan-strike": { rtp: 96.09, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-torii-tumble": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-troll-s-gold": { rtp: 96.36, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-volatile-vikings": { rtp: 96.44, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-wild-chapo-2": { rtp: 96.1, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-wild-hike": { rtp: 96.09, rtpScope: 'database', rtpSource: SLOT_DATASET },
  "relax-it-s-time": {
    "rtp": 96.74,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/its-time/"
  },
  "relax-let-s-get-ready-to-rumble": {
    "rtp": 96.13,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/lets-get-ready-to-rumble/"
  },
  "relax-ramses-revenge": {
    "rtp": 96.15,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/ramses-revenge/"
  },
  "relax-emerald-s-infinity-reels": {
    "rtp": 96.6,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/emeralds-infinity-reels/"
  },
  "relax-caveman-bob": {
    "rtpRange": [
      96.49,
      96.5
    ],
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/caveman-bob/"
  },
  "relax-mega-masks": {
    "rtpRange": [
      96.21,
      96.41
    ],
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/mega-masks/"
  },
  "relax-cluster-tumble": {
    "rtpRange": [
      96.4,
      96.57
    ],
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/cluster-tumble/"
  },
  "relax-aura-god": {
    "rtp": 96.1,
    "rtpScope": "database",
    "rtpSource": "https://www.slotindex.io/slots/aura-god"
  },
  "relax-ancient-tumble": {
    "rtp": 96.5,
    "rtpScope": "database",
    "rtpSource": "https://www.slotindex.io/slots/ancient-tumble"
  },
  "avatarux-10-power-joker": {
    "rtpVariants": [
      96,
      93.97,
      90.32
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/10-power-joker/"
  },
  "avatarux-20-power-joker": {
    "rtpVariants": [
      96.2,
      94,
      90.6
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/20-power-poker/"
  },
  "avatarux-3-builder-piggies": {
    "rtpVariants": [
      95.74,
      94.13,
      90.23,
      96.16,
      94.26,
      90.35
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/3-builder-piggies/"
  },
  "avatarux-3-chili-charms": {
    "rtpVariants": [
      96.2,
      94.2,
      90.7
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/3-chili-charms/"
  },
  "avatarux-3-jungle-beats": {
    "rtpVariants": [
      95.77,
      93.98,
      90.31
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/3-jungles-beats/"
  },
  "avatarux-3-power-bears": {
    "rtpVariants": [
      95.99,
      94.05,
      90.48
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/3-power-bears/"
  },
  "avatarux-3-rockin-penguins": {
    "rtpVariants": [
      95.77,
      93.98,
      90.31
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/3-rockin-penguins/"
  },
  "avatarux-40-power-joker": {
    "rtpVariants": [
      96.73,
      94.41,
      90.16
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/40-power-joker/"
  },
  "avatarux-5-power-joker": {
    "rtpVariants": [
      96.14,
      94.19,
      90.79
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/5-power-joker/"
  },
  "avatarux-big-catch-xmas": {
    "rtpVariants": [
      95,
      94,
      90
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/big-catch-xmas/"
  },
  "avatarux-blessings-of-caishen": {
    "rtpVariants": [
      96.02,
      94.1,
      90.45
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/blessings-of-caishen/"
  },
  "avatarux-blondes-and-beers": {
    "rtpVariants": [
      95.99,
      94.05,
      90.48
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/blondes-beers/"
  },
  "avatarux-corpse-cart": {
    "rtpVariants": [
      96.07,
      94.05,
      90.53
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/corpse-cart/"
  },
  "avatarux-crazy-mart-bonanza": {
    "rtpVariants": [
      96.16,
      94.06,
      90.94
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/crazy-mart-bonanza/"
  },
  "avatarux-crypto-bro": {
    "rtpVariants": [
      96,
      94,
      90.5
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/crypto-bro/"
  },
  "avatarux-crypto-crown-10": {
    "rtpVariants": [
      96,
      93.98,
      90.32
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/crypto-crown-10/"
  },
  "avatarux-crypto-crown-20": {
    "rtpVariants": [
      96.18,
      94.07,
      90.57
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/crypto-crown-20/"
  },
  "avatarux-crypto-crown-5": {
    "rtpVariants": [
      96.14,
      94.19,
      90.79
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/crypto-crown-5/"
  },
  "avatarux-depths-of-fortune-2": {
    "rtpVariants": [
      96.1,
      94.1,
      90.6
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/depths-of-fortune-2/"
  },
  "avatarux-dyna-mule": {
    "rtpVariants": [
      95.97,
      93.92,
      90.34
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/dyna-mule/"
  },
  "avatarux-fruitillionaire": {
    "rtpVariants": [
      96,
      94,
      90
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/fruitillionaire/"
  },
  "avatarux-monkey-pop-2": {
    "rtpVariants": [
      96,
      94,
      90
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/monkeypop-2/"
  },
  "avatarux-piggy-pop-grand-affair-2": {
    "rtpVariants": [
      96.1,
      94.03,
      90.52
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/piggy-pop-grand-affair-2/"
  },
  "avatarux-pots-of-power-dragons-blessing": {
    "rtpVariants": [
      96.07,
      94.03,
      90.52
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/pots-of-power-dragons-blessing/"
  },
  "avatarux-pots-of-power-mummys-treasure": {
    "rtpVariants": [
      96.1,
      94.09,
      90.56
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/pots-of-power-mummys-treasure/"
  },
  "avatarux-pots-of-power-zeus": {
    "rtpVariants": [
      96.1,
      94.09,
      90.56
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/pots-of-power-zeus/"
  },
  "avatarux-prince-of-purrwood": {
    "rtpVariants": [
      96.13,
      93.89,
      90.55
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/prince-of-purrwood/"
  },
  "avatarux-spinfection": {
    "rtpVariants": [
      96,
      94,
      90.5
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/spinfection/"
  },
  "avatarux-tempting-treats": {
    "rtpVariants": [
      96.16,
      94.06,
      90.94
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/tempting-treats/"
  },
  "avatarux-triple-gobble-wobble": {
    "rtpVariants": [
      95.77,
      93.98,
      90.31
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/triple-gobble-wobble/"
  },
  "avatarux-volcanic-loot": {
    "rtpVariants": [
      96.04,
      94.08,
      90.34
    ],
    "rtpScope": "published",
    "rtpSource": "https://avatarux.com/games/volcanic-loot/"
  },
  "bgaming-rocket-dice-xy": {
    "rtpRange": [
      97.92,
      98.33
    ],
    "rtpScope": "published",
    "rtpSource": "https://rules.bgaming-network.com/en/RocketDiceXY.html"
  },
  "gamzix-piggy-vault": {
    "rtpRange": [
      95,
      96
    ],
    "rtpScope": "published",
    "rtpSource": "https://gamzix.com/games/piggy-vault/"
  },
  "relax-beast-mode": {
    "rtp": 96.32,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/beast-mode/"
  },
  "relax-book-of-99": {
    "rtp": 99,
    "rtpScope": "published",
    "rtpSource": "https://www.relax-gaming.com/news/2021/05/relax-gaming-rewrites-the-genre-with-book-of-99"
  },
  "relax-dragons-awakening": {
    "rtp": 96.96,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/dragons-awakening/"
  },
  "relax-epic-joker": {
    "rtp": 97,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/epic-joker/"
  },
  "relax-erik-the-red": {
    "rtp": 96.95,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/erik-the-red/"
  },
  "relax-frequent-flyer": {
    "rtp": 96.14,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/frequent-flyer/"
  },
  "relax-helios-fury": {
    "rtp": 96.27,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/helios-fury/"
  },
  "relax-hellcatraz": {
    "rtp": 96.46,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/hellcatraz/"
  },
  "relax-heroes-gathering": {
    "rtp": 96.25,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/heroes-gathering/"
  },
  "relax-ignite-the-night": {
    "rtp": 96.39,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/ignite-the-night/"
  },
  "relax-iron-bank": {
    "rtp": 96.2,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/iron-bank/"
  },
  "relax-king-of-kings": {
    "rtp": 96.25,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/king-of-kings/"
  },
  "relax-kluster-krystals-megaclusters": {
    "rtp": 96.49,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/kluster-krystals-megaclusters/"
  },
  "relax-la-fiesta": {
    "rtp": 96.19,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/la-fiesta/"
  },
  "relax-marching-legions": {
    "rtp": 98.12,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/marching-legions/"
  },
  "relax-mega-flip": {
    "rtp": 96.2,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/mega-flip/"
  },
  "relax-money-cart": {
    "rtp": 98,
    "rtpScope": "published",
    "rtpSource": "https://www.relax-gaming.com/products/casino/moneycart"
  },
  "relax-money-train": {
    "rtp": 96.2,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/money-train/"
  },
  "relax-money-train-2": {
    "rtp": 96.4,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/money-train-2/"
  },
  "relax-multiplier-odyssey": {
    "rtp": 96.5,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/multiplier-odyssey/"
  },
  "relax-net-gains": {
    "rtp": 96.1,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/net-gains/"
  },
  "relax-powerspin": {
    "rtp": 96.84,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/powerspin/"
  },
  "relax-sails-of-fortune": {
    "rtp": 96.17,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/sails-of-fortune/"
  },
  "relax-snake-arena": {
    "rtp": 96.25,
    "rtpScope": "published",
    "rtpSource": "https://www.relax-gaming.com/products/casino/snakearena"
  },
  "relax-templar-tumble": {
    "rtp": 96.25,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/templar-tumble/"
  },
  "relax-temple-tumble": {
    "rtp": 96.25,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/temple-tumble/"
  },
  "relax-the-great-pigsby": {
    "rtp": 96.55,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/the-great-pigsby/"
  },
  "relax-tnt-tumble": {
    "rtp": 96.11,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/tnt-tumble/"
  },
  "relax-top-dawg": {
    "rtp": 96.1,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/top-dawg/"
  },
  "relax-tower-tumble": {
    "rtp": 96.11,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/tower-tumble/"
  },
  "relax-wild-chapo": {
    "rtp": 96.36,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/wild-chapo/"
  },
  "relax-wild-yield": {
    "rtp": 96.12,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/wild-yield/"
  },
  "relax-wildchemy": {
    "rtp": 96.02,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/wildchemy/"
  },
  "relax-zombie-circus": {
    "rtp": 96.92,
    "rtpScope": "distributor",
    "rtpSource": "https://www.softgamings.com/sg-games/relaxgaming-any/zombie-circus/"
  }
});
