// Each guide identifies the precise provider game ID and dated or versioned help.
// Figures refer to the named demo build's base game.
const checkedGames = [
  // agroculture, v1.0.5. Corroborated by https://slotcatalog.com/en/slots/agroculture
  ['agroculture', 96.1],
  // atlantiscrush, v1.0.2. Corroborated by https://slotcatalog.com/en/slots/atlantis-crush
  ['atlantis-crush', 96.09],
  // aussiesvsemus, v1.1.1. Corroborated by https://eiislots.com/en/game/relax-gaming/aussies-vs-emus
  ['aussies-vs-emus', 96.1],
  // baconbankroll, v1.0.1. Corroborated by https://slotcatalog.com/en/slots/bacon-bankroll
  ['bacon-bankroll', 96.22],
  // bananatown, v1.0.8. Corroborated by https://slotcatalog.com/en/slots/Banana-Town
  ['banana-town', 96.12],
  // billandcoin2, v1.0.9. Corroborated by https://slotcatalog.com/en/slots/bill-coin-2-mummy-mischief
  ['bill-coin-2', 96.1],
  // boneraiders, v1.0.4. Corroborated by https://slotcatalog.com/en/slots/bone-raiders
  ['bone-raiders', 96.1],
  // bonsaidragonblitz, v1.0.3. Corroborated by https://slotbeats.com/developer/relax-gaming/bonsai-dragon-blitz-relax-gaming/
  ['bonsai-dragon-blitz', 96.1],
  // camelotcash, v1.0.2. Corroborated by https://slotcatalog.com/en/slots/camelot-cash
  ['camelot-cash', 96.1],
  // epicdreams, v1.0.1. Corroborated by https://slotcatalog.com/en/slots/Epic-Dreams
  ['epic-dreams', 96.1],
  // featherfury, v1.0.1. Corroborated by https://slotcatalog.com/en/slots/feather-fury
  ['feather-fury', 96.1],
  // firewinsfactory, v1.0.5. Corroborated by https://slotcatalog.com/en/slots/Firewins-Factory
  ['firewins-factory', 96.19],
  // freakedoutfish, v1.1.3. Corroborated by https://gambgenius.com/slots/freaked-out-fish/
  ['freaked-out-fish', 96.02],
  // giantsandsheep, v1.0.2. Corroborated by https://slotcatalog.com/en/slots/giants-and-sheep
  ['giants-sheep', 96.1],
  // horrorhotel, v1.0.5. Corroborated by https://slotcatalog.com/en/slots/Horror-Hotel
  ['horror-hotel', 96.17],
  // jokersplit, v1.0.5. Corroborated by https://slotcatalog.com/el/slots/Joker-Split
  ['joker-split', 96.1],
  // jumbojuicy, v1.0.7. Corroborated by https://www.olbg.com/slots/games/jumbo-juicy
  ['jumbo-juicy', 96.06],
  // maskedtreasures, v1.0.9. Corroborated by https://slotcatalog.com/en/slots/masked-treasures
  ['masked-treasures', 96.23],
  // moneyplane, v1.0.5. Corroborated by https://slotcatalog.com/en/slots/money-plane
  ['money-plane', 97],
  // moneysleigh, v1.0.2. Corroborated by https://slotcatalog.com/en/slots/money-sleigh
  ['money-sleigh', 96],
  // moneytrain5, v1.0.7. Corroborated by https://slotcatalog.com/en/slots/money-train-5
  ['money-train-5', 96.1],
  // nuggetridge, v1.0.5. Corroborated by https://slotcatalog.com/en/slots/nugget-ridge
  ['nugget-ridge', 96.36],
  // plunderland, v2.0.5. Corroborated by https://slotcatalog.com/en/slots/Plunderland
  ['plunderland', 96.43],
  // santasstack, v2.0.3. Corroborated by https://slotcatalog.com/en/slots/Santa-s-Stack
  ['santa-s-stack', 96.27],
  // sharkwash, v1.0.6. Corroborated by https://slotcatalog.com/en/slots/Shark-Wash
  ['shark-wash', 96.06],
  // tigerkingdom, v1.0.6. Corroborated by https://slotcatalog.com/en/slots/Tiger-Kingdom-Infinity-Reels
  ['tiger-kingdom-infinity-reels', 96.23],
  // tigershrine, v1.0.2. Corroborated by https://slotcatalog.com/en/slots/tiger-shrine
  ['tiger-shrine', 96.1],
  // treasuretumble, v1.0.10. Corroborated by https://gambgenius.com/slots/treasure-tumble/
  ['treasure-tumble', 96.1],
  // winterchampions, v1.0.0. Corroborated by https://slotcatalog.com/uk/slots/winter-champions
  ['winter-champions', 96.1],
];

export const RELAX_REVIEW_RTP = Object.freeze(Object.fromEntries(checkedGames.map(([slug, rtp]) => [
  `relax-${slug}`,
  { rtp, rtpScope: 'database', rtpSource: `https://nzcasinoatlas.com/games/relax-gaming/${slug}/` },
])));
