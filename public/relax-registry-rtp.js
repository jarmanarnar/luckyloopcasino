// Gamstat game pages identify the Relax edition, its declared RTP and each casino's listed build.
// The five Gamstat records have matching declarations and listings at four or more casinos.
const pages = 'https://gamstat.io/games/';

export const RELAX_REGISTRY_RTP = Object.freeze({
  'relax-cash-in-transit': { rtp: 96, rtpScope: 'database', rtpSource: pages + 'relax-gaming/cash-in-transit' },
  'relax-money-cart-4': { rtp: 96, rtpScope: 'database', rtpSource: pages + 'relax-gaming/money-cart-4' },
  'relax-nuclear-tumble': { rtp: 96.1, rtpScope: 'database', rtpSource: pages + 'relax-gaming/nuclear-tumble' },
  'relax-sultan-spins': { rtp: 96.1, rtpScope: 'database', rtpSource: pages + 'relax-gaming/sultan-spins' },
  'relax-the-tumbles': { rtp: 96.1, rtpScope: 'database', rtpSource: pages + 'relax/the-tumbles' },

  // Reports on specific reference editions, including checks of the in-game help.
  'relax-cloudforge': {
    // Also reported at https://slotslistings.com/slot/cloudforge/
    rtp: 96.1,
    rtpScope: 'database',
    rtpSource: 'https://europeangaming.eu/portal/press-releases/2026/10/08/215666/relax-gaming-cloudforge-slot/',
  },
  'relax-napoleon-vs-rabbits': {
    // Help v1.1.1 on napoleonvsrabbits. Svenska Spel independently lists 95.45%.
    rtp: 95.45,
    rtpScope: 'database',
    rtpSource: 'https://nzcasinoatlas.com/games/relax-gaming/napoleon-vs-rabbits/',
  },
  'relax-midnight-marauder-clusterbreaker': {
    // Also reported at https://slotslistings.com/slot/midnight-marauder-clusterbreaker/
    rtp: 96.1,
    rtpScope: 'database',
    rtpSource: 'https://slotbeats.com/developer/relax-gaming/midnight-marauder-clusterbreaker-relax-gaming/',
  },
  'relax-guitar-quest': {
    // The registry agrees with the accompanying figures in OLBG's interview
    // with Relax game product owner Oscar Persson, and applies to the base edition.
    rtp: 96.1,
    rtpScope: 'database',
    rtpSource: 'https://www.casinotop.com/us/slots/game/guitar-quest/',
  },

  // The Atlas guides identify the base-game build. HZURA lists its distributor edition.
  'relax-curse-of-the-mummies': Object.freeze({
    rtp: 95.96,
    rtpScope: 'database',
    rtpSource: 'https://nzcasinoatlas.com/games/relax-gaming/curse-of-the-mummies/'
  }),
  'relax-st-louis-1904': Object.freeze({
    rtp: 95.92,
    rtpScope: 'database',
    rtpSource: 'https://nzcasinoatlas.com/games/relax-gaming/st-louis-1904/'
  }),
  'relax-fang-s-inferno': Object.freeze({
    rtp: 94,
    rtpScope: 'distributor',
    rtpSource: 'https://www.hzura.com/games/RLX-fangsinferno'
  }),
  'relax-quackin-reels': Object.freeze({
    rtp: 94,
    rtpScope: 'distributor',
    rtpSource: 'https://www.hzura.com/games/RLX-quackinreels'
  }),
});
