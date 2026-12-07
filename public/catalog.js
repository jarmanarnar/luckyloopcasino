// Reviewed public Playin catalog, including all 33 games restored by user request.
// Existing local game IDs and provider demo URLs are preserved.
import { HACKSAW_GAMES } from './hacksaw-games.js';
import { HACKSAW_GAME_DETAILS } from './hacksaw-game-metadata.js';
import { HACKSAW_PUBLISHED_RTP } from './hacksaw-published-rtp.js';
import { EVOLUTION_PUBLISHED_RTP } from './evolution-published-rtp.js';
import { PROVIDER_PUBLISHED_RTP } from './provider-published-rtp.js';
import { BGAMING_GAME_DETAILS } from './bgaming-game-metadata.js';
import { OTHER_GAME_DETAILS } from './provider-game-metadata.js';
import { BGAMING_GAMES } from './bgaming-games.js';
import { GAMZIX_GAMES } from './gamzix-games.js';
import { AVATARUX_GAMES } from './avatarux-games.js';
import { THREE_OAKS_GAMES } from './three-oaks-games.js';
import { RELAX_GAMES } from './relax-games.js';
import { GAME_ARTWORK } from './game-artwork.js';
import { getProviderDemoUrl } from './provider-demo-urls.js';
const PROVIDER_DEFINITIONS = [
  { id: 'relax', name: 'Relax Gaming' },
  {
    "id": "netent",
    "name": "NetEnt",
    "count": 233
  },
  {
    "id": "red-tiger",
    "name": "Red Tiger",
    "count": 355
  },
  {
    "id": "nolimit-city",
    "name": "Nolimit City",
    "count": 141
  },
  {
    "id": "big-time-gaming",
    "name": "Big Time Gaming",
    "count": 80
  },
  {
    "id": "taparoo",
    "name": "Taparoo",
    "count": 8
  },
  {
    "id": "sneaky-slots",
    "name": "Sneaky Slots",
    "count": 3
  },
  {
    "id": "hacksaw-gaming",
    "name": "Hacksaw Gaming",
    "count": HACKSAW_GAMES.length
  },
  {
    "id": "bgaming",
    "name": "BGaming",
    "count": BGAMING_GAMES.length
  },
  {
    "id": "gamzix",
    "name": "Gamzix",
    "count": GAMZIX_GAMES.length
  },
  {
    "id": "avatarux",
    "name": "AvatarUX",
    "count": AVATARUX_GAMES.length
  },
  {
    "id": "3-oaks",
    "name": "3 Oaks Gaming",
    "count": THREE_OAKS_GAMES.length
  }
];

export const ALL_GAMES = [
  {
    "id": "nunchucksr96f100",
    "title": "Nunchucks",
    "url": "https://playin.com/embed/v1/demo/nunchucksr96f100",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "ouija00000000000",
    "title": "Ouija",
    "url": "https://playin.com/embed/v1/demo/ouija00000000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "SixFeetUnder",
    "title": "Six Feet Under",
    "url": "https://playin.com/embed/v1/demo/SixFeetUnder",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "monopolymneyv196",
    "title": "Monopoly Money",
    "url": "https://playin.com/embed/v1/demo/monopolymneyv196",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "gonzosquesttapar",
    "title": "Gonzo's Quest Tap-A-Roo",
    "url": "https://playin.com/embed/v1/demo/gonzosquesttapar",
    "providerId": "taparoo",
    "providerName": "Taparoo"
  },
  {
    "id": "gopnik0000000000",
    "title": "Gopnik",
    "url": "https://playin.com/embed/v1/demo/gopnik0000000000",
    "providerId": "sneaky-slots",
    "providerName": "Sneaky Slots"
  },
  {
    "id": "stevelarryandgog",
    "title": "Steve, Larry And Gogo",
    "url": "https://playin.com/embed/v1/demo/stevelarryandgog",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "GatorHunters2",
    "title": "Gator Hunters 2",
    "url": "https://playin.com/embed/v1/demo/GatorHunters2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "extrachillliv396",
    "title": "Extra Chilli More Chilli",
    "url": "https://playin.com/embed/v1/demo/extrachillliv396",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "bloodsuckerstapa",
    "title": "Blood Suckers Tap-A-Roo",
    "url": "https://playin.com/embed/v1/demo/bloodsuckerstapa",
    "providerId": "taparoo",
    "providerName": "Taparoo"
  },
  {
    "id": "freakshowrevelat",
    "title": "Freak Show Revelation",
    "url": "https://playin.com/embed/v1/demo/freakshowrevelat",
    "providerId": "sneaky-slots",
    "providerName": "Sneaky Slots"
  },
  {
    "id": "jackbeanstar96f1",
    "title": "Jack and the Beanstalk 2",
    "url": "https://playin.com/embed/v1/demo/jackbeanstar96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "powerpuff0000000",
    "title": "Power Puff",
    "url": "https://playin.com/embed/v1/demo/powerpuff0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DingDongDeath",
    "title": "Ding Dong Death",
    "url": "https://playin.com/embed/v1/demo/DingDongDeath",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "monsterquestv496",
    "title": "Monster Quest",
    "url": "https://playin.com/embed/v1/demo/monsterquestv496",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "starbursttaparoo",
    "title": "Starburst Tap-A-Roo",
    "url": "https://playin.com/embed/v1/demo/starbursttaparoo",
    "providerId": "taparoo",
    "providerName": "Taparoo"
  },
  {
    "id": "niptuck000000000",
    "title": "Nip Tuck",
    "url": "https://playin.com/embed/v1/demo/niptuck000000000",
    "providerId": "sneaky-slots",
    "providerName": "Sneaky Slots"
  },
  {
    "id": "cocksandrobbers0",
    "title": "Cocks and Robbers",
    "url": "https://playin.com/embed/v1/demo/cocksandrobbers0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DuckHunters2",
    "title": "Duck Hunters 2",
    "url": "https://playin.com/embed/v1/demo/DuckHunters2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "fruitmergotsv496",
    "title": "Fruit Merge Megapots",
    "url": "https://playin.com/embed/v1/demo/fruitmergotsv496",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "cashvolttaparoo0",
    "title": "Cash Volt Tap-A-Roo",
    "url": "https://playin.com/embed/v1/demo/cashvolttaparoo0",
    "providerId": "taparoo",
    "providerName": "Taparoo"
  },
  {
    "id": "stormfire0000000",
    "title": "Stormfire",
    "url": "https://playin.com/embed/v1/demo/stormfire0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Outsourced2",
    "title": "Outsourced 2 - Balkan Engineering",
    "url": "https://playin.com/embed/v1/demo/Outsourced2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "monopolymapotsv1",
    "title": "Monopoly Megapots",
    "url": "https://playin.com/embed/v1/demo/monopolymapotsv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "greatpyramidtapa",
    "title": "Great Pyramid Tap-A-Roo",
    "url": "https://playin.com/embed/v1/demo/greatpyramidtapa",
    "providerId": "taparoo",
    "providerName": "Taparoo"
  },
  {
    "id": "spicer96f1000000",
    "title": "Spice",
    "url": "https://playin.com/embed/v1/demo/spicer96f1000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "thorsrage2000000",
    "title": "Thor's Rage 2",
    "url": "https://playin.com/embed/v1/demo/thorsrage2000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "AirportSecurity",
    "title": "AFK Airport Security",
    "url": "https://playin.com/embed/v1/demo/AirportSecurity",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "millionaiapotsv1",
    "title": "Millionaire Megapots",
    "url": "https://playin.com/embed/v1/demo/millionaiapotsv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "rainbowjackpotst",
    "title": "Rainbow Jackpots Tap-A-Roo",
    "url": "https://playin.com/embed/v1/demo/rainbowjackpotst",
    "providerId": "taparoo",
    "providerName": "Taparoo"
  },
  {
    "id": "fruitshopgrr96f1",
    "title": "Fruit Shop Grand Re-Opening",
    "url": "https://playin.com/embed/v1/demo/fruitshopgrr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "discoinferno0000",
    "title": "Disco Inferno",
    "url": "https://playin.com/embed/v1/demo/discoinferno0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "SoakedBySeamen",
    "title": "Soaked By Seamen",
    "url": "https://playin.com/embed/v1/demo/SoakedBySeamen",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "monopolyrhhourv1",
    "title": "Monopoly Rush Hour",
    "url": "https://playin.com/embed/v1/demo/monopolyrhhourv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "dragonslucktapar",
    "title": "Dragon's Luck Tap-A-Roo",
    "url": "https://playin.com/embed/v1/demo/dragonslucktapar",
    "providerId": "taparoo",
    "providerName": "Taparoo"
  },
  {
    "id": "inandoutr96f1000",
    "title": "In and Out",
    "url": "https://playin.com/embed/v1/demo/inandoutr96f1000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bountycove000000",
    "title": "Bounty Cove",
    "url": "https://playin.com/embed/v1/demo/bountycove000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Tanked3",
    "title": "Tanked 3: First Blood 2",
    "url": "https://playin.com/embed/v1/demo/Tanked3",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "monopolydeluxev1",
    "title": "Monopoly Deluxe",
    "url": "https://playin.com/embed/v1/demo/monopolydeluxev1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "mysteryfruittapa",
    "title": "Mystery Fruit Tap-A-Roo",
    "url": "https://playin.com/embed/v1/demo/mysteryfruittapa",
    "providerId": "taparoo",
    "providerName": "Taparoo"
  },
  {
    "id": "777moneystrike00",
    "title": "777 Money Strike",
    "url": "https://playin.com/embed/v1/demo/777moneystrike00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TrueGrit2",
    "title": "True Grit Redemption 2",
    "url": "https://playin.com/embed/v1/demo/TrueGrit2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "monopolytsgen3v1",
    "title": "Monopoly Tapcards",
    "url": "https://playin.com/embed/v1/demo/monopolytsgen3v1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "divinegoldr96f10",
    "title": "Divine Fortune Gold",
    "url": "https://playin.com/embed/v1/demo/divinegoldr96f10",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "happycappy000000",
    "title": "Happy Cappy",
    "url": "https://playin.com/embed/v1/demo/happycappy000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TombstoneBegins",
    "title": "Tombstone Begins",
    "url": "https://playin.com/embed/v1/demo/TombstoneBegins",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "warlocksv1000000",
    "title": "Warlocks",
    "url": "https://playin.com/embed/v1/demo/warlocksv1000000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "golddiggercluste",
    "title": "Gold Digger Clusterbuster",
    "url": "https://playin.com/embed/v1/demo/golddiggercluste",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "SanQuentinManhunt",
    "title": "San Quentin Manhunt",
    "url": "https://playin.com/embed/v1/demo/SanQuentinManhunt",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "christmasapotsv1",
    "title": "Christmas Megapots",
    "url": "https://playin.com/embed/v1/demo/christmasapotsv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "godbreakerr96f10",
    "title": "Godbreaker",
    "url": "https://playin.com/embed/v1/demo/godbreakerr96f10",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "diamondblitz3000",
    "title": "Diamond Blitz 3",
    "url": "https://playin.com/embed/v1/demo/diamondblitz3000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "PunkRocker3",
    "title": "Punk Rocker 3",
    "url": "https://playin.com/embed/v1/demo/PunkRocker3",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "whiterabbit2v100",
    "title": "White Rabbit 2",
    "url": "https://playin.com/embed/v1/demo/whiterabbit2v100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "rabidrandygr96f1",
    "title": "Rabid Randy Gone Fishing",
    "url": "https://playin.com/embed/v1/demo/rabidrandygr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "hitthejungle0000",
    "title": "Hit The Jungle",
    "url": "https://playin.com/embed/v1/demo/hitthejungle0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "CatfishHunters",
    "title": "Catfish Hunters",
    "url": "https://playin.com/embed/v1/demo/CatfishHunters",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "castleoftrror2v1",
    "title": "Castle Of Terror 2",
    "url": "https://playin.com/embed/v1/demo/castleoftrror2v1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "pandagoesboom000",
    "title": "Panda Goes Boom",
    "url": "https://playin.com/embed/v1/demo/pandagoesboom000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TheCrypt2",
    "title": "The Crypt 2",
    "url": "https://playin.com/embed/v1/demo/TheCrypt2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "starclusters2v10",
    "title": "Star Clusters 2",
    "url": "https://playin.com/embed/v1/demo/starclusters2v10",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "flockmer96f10000",
    "title": "Flock Me",
    "url": "https://playin.com/embed/v1/demo/flockmer96f10000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dynamiterichesth",
    "title": "Dynamite Riches The Mother Lode",
    "url": "https://playin.com/embed/v1/demo/dynamiterichesth",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Supersized",
    "title": "Supersized",
    "url": "https://playin.com/embed/v1/demo/Supersized",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "extrachilrdsv186",
    "title": "Extra Chilli Tapcards",
    "url": "https://playin.com/embed/v1/demo/extrachilrdsv186",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "rabidrandydr96f1",
    "title": "Rabid Randy Dark Trails",
    "url": "https://playin.com/embed/v1/demo/rabidrandydr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "worldfootballfor",
    "title": "World Football Fortunes",
    "url": "https://playin.com/embed/v1/demo/worldfootballfor",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "GoldenShower",
    "title": "Golden Shower",
    "url": "https://playin.com/embed/v1/demo/GoldenShower",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "millionaicardsv1",
    "title": "Millionaire Tapcards",
    "url": "https://playin.com/embed/v1/demo/millionaicardsv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "jackpottrain0000",
    "title": "Jackpot Train",
    "url": "https://playin.com/embed/v1/demo/jackpottrain0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DuckHuntersHappyHour",
    "title": "Duck Hunters: Happy Hour",
    "url": "https://playin.com/embed/v1/demo/DuckHuntersHappyHour",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "bigbuckstcardsv1",
    "title": "Big Bucks Deluxe Tapcards",
    "url": "https://playin.com/embed/v1/demo/bigbuckstcardsv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "lokisdescendants",
    "title": "Loki's Descendants",
    "url": "https://playin.com/embed/v1/demo/lokisdescendants",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DasxBoot2",
    "title": "Das xBoot 2wei!",
    "url": "https://playin.com/embed/v1/demo/DasxBoot2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "bonanzatacardsv1",
    "title": "Bonanza Tapcards",
    "url": "https://playin.com/embed/v1/demo/bonanzatacardsv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "piggyriche3r96f1",
    "title": "Piggy Riches 3: Hog Heaven",
    "url": "https://playin.com/embed/v1/demo/piggyriche3r96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "aztectribute0000",
    "title": "Aztec Tribute",
    "url": "https://playin.com/embed/v1/demo/aztectribute0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "CrazyExGirlfriend",
    "title": "Crazy Ex-Girlfriend",
    "url": "https://playin.com/embed/v1/demo/CrazyExGirlfriend",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "crystaltowerv100",
    "title": "Crystal Towers",
    "url": "https://playin.com/embed/v1/demo/crystaltowerv100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "jackhammer4r96f1",
    "title": "Jack Hammer 4: Chasing the Dragon",
    "url": "https://playin.com/embed/v1/demo/jackhammer4r96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "sharkboss0000000",
    "title": "Shark Boss",
    "url": "https://playin.com/embed/v1/demo/sharkboss0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Bizarre",
    "title": "Bizarre",
    "url": "https://playin.com/embed/v1/demo/Bizarre",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "bigbucksdeluv100",
    "title": "Big Bucks Deluxe",
    "url": "https://playin.com/embed/v1/demo/bigbucksdeluv100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "reelrushxxxr96f1",
    "title": "Reel Rush XXXtreme",
    "url": "https://playin.com/embed/v1/demo/reelrushxxxr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "archdragonking00",
    "title": "Archdragon King",
    "url": "https://playin.com/embed/v1/demo/archdragonking00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Disorder",
    "title": "Disorder",
    "url": "https://playin.com/embed/v1/demo/Disorder",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "maxmegaways3v100",
    "title": "Max Megaways™ 3",
    "url": "https://playin.com/embed/v1/demo/maxmegaways3v100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "monopolymoneymag",
    "title": "MONOPOLY Money Magnate",
    "url": "https://playin.com/embed/v1/demo/monopolymoneymag",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BangkokHilton",
    "title": "Bangkok Hilton",
    "url": "https://playin.com/embed/v1/demo/BangkokHilton",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "burgersv10000000",
    "title": "Burgers",
    "url": "https://playin.com/embed/v1/demo/burgersv10000000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "goldeneggirs96f1",
    "title": "Golden Egg Invaders",
    "url": "https://playin.com/embed/v1/demo/goldeneggirs96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "monopolyrentrush",
    "title": "MONOPOLY Rent Rush",
    "url": "https://playin.com/embed/v1/demo/monopolyrentrush",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Breakout",
    "title": "Breakout",
    "url": "https://playin.com/embed/v1/demo/Breakout",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "goldengoosemv100",
    "title": "Golden Goose Megaways™",
    "url": "https://playin.com/embed/v1/demo/goldengoosemv100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "finndragontr96f1",
    "title": "Finn and the Dragon Tales",
    "url": "https://playin.com/embed/v1/demo/finndragontr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dragonboyz000000",
    "title": "Dragon Boyz",
    "url": "https://playin.com/embed/v1/demo/dragonboyz000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DeadMenWalking",
    "title": "Dead Men Walking",
    "url": "https://playin.com/embed/v1/demo/DeadMenWalking",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "dangerhvolt2v100",
    "title": "Danger High Voltage 2",
    "url": "https://playin.com/embed/v1/demo/dangerhvolt2v100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "wildminingxx96f1",
    "title": "Wild Mining™ XXXtreme",
    "url": "https://playin.com/embed/v1/demo/wildminingxx96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "diggingforwilds0",
    "title": "Digging For Wilds",
    "url": "https://playin.com/embed/v1/demo/diggingforwilds0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "GatorHunters",
    "title": "Gator Hunters",
    "url": "https://playin.com/embed/v1/demo/GatorHunters",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "boov100000000000",
    "title": "Boo",
    "url": "https://playin.com/embed/v1/demo/boov100000000000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "dazzlemechrr96f1",
    "title": "Dazzle Me Christmas",
    "url": "https://playin.com/embed/v1/demo/dazzlemechrr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "monopolycashiski",
    "title": "MONOPOLY Cash Is King",
    "url": "https://playin.com/embed/v1/demo/monopolycashiski",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Seamen",
    "title": "Seamen",
    "url": "https://playin.com/embed/v1/demo/Seamen",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "fizzypennyslotv1",
    "title": "Fizzy Pennyslot™",
    "url": "https://playin.com/embed/v1/demo/fizzypennyslotv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "starburstgar96f1",
    "title": "Starburst Galaxy™",
    "url": "https://playin.com/embed/v1/demo/starburstgar96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "revolvero0000000",
    "title": "Revolvero",
    "url": "https://playin.com/embed/v1/demo/revolvero0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TsarWars",
    "title": "Tsar Wars",
    "url": "https://playin.com/embed/v1/demo/TsarWars",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "triggerhappyv100",
    "title": "Trigger Happy",
    "url": "https://playin.com/embed/v1/demo/triggerhappyv100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "mummymegaways000",
    "title": "Mummy™ Megaways™",
    "url": "https://playin.com/embed/v1/demo/mummymegaways000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "piggyrichesbegin",
    "title": "Piggy Riches Begins",
    "url": "https://playin.com/embed/v1/demo/piggyrichesbegin",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BruteForceAlienOnslaught",
    "title": "Brute Force: Alien Onslaught",
    "url": "https://playin.com/embed/v1/demo/BruteForceAlienOnslaught",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "fireworksawaysv1",
    "title": "Fireworks Megaways™",
    "url": "https://playin.com/embed/v1/demo/fireworksawaysv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "mineblown0000000",
    "title": "Mine Blown™",
    "url": "https://playin.com/embed/v1/demo/mineblown0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "piratesplentytre",
    "title": "Pirates' Plenty: Treasures of the Seas",
    "url": "https://playin.com/embed/v1/demo/piratesplentytre",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "FlightMode",
    "title": "Flight Mode",
    "url": "https://playin.com/embed/v1/demo/FlightMode",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "pandamoneyv10000",
    "title": "Panda Money ",
    "url": "https://playin.com/embed/v1/demo/pandamoneyv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "msrobinhood00000",
    "title": "Ms Robin Hood",
    "url": "https://playin.com/embed/v1/demo/msrobinhood00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "jinglebellsbona2",
    "title": "Jingle Bells Bonanza 2",
    "url": "https://playin.com/embed/v1/demo/jinglebellsbona2",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "FireInTheHole3",
    "title": "Fire in the Hole 3",
    "url": "https://playin.com/embed/v1/demo/FireInTheHole3",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "bonanzafallsv100",
    "title": "Bonanza Falls",
    "url": "https://playin.com/embed/v1/demo/bonanzafallsv100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "rabidrandyr96000",
    "title": "Rabid Randy",
    "url": "https://playin.com/embed/v1/demo/rabidrandyr96000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "biggestvault0000",
    "title": "Biggest Vault",
    "url": "https://playin.com/embed/v1/demo/biggestvault0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "KillEmAll",
    "title": "Kill Em All",
    "url": "https://playin.com/embed/v1/demo/KillEmAll",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "christmascatchv1",
    "title": "Christmas Catch",
    "url": "https://playin.com/embed/v1/demo/christmascatchv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "twisterr96f10000",
    "title": "Twister",
    "url": "https://playin.com/embed/v1/demo/twisterr96f10000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bigrichturkeys00",
    "title": "Big Rich Turkeys",
    "url": "https://playin.com/embed/v1/demo/bigrichturkeys00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "HighwayToHell",
    "title": "Highway to Hell",
    "url": "https://playin.com/embed/v1/demo/HighwayToHell",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "sanctuaryv100000",
    "title": "Sanctuary",
    "url": "https://playin.com/embed/v1/demo/sanctuaryv100000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "dragonsplaygroun",
    "title": "Dragons Playground",
    "url": "https://playin.com/embed/v1/demo/dragonsplaygroun",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "cashvoltsupercha",
    "title": "Cash Volt Supercharged",
    "url": "https://playin.com/embed/v1/demo/cashvoltsupercha",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BloodDiamond",
    "title": "Blood Diamond",
    "url": "https://playin.com/embed/v1/demo/BloodDiamond",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "moreturkeyv10000",
    "title": "More Turkey",
    "url": "https://playin.com/embed/v1/demo/moreturkeyv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "corneliusmir96f1",
    "title": "Cornelius Milk Hunter Megaways™",
    "url": "https://playin.com/embed/v1/demo/corneliusmir96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dragonduo0000000",
    "title": "Dragon Duo",
    "url": "https://playin.com/embed/v1/demo/dragonduo0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Mental2",
    "title": "Mental II",
    "url": "https://playin.com/embed/v1/demo/Mental2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "wildunicornsv100",
    "title": "Wild Unicorns",
    "url": "https://playin.com/embed/v1/demo/wildunicornsv100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "mermaids00000000",
    "title": "Mermaids™",
    "url": "https://playin.com/embed/v1/demo/mermaids00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bloodymurder0000",
    "title": "Bloody Murder",
    "url": "https://playin.com/embed/v1/demo/bloodymurder0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "HomeOfTheBrave",
    "title": "Home of the Brave",
    "url": "https://playin.com/embed/v1/demo/HomeOfTheBrave",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "maxmegaways2v100",
    "title": "Max Megaways™ 2",
    "url": "https://playin.com/embed/v1/demo/maxmegaways2v100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "casinonight00000",
    "title": "Casino Night",
    "url": "https://playin.com/embed/v1/demo/casinonight00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "landofriches0000",
    "title": "Land of Riches",
    "url": "https://playin.com/embed/v1/demo/landofriches0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DeadDeadOrDeader",
    "title": "Dead, Dead Or Deader",
    "url": "https://playin.com/embed/v1/demo/DeadDeadOrDeader",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "bigbadbisonv1000",
    "title": "Big Bad Bison",
    "url": "https://playin.com/embed/v1/demo/bigbadbisonv1000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "tickettowild0000",
    "title": "Ticket to Wild™",
    "url": "https://playin.com/embed/v1/demo/tickettowild0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "cashlamps0000000",
    "title": "Cash Lamps",
    "url": "https://playin.com/embed/v1/demo/cashlamps0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DuckHunters",
    "title": "Duck Hunters",
    "url": "https://playin.com/embed/v1/demo/DuckHunters",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "vegasrushv100000",
    "title": "Vegas Rush",
    "url": "https://playin.com/embed/v1/demo/vegasrushv100000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "spacewarsmwr96f1",
    "title": "Space Wars™ Megaways™ XXXtreme",
    "url": "https://playin.com/embed/v1/demo/spacewarsmwr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "takethemoney0000",
    "title": "Take the Money",
    "url": "https://playin.com/embed/v1/demo/takethemoney0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TombstoneSlaughter",
    "title": "Tombstone Slaughter: El Gordo's Revenge",
    "url": "https://playin.com/embed/v1/demo/TombstoneSlaughter",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "overthemoonv1000",
    "title": "Over the Moon",
    "url": "https://playin.com/embed/v1/demo/overthemoonv1000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "babylonriches000",
    "title": "Babylon Riches",
    "url": "https://playin.com/embed/v1/demo/babylonriches000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "playwiththedevmw",
    "title": "Play With the Devil Megaways",
    "url": "https://playin.com/embed/v1/demo/playwiththedevmw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "XwaysHoarder2",
    "title": "xWays Hoarder 2",
    "url": "https://playin.com/embed/v1/demo/XwaysHoarder2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "theracev10000000",
    "title": "The Race",
    "url": "https://playin.com/embed/v1/demo/theracev10000000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "royalnutsr96f100",
    "title": "Royal Nuts",
    "url": "https://playin.com/embed/v1/demo/royalnutsr96f100",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "thorsrage0000000",
    "title": "Thor's Rage",
    "url": "https://playin.com/embed/v1/demo/thorsrage0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Payday",
    "title": "Outsourced: Payday",
    "url": "https://playin.com/embed/v1/demo/Payday",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "diamondfruitsv10",
    "title": "Diamond Fruits",
    "url": "https://playin.com/embed/v1/demo/diamondfruitsv10",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "gladiatorclash00",
    "title": "Gladiator Clash",
    "url": "https://playin.com/embed/v1/demo/gladiatorclash00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "biggains00000000",
    "title": "Big Gains",
    "url": "https://playin.com/embed/v1/demo/biggains00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Tanked",
    "title": "Tanked",
    "url": "https://playin.com/embed/v1/demo/Tanked",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "rasputinmegaways",
    "title": "Rasputin Megaways™",
    "url": "https://playin.com/embed/v1/demo/rasputinmegaways",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "bigmoneywher96f1",
    "title": "Big Money Wheel",
    "url": "https://playin.com/embed/v1/demo/bigmoneywher96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "riseofcleopatra0",
    "title": "Rise of Cleopatra",
    "url": "https://playin.com/embed/v1/demo/riseofcleopatra0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Munchies",
    "title": "Munchies",
    "url": "https://playin.com/embed/v1/demo/Munchies",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "christmasnanzav1",
    "title": "Christmas Bonanza",
    "url": "https://playin.com/embed/v1/demo/christmasnanzav1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "lockandpopr96f10",
    "title": "Lock and Pop",
    "url": "https://playin.com/embed/v1/demo/lockandpopr96f10",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "777diamondstrike",
    "title": "777 Diamond Strike",
    "url": "https://playin.com/embed/v1/demo/777diamondstrike",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "outlawv100000000",
    "title": "Outlaw",
    "url": "https://playin.com/embed/v1/demo/outlawv100000000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "pandorastreasure",
    "title": "Pandora’s Treasure™",
    "url": "https://playin.com/embed/v1/demo/pandorastreasure",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "cashgoddess00000",
    "title": "Cash Goddess",
    "url": "https://playin.com/embed/v1/demo/cashgoddess00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BruteForce",
    "title": "Brute Force",
    "url": "https://playin.com/embed/v1/demo/BruteForce",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "castleofterrorv1",
    "title": "Castle of Terror",
    "url": "https://playin.com/embed/v1/demo/castleofterrorv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "goldenrealmr96f1",
    "title": "Golden Realms",
    "url": "https://playin.com/embed/v1/demo/goldenrealmr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "miamirise0000000",
    "title": "Miami Rise",
    "url": "https://playin.com/embed/v1/demo/miamirise0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "SanQuentin2",
    "title": "San Quentin 2: Death Row",
    "url": "https://playin.com/embed/v1/demo/SanQuentin2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "maxmegawaysv1000",
    "title": "Max Megaways™",
    "url": "https://playin.com/embed/v1/demo/maxmegawaysv1000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "leprechaunjoy000",
    "title": "Leprechaun Joy",
    "url": "https://playin.com/embed/v1/demo/leprechaunjoy000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "zillardkingmegaw",
    "title": "Zillard King Megaways™",
    "url": "https://playin.com/embed/v1/demo/zillardkingmegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "SkateOrDie",
    "title": "Skate or Die",
    "url": "https://playin.com/embed/v1/demo/SkateOrDie",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "vegasmegawaysv10",
    "title": "Vegas Megaways™",
    "url": "https://playin.com/embed/v1/demo/vegasmegawaysv10",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "goldenwheelr96f1",
    "title": "Golden Wheels of Egypt",
    "url": "https://playin.com/embed/v1/demo/goldenwheelr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "jackrabbitjackpo",
    "title": "Jackrabbit Jackpots",
    "url": "https://playin.com/embed/v1/demo/jackrabbitjackpo",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "StockholmSyndrome",
    "title": "Stockholm Syndrome",
    "url": "https://playin.com/embed/v1/demo/StockholmSyndrome",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "millionaierushv1",
    "title": "Millionaire Rush",
    "url": "https://playin.com/embed/v1/demo/millionaierushv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "jackhammer3r96f1",
    "title": "Jack Hammer 3: Diamond Affair",
    "url": "https://playin.com/embed/v1/demo/jackhammer3r96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "farmtastic000000",
    "title": "Farmtastic",
    "url": "https://playin.com/embed/v1/demo/farmtastic000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Outsourced",
    "title": "Outsourced",
    "url": "https://playin.com/embed/v1/demo/Outsourced",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "wildportalsv1000",
    "title": "Wild Portals",
    "url": "https://playin.com/embed/v1/demo/wildportalsv1000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "rainforestgold00",
    "title": "Rainforest Gold™",
    "url": "https://playin.com/embed/v1/demo/rainforestgold00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bassbossmegaways",
    "title": "Bass Boss Megaways™",
    "url": "https://playin.com/embed/v1/demo/bassbossmegaways",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Apocalypse",
    "title": "Apocalypse Super xNudge®",
    "url": "https://playin.com/embed/v1/demo/Apocalypse",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "goldencatchv9000",
    "title": "Golden Catch",
    "url": "https://playin.com/embed/v1/demo/goldencatchv9000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "cursedtreasr96f1",
    "title": "Cursed Treasure",
    "url": "https://playin.com/embed/v1/demo/cursedtreasr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "godsoftroymegawa",
    "title": "Gods of Troy Megaways™",
    "url": "https://playin.com/embed/v1/demo/godsoftroymegawa",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "PunkRocker2",
    "title": "Punk Rocker 2",
    "url": "https://playin.com/embed/v1/demo/PunkRocker2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "apollopaysv10000",
    "title": "Apollo Pays",
    "url": "https://playin.com/embed/v1/demo/apollopaysv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "magiclab00000000",
    "title": "Magic Lab™",
    "url": "https://playin.com/embed/v1/demo/magiclab00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "trillionairemega",
    "title": "Trillionaire Megaways™",
    "url": "https://playin.com/embed/v1/demo/trillionairemega",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Beheaded",
    "title": "Beheaded",
    "url": "https://playin.com/embed/v1/demo/Beheaded",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "giftsoffortunev4",
    "title": "Gifts of Fortune",
    "url": "https://playin.com/embed/v1/demo/giftsoffortunev4",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "goodold7s0000000",
    "title": "Good Old 7’s™",
    "url": "https://playin.com/embed/v1/demo/goodold7s0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "diamondsup000000",
    "title": "Diamonds Up",
    "url": "https://playin.com/embed/v1/demo/diamondsup000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DeadwoodRip",
    "title": "Deadwood R.I.P",
    "url": "https://playin.com/embed/v1/demo/DeadwoodRip",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "millionairev5000",
    "title": "Millionaire Megaways™",
    "url": "https://playin.com/embed/v1/demo/millionairev5000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "rager96f10000000",
    "title": "RAGE",
    "url": "https://playin.com/embed/v1/demo/rager96f10000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "7sluck0000000000",
    "title": "7’s Luck",
    "url": "https://playin.com/embed/v1/demo/7sluck0000000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Loner",
    "title": "Loner",
    "url": "https://playin.com/embed/v1/demo/Loner",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "piratepaysv10000",
    "title": "Pirate Pays Megaways™",
    "url": "https://playin.com/embed/v1/demo/piratepaysv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "buckshotwilr96f1",
    "title": "Buckshot Wilds",
    "url": "https://playin.com/embed/v1/demo/buckshotwilr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dragonslock00000",
    "title": "Dragons' Lock",
    "url": "https://playin.com/embed/v1/demo/dragonslock00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "KennethMustDie",
    "title": "Kenneth Must Die",
    "url": "https://playin.com/embed/v1/demo/KennethMustDie",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "kingmakeroadedv1",
    "title": "Kingmaker Fully Loaded",
    "url": "https://playin.com/embed/v1/demo/kingmakeroadedv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "piratesparty0000",
    "title": "Pirates Party™",
    "url": "https://playin.com/embed/v1/demo/piratesparty0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "trophyfish000000",
    "title": "Trophy Fish",
    "url": "https://playin.com/embed/v1/demo/trophyfish000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TombstoneNoMercy",
    "title": "Tombstone: No Mercy",
    "url": "https://playin.com/embed/v1/demo/TombstoneNoMercy",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "slotvegasoadedv1",
    "title": "Slot Vegas Fully Loaded",
    "url": "https://playin.com/embed/v1/demo/slotvegasoadedv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "jellybellymegawa",
    "title": "Jelly Belly Megaways™",
    "url": "https://playin.com/embed/v1/demo/jellybellymegawa",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "cashexplorer0000",
    "title": "Cash Explorer",
    "url": "https://playin.com/embed/v1/demo/cashexplorer0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BrickSnake2000",
    "title": "BRICK SNAKE 2000",
    "url": "https://playin.com/embed/v1/demo/BrickSnake2000",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "goldmegawaysv100",
    "title": "Gold Megaways™",
    "url": "https://playin.com/embed/v1/demo/goldmegawaysv100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "gemcrush00000000",
    "title": "Gem Crush™",
    "url": "https://playin.com/embed/v1/demo/gemcrush00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wolfstacksmegawa",
    "title": "Wolf Stacks Megaways™",
    "url": "https://playin.com/embed/v1/demo/wolfstacksmegawa",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Possessed",
    "title": "Possessed",
    "url": "https://playin.com/embed/v1/demo/Possessed",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "spicymeatballsv1",
    "title": "Spicy Meatballs",
    "url": "https://playin.com/embed/v1/demo/spicymeatballsv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "jinglebellsbonan",
    "title": "Jingle Bells Bonanza",
    "url": "https://playin.com/embed/v1/demo/jinglebellsbonan",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wildhotchillire2",
    "title": "Wild Hot Chilli Reels 2",
    "url": "https://playin.com/embed/v1/demo/wildhotchillire2",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "FireInTheHole2",
    "title": "Fire in the Hole 2",
    "url": "https://playin.com/embed/v1/demo/FireInTheHole2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "beeflightningv10",
    "title": "Beef Lightning",
    "url": "https://playin.com/embed/v1/demo/beeflightningv10",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "lightscameracash",
    "title": "Lights, Camera, Cash!",
    "url": "https://playin.com/embed/v1/demo/lightscameracash",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wingsoframegaway",
    "title": "Wings of Ra Megaways™",
    "url": "https://playin.com/embed/v1/demo/wingsoframegaway",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DDay",
    "title": "D-Day",
    "url": "https://playin.com/embed/v1/demo/DDay",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "wildflowerv10000",
    "title": "Wild Flower",
    "url": "https://playin.com/embed/v1/demo/wildflowerv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "donteatthecandy0",
    "title": "Don’t Eat the Candy",
    "url": "https://playin.com/embed/v1/demo/donteatthecandy0",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dearsanta0000000",
    "title": "Dear Santa",
    "url": "https://playin.com/embed/v1/demo/dearsanta0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "LandOfTheFree",
    "title": "Land Of The Free",
    "url": "https://playin.com/embed/v1/demo/LandOfTheFree",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "popv100000000000",
    "title": "Pop",
    "url": "https://playin.com/embed/v1/demo/popv100000000000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "druidsmagic00000",
    "title": "Druid’s Magic",
    "url": "https://playin.com/embed/v1/demo/druidsmagic00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "gladiatorways000",
    "title": "Gladiator Ways",
    "url": "https://playin.com/embed/v1/demo/gladiatorways000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DevilsCrossroad",
    "title": "Devil's Crossroad",
    "url": "https://playin.com/embed/v1/demo/DevilsCrossroad",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "cyberslotstersv1",
    "title": "Cyberslot Megaclusters™",
    "url": "https://playin.com/embed/v1/demo/cyberslotstersv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "elkhunterr96f100",
    "title": "Elk Hunter",
    "url": "https://playin.com/embed/v1/demo/elkhunterr96f100",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "diamonddoggies00",
    "title": "Diamond Doggies",
    "url": "https://playin.com/embed/v1/demo/diamonddoggies00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "JingleBalls",
    "title": "Jingle Balls",
    "url": "https://playin.com/embed/v1/demo/JingleBalls",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "chocolatesv10000",
    "title": "Chocolates",
    "url": "https://playin.com/embed/v1/demo/chocolatesv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "finncandyspr96f1",
    "title": "Finn and the Candy Spin",
    "url": "https://playin.com/embed/v1/demo/finncandyspr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "thegoodthebadand",
    "title": "The Good, The Bad, and The Rich",
    "url": "https://playin.com/embed/v1/demo/thegoodthebadand",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "NineToFive",
    "title": "Nine To Five",
    "url": "https://playin.com/embed/v1/demo/NineToFive",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "luckystreakmk2v1",
    "title": "Lucky Streak Mk2",
    "url": "https://playin.com/embed/v1/demo/luckystreakmk2v1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "thrilltogrir96f1",
    "title": "Thrill to Grill",
    "url": "https://playin.com/embed/v1/demo/thrilltogrir96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "vaultcrackermega",
    "title": "Vault Cracker Megaways™",
    "url": "https://playin.com/embed/v1/demo/vaultcrackermega",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "RoadKill",
    "title": "Roadkill",
    "url": "https://playin.com/embed/v1/demo/RoadKill",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "starclustersv100",
    "title": "Star Clusters",
    "url": "https://playin.com/embed/v1/demo/starclustersv100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "beachinvaders000",
    "title": "Beach Invaders",
    "url": "https://playin.com/embed/v1/demo/beachinvaders000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "zeuslightningmeg",
    "title": "Zeus Lightning Megaways™",
    "url": "https://playin.com/embed/v1/demo/zeuslightningmeg",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "UgliestCatch",
    "title": "Ugliest Catch",
    "url": "https://playin.com/embed/v1/demo/UgliestCatch",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "kingofcatsv10000",
    "title": "King of Cats",
    "url": "https://playin.com/embed/v1/demo/kingofcatsv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "fruitshopfrenzy0",
    "title": "Fruit Shop™ Frenzy",
    "url": "https://playin.com/embed/v1/demo/fruitshopfrenzy0",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "moonspell0000000",
    "title": "Moon Spell",
    "url": "https://playin.com/embed/v1/demo/moonspell0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "SpaceDonkey",
    "title": "Space Donkey",
    "url": "https://playin.com/embed/v1/demo/SpaceDonkey",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "royalmintv100000",
    "title": "Royal Mint",
    "url": "https://playin.com/embed/v1/demo/royalmintv100000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "bigbangboomr96f1",
    "title": "Big Bang Boom",
    "url": "https://playin.com/embed/v1/demo/bigbangboomr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "savannahpride000",
    "title": "Savannah Pride ",
    "url": "https://playin.com/embed/v1/demo/savannahpride000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TheCrypt",
    "title": "The Crypt",
    "url": "https://playin.com/embed/v1/demo/TheCrypt",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "millionairyboxv1",
    "title": "Millionaire Mystery Box",
    "url": "https://playin.com/embed/v1/demo/millionairyboxv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "101candiesr96f10",
    "title": "101 Candies",
    "url": "https://playin.com/embed/v1/demo/101candiesr96f10",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "egyptclusterbust",
    "title": "Egypt Clusterbuster™",
    "url": "https://playin.com/embed/v1/demo/egyptclusterbust",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DjPsycho",
    "title": "DJ Psycho",
    "url": "https://playin.com/embed/v1/demo/DjPsycho",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "lildevilv1000000",
    "title": "Lil’ Devil",
    "url": "https://playin.com/embed/v1/demo/lildevilv1000000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "crabtrapr96f1000",
    "title": "Crab Trap",
    "url": "https://playin.com/embed/v1/demo/crabtrapr96f1000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "romanemperors000",
    "title": "Roman Emperors",
    "url": "https://playin.com/embed/v1/demo/romanemperors000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TrueKult",
    "title": "True Kult",
    "url": "https://playin.com/embed/v1/demo/TrueKult",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "opalfruitsv10000",
    "title": "Opal Fruits",
    "url": "https://playin.com/embed/v1/demo/opalfruitsv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "wildturkeymegawa",
    "title": "Wild Turkey™ Megaways™",
    "url": "https://playin.com/embed/v1/demo/wildturkeymegawa",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "turtleparadise00",
    "title": "Turtle Paradise",
    "url": "https://playin.com/embed/v1/demo/turtleparadise00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BountyHunters",
    "title": "Bounty Hunters",
    "url": "https://playin.com/embed/v1/demo/BountyHunters",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "thefinalctdownv1",
    "title": "The Final Countdown ",
    "url": "https://playin.com/embed/v1/demo/thefinalctdownv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "jackandbeanr96f1",
    "title": "Jack and the Beanstalk™ Remastered",
    "url": "https://playin.com/embed/v1/demo/jackandbeanr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "diamondblitz2000",
    "title": "Diamond Blitz 2",
    "url": "https://playin.com/embed/v1/demo/diamondblitz2000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TheCage",
    "title": "The Cage",
    "url": "https://playin.com/embed/v1/demo/TheCage",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "holydiverawaysv1",
    "title": "Holy Diver",
    "url": "https://playin.com/embed/v1/demo/holydiverawaysv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "thewishmastermeg",
    "title": "The Wish Master™ Megaways™",
    "url": "https://playin.com/embed/v1/demo/thewishmastermeg",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "buffalocollector",
    "title": "Buffalo Collector",
    "url": "https://playin.com/embed/v1/demo/buffalocollector",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Gluttony",
    "title": "Gluttony",
    "url": "https://playin.com/embed/v1/demo/Gluttony",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "donutsv100000000",
    "title": "Donuts",
    "url": "https://playin.com/embed/v1/demo/donutsv100000000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "twinspinextr96f1",
    "title": "Twin Spin™ XXXtreme",
    "url": "https://playin.com/embed/v1/demo/twinspinextr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "fafababies200000",
    "title": "Fa Fa Babies 2",
    "url": "https://playin.com/embed/v1/demo/fafababies200000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Whacked",
    "title": "Whacked!",
    "url": "https://playin.com/embed/v1/demo/Whacked",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "bookofgodsv10000",
    "title": "Book Of Gods",
    "url": "https://playin.com/embed/v1/demo/bookofgodsv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "tacofuryr96f1000",
    "title": "Taco Fury™ XXXtreme",
    "url": "https://playin.com/embed/v1/demo/tacofuryr96f1000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "ultrarich0000000",
    "title": "Ultra Rich",
    "url": "https://playin.com/embed/v1/demo/ultrarich0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Disturbed",
    "title": "Disturbed",
    "url": "https://playin.com/embed/v1/demo/Disturbed",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "extrachilliv2000",
    "title": "Extra Chilli",
    "url": "https://playin.com/embed/v1/demo/extrachilliv2000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "bustersboesr96f1",
    "title": "Buster’s Bones",
    "url": "https://playin.com/embed/v1/demo/bustersboesr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "emperorofindia00",
    "title": "Emperor of India",
    "url": "https://playin.com/embed/v1/demo/emperorofindia00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "KissMyChainsaw",
    "title": "Kiss My Chainsaw",
    "url": "https://playin.com/embed/v1/demo/KissMyChainsaw",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "templequeinityv1",
    "title": "Temple Quest Spinfinity",
    "url": "https://playin.com/embed/v1/demo/templequeinityv1",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "letitburnr96f100",
    "title": "Let It Burn™",
    "url": "https://playin.com/embed/v1/demo/letitburnr96f100",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "piggyriches2mega",
    "title": "Piggy Riches 2 Megaways™",
    "url": "https://playin.com/embed/v1/demo/piggyriches2mega",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "whiterabbitv4000",
    "title": "White Rabbit",
    "url": "https://playin.com/embed/v1/demo/whiterabbitv4000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "milkshakexxr96f1",
    "title": "Milkshake™ XXXtreme",
    "url": "https://playin.com/embed/v1/demo/milkshakexxr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "rainbowjackpotsm",
    "title": "Rainbow Jackpots Megaways™",
    "url": "https://playin.com/embed/v1/demo/rainbowjackpotsm",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BenjiKilledInVegas",
    "title": "Benji Killed In Vegas",
    "url": "https://playin.com/embed/v1/demo/BenjiKilledInVegas",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "dangerhigltagev6",
    "title": "Danger High Voltage",
    "url": "https://playin.com/embed/v1/demo/dangerhigltagev6",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "cupcakesf1000000",
    "title": "Cupcakes",
    "url": "https://playin.com/embed/v1/demo/cupcakesf1000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "cannonballcash00",
    "title": "Cannonball Cash",
    "url": "https://playin.com/embed/v1/demo/cannonballcash00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "WalkOfShame",
    "title": "Walk of Shame",
    "url": "https://playin.com/embed/v1/demo/WalkOfShame",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "queenofrichev100",
    "title": "Queen of Riches",
    "url": "https://playin.com/embed/v1/demo/queenofrichev100",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "wondersofstmasf0",
    "title": "Wonders of Christmas™",
    "url": "https://playin.com/embed/v1/demo/wondersofstmasf0",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "fruitflash000000",
    "title": "Fruit Flash",
    "url": "https://playin.com/embed/v1/demo/fruitflash000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DeadCanary",
    "title": "Dead Canary",
    "url": "https://playin.com/embed/v1/demo/DeadCanary",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "dragonbornv10000",
    "title": "Dragon Born",
    "url": "https://playin.com/embed/v1/demo/dragonbornv10000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "superstarsf10000",
    "title": "Superstars™",
    "url": "https://playin.com/embed/v1/demo/superstarsf10000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "vikingslegacyeve",
    "title": "Viking’s Legacy Everyway™",
    "url": "https://playin.com/embed/v1/demo/vikingslegacyeve",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "PearlHarbor",
    "title": "Pearl Harbor ",
    "url": "https://playin.com/embed/v1/demo/PearlHarbor",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "corneliusf000000",
    "title": "Cornelius",
    "url": "https://playin.com/embed/v1/demo/corneliusf000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "goldminemistress",
    "title": "Gold Mine Mistress",
    "url": "https://playin.com/embed/v1/demo/goldminemistress",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "RockBottom",
    "title": "Rock Bottom",
    "url": "https://playin.com/embed/v1/demo/RockBottom",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "beehivebonanza00",
    "title": "Bee Hive Bonanza",
    "url": "https://playin.com/embed/v1/demo/beehivebonanza00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "midnightromance0",
    "title": "Midnight Romance",
    "url": "https://playin.com/embed/v1/demo/midnightromance0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Serial",
    "title": "Serial",
    "url": "https://playin.com/embed/v1/demo/Serial",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "spacewars2000000",
    "title": "Space Wars 2™ Powerpoints™",
    "url": "https://playin.com/embed/v1/demo/spacewars2000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "fishtastic000000",
    "title": "Fishtastic",
    "url": "https://playin.com/embed/v1/demo/fishtastic000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "LittleBighorn",
    "title": "Little Bighorn",
    "url": "https://playin.com/embed/v1/demo/LittleBighorn",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "playwiththedevil",
    "title": "Play with the Devil",
    "url": "https://playin.com/embed/v1/demo/playwiththedevil",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TheBorder",
    "title": "The Border",
    "url": "https://playin.com/embed/v1/demo/TheBorder",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "sakuramasks00000",
    "title": "Sakura Masks",
    "url": "https://playin.com/embed/v1/demo/sakuramasks00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "RoadRage",
    "title": "Road Rage",
    "url": "https://playin.com/embed/v1/demo/RoadRage",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "funkmaster000000",
    "title": "Funk Master™",
    "url": "https://playin.com/embed/v1/demo/funkmaster000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "thewildkiss00000",
    "title": "The Wild Kiss",
    "url": "https://playin.com/embed/v1/demo/thewildkiss00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TheRave",
    "title": "The Rave",
    "url": "https://playin.com/embed/v1/demo/TheRave",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "silverback000000",
    "title": "Silverback Gold™",
    "url": "https://playin.com/embed/v1/demo/silverback000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "redlinerush00000",
    "title": "Redline Rush",
    "url": "https://playin.com/embed/v1/demo/redlinerush00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "FolsomPrison",
    "title": "Folsom Prison",
    "url": "https://playin.com/embed/v1/demo/FolsomPrison",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "gonzosgoldr30000",
    "title": "Gonzo's Gold",
    "url": "https://playin.com/embed/v1/demo/gonzosgoldr30000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "777superstrike00",
    "title": "777 Super Strike",
    "url": "https://playin.com/embed/v1/demo/777superstrike00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Karen",
    "title": "Karen Maneater",
    "url": "https://playin.com/embed/v1/demo/Karen",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "fruitblazef1r300",
    "title": "Fruit Blaze",
    "url": "https://playin.com/embed/v1/demo/fruitblazef1r300",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "astros0000000000",
    "title": "Astros",
    "url": "https://playin.com/embed/v1/demo/astros0000000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "RememberGulag",
    "title": "Remember Gulag",
    "url": "https://playin.com/embed/v1/demo/RememberGulag",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "reefraiderr30000",
    "title": "Reef Raider™",
    "url": "https://playin.com/embed/v1/demo/reefraiderr30000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "clovercraze00000",
    "title": "Clover Craze",
    "url": "https://playin.com/embed/v1/demo/clovercraze00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "MiseryMining",
    "title": "Misery Mining",
    "url": "https://playin.com/embed/v1/demo/MiseryMining",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "starbursttremef1",
    "title": "Starburst™ XXXtreme",
    "url": "https://playin.com/embed/v1/demo/starbursttremef1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "christmasmorning",
    "title": "Christmas Morning",
    "url": "https://playin.com/embed/v1/demo/christmasmorning",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "PunkToilet",
    "title": "Punk Toilet",
    "url": "https://playin.com/embed/v1/demo/PunkToilet",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "codexoffortune00",
    "title": "Codex of Fortune",
    "url": "https://playin.com/embed/v1/demo/codexoffortune00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "gigablast0000000",
    "title": "Giga Blast",
    "url": "https://playin.com/embed/v1/demo/gigablast0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TombstoneRip",
    "title": "Tombstone R.I.P",
    "url": "https://playin.com/embed/v1/demo/TombstoneRip",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "dazzlemwr3000000",
    "title": "Dazzle Me™ Megaways™",
    "url": "https://playin.com/embed/v1/demo/dazzlemwr3000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "cashornothing000",
    "title": "Cash or Nothing",
    "url": "https://playin.com/embed/v1/demo/cashornothing000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TrueGrit",
    "title": "True Grit Redemption",
    "url": "https://playin.com/embed/v1/demo/TrueGrit",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "rome000000000000",
    "title": "Rome: The Golden Age",
    "url": "https://playin.com/embed/v1/demo/rome000000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "sugarliciousever",
    "title": "Sugarlicious Everyway™",
    "url": "https://playin.com/embed/v1/demo/sugarliciousever",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "LegionX",
    "title": "Legion X",
    "url": "https://playin.com/embed/v1/demo/LegionX",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "fruitshopawaysr1",
    "title": "Fruit Shop™ Megaways™",
    "url": "https://playin.com/embed/v1/demo/fruitshopawaysr1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dragonsmirror000",
    "title": "Dragon's Mirror",
    "url": "https://playin.com/embed/v1/demo/dragonsmirror000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "EvilGoblins",
    "title": "Evil Goblins xBomb®",
    "url": "https://playin.com/embed/v1/demo/EvilGoblins",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "richesofmidgard0",
    "title": "Riches of Midgard: Land and Expand",
    "url": "https://playin.com/embed/v1/demo/richesofmidgard0",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "sirensriches0000",
    "title": "Sirens' Riches",
    "url": "https://playin.com/embed/v1/demo/sirensriches0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DasxBoot",
    "title": "Das xBoot",
    "url": "https://playin.com/embed/v1/demo/DasxBoot",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "hanselandgretelc",
    "title": "Hansel & Gretel Candyhouse ",
    "url": "https://playin.com/embed/v1/demo/hanselandgretelc",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "yearroundrichesc",
    "title": "Year-Round Riches Clusterbuster™",
    "url": "https://playin.com/embed/v1/demo/yearroundrichesc",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "XwaysHoarder",
    "title": "xWays Hoarder xSplit®",
    "url": "https://playin.com/embed/v1/demo/XwaysHoarder",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "twinspinmw000000",
    "title": "Twin Spin™ Megaways™",
    "url": "https://playin.com/embed/v1/demo/twinspinmw000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "easygold00000000",
    "title": "Easy Gold",
    "url": "https://playin.com/embed/v1/demo/easygold00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Infectious5",
    "title": "Infectious 5 xWays®",
    "url": "https://playin.com/embed/v1/demo/Infectious5",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "vegasnightlife00",
    "title": "Vegas Night Life™",
    "url": "https://playin.com/embed/v1/demo/vegasnightlife00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "spookycarnival00",
    "title": "Spooky Carnival",
    "url": "https://playin.com/embed/v1/demo/spookycarnival00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "ElPaso",
    "title": "El Paso Gunfight xNudge®",
    "url": "https://playin.com/embed/v1/demo/ElPaso",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "darkking00000000",
    "title": "Dark King: Forbidden Riches™",
    "url": "https://playin.com/embed/v1/demo/darkking00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "caseclosed000000",
    "title": "Case Closed",
    "url": "https://playin.com/embed/v1/demo/caseclosed000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BushidoWays",
    "title": "Bushido Ways xNudge®",
    "url": "https://playin.com/embed/v1/demo/BushidoWays",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "rageoftheseas000",
    "title": "Rage of the Seas™",
    "url": "https://playin.com/embed/v1/demo/rageoftheseas000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "judgementdaymega",
    "title": "Judgement Day Megaways™",
    "url": "https://playin.com/embed/v1/demo/judgementdaymega",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "FireInTheHole",
    "title": "Fire In The Hole",
    "url": "https://playin.com/embed/v1/demo/FireInTheHole",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "sugarmonster0000",
    "title": "Sugar Monster",
    "url": "https://playin.com/embed/v1/demo/sugarmonster0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "EastVsWest",
    "title": "East Coast VS West Coast",
    "url": "https://playin.com/embed/v1/demo/EastVsWest",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "hotline200000000",
    "title": "Hotline 2™",
    "url": "https://playin.com/embed/v1/demo/hotline200000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "herekittykitty00",
    "title": "Here Kitty Kitty",
    "url": "https://playin.com/embed/v1/demo/herekittykitty00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "SanQuentin",
    "title": "San Quentin xWays®",
    "url": "https://playin.com/embed/v1/demo/SanQuentin",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "irishpotluck0000",
    "title": "Irish Pot Luck™",
    "url": "https://playin.com/embed/v1/demo/irishpotluck0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "monstersunchaine",
    "title": "Monsters Unchained",
    "url": "https://playin.com/embed/v1/demo/monstersunchaine",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TombOfAkhenaten",
    "title": "Tomb of Akhenaten",
    "url": "https://playin.com/embed/v1/demo/TombOfAkhenaten",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "willyshotchillie",
    "title": "Willy's Hot Chillies™",
    "url": "https://playin.com/embed/v1/demo/willyshotchillie",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "londontube000000",
    "title": "London Tube",
    "url": "https://playin.com/embed/v1/demo/londontube000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "WarriorGraveyard",
    "title": "Warrior Graveyard xNudge®",
    "url": "https://playin.com/embed/v1/demo/WarriorGraveyard",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "parthenon0000000",
    "title": "Parthenon: Quest For Immortality™",
    "url": "https://playin.com/embed/v1/demo/parthenon0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "magictricks00000",
    "title": "Magic Tricks",
    "url": "https://playin.com/embed/v1/demo/magictricks00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "MonkeysGold",
    "title": "Monkey's Gold xPays",
    "url": "https://playin.com/embed/v1/demo/MonkeysGold",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "cashnoire0000000",
    "title": "Cash Noire",
    "url": "https://playin.com/embed/v1/demo/cashnoire0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "cyberattack00000",
    "title": "Cyber Attack",
    "url": "https://playin.com/embed/v1/demo/cyberattack00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BuffaloHunter",
    "title": "Buffalo Hunter",
    "url": "https://playin.com/embed/v1/demo/BuffaloHunter",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "trollpot00000000",
    "title": "Trollpot 5000™",
    "url": "https://playin.com/embed/v1/demo/trollpot00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "gemsinfernomegaw",
    "title": "Gems Inferno Megaways™",
    "url": "https://playin.com/embed/v1/demo/gemsinfernomegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BookOfShadows",
    "title": "Book of Shadows ",
    "url": "https://playin.com/embed/v1/demo/BookOfShadows",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "druidsdream00000",
    "title": "Druids' Dream",
    "url": "https://playin.com/embed/v1/demo/druidsdream00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "astronaut0000000",
    "title": "Astronaut",
    "url": "https://playin.com/embed/v1/demo/astronaut0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "ImmortalFruits",
    "title": "Immortal Fruits",
    "url": "https://playin.com/embed/v1/demo/ImmortalFruits",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "happyriches00000",
    "title": "Happy Riches™",
    "url": "https://playin.com/embed/v1/demo/happyriches00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "egyptmegaways000",
    "title": "Egypt Megaways™",
    "url": "https://playin.com/embed/v1/demo/egyptmegaways000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "GoldenGenie",
    "title": "Golden Genie And The Walking Wilds",
    "url": "https://playin.com/embed/v1/demo/GoldenGenie",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "streetfighter2f1",
    "title": "Street Fighter™ II: The World Warrior Slot is NetEnt™",
    "url": "https://playin.com/embed/v1/demo/streetfighter2f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "alexanderthegrea",
    "title": "Alexander the Great: World Conqueror",
    "url": "https://playin.com/embed/v1/demo/alexanderthegrea",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "MilkyWays",
    "title": "Milky Ways ",
    "url": "https://playin.com/embed/v1/demo/MilkyWays",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "godsofgold000000",
    "title": "Gods of Gold: InfiniReels™",
    "url": "https://playin.com/embed/v1/demo/godsofgold000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wolfkin000000000",
    "title": "Wolfkin",
    "url": "https://playin.com/embed/v1/demo/wolfkin000000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "BonusBunnies",
    "title": "Bonus Bunnies ",
    "url": "https://playin.com/embed/v1/demo/BonusBunnies",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "superstrikerf100",
    "title": "Super Striker™",
    "url": "https://playin.com/embed/v1/demo/superstrikerf100",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "knightsofavalon0",
    "title": "Knights of Avalon",
    "url": "https://playin.com/embed/v1/demo/knightsofavalon0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Deadwood",
    "title": "Deadwood xNudge®",
    "url": "https://playin.com/embed/v1/demo/Deadwood",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "gorillakingdom00",
    "title": "Gorilla Kingdom™",
    "url": "https://playin.com/embed/v1/demo/gorillakingdom00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "magicpowersmegaw",
    "title": "Magic Powers Megaways",
    "url": "https://playin.com/embed/v1/demo/magicpowersmegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Harlequin",
    "title": "Harlequin Carnival",
    "url": "https://playin.com/embed/v1/demo/Harlequin",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "wilderland000000",
    "title": "Wilderland™",
    "url": "https://playin.com/embed/v1/demo/wilderland000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "redhotbbq0000000",
    "title": "Red Hot BBQ",
    "url": "https://playin.com/embed/v1/demo/redhotbbq0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "GaelicGold",
    "title": "Gaelic Gold ",
    "url": "https://playin.com/embed/v1/demo/GaelicGold",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "oceanstreasure00",
    "title": "Ocean's Treasure™",
    "url": "https://playin.com/embed/v1/demo/oceanstreasure00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "reelkeeperpowerr",
    "title": "Reel Keeper Power Reels™",
    "url": "https://playin.com/embed/v1/demo/reelkeeperpowerr",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "riseofmaya000000",
    "title": "Rise of Maya™",
    "url": "https://playin.com/embed/v1/demo/riseofmaya000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "sheepgonewild000",
    "title": "Sheep Gone Wild ",
    "url": "https://playin.com/embed/v1/demo/sheepgonewild000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "PunkRocker",
    "title": "Punk Rocker",
    "url": "https://playin.com/embed/v1/demo/PunkRocker",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "serengetikings00",
    "title": "Serengeti Kings",
    "url": "https://playin.com/embed/v1/demo/serengetikings00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wrigleysworld000",
    "title": "Wrigley’s World",
    "url": "https://playin.com/embed/v1/demo/wrigleysworld000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "PoisonEve",
    "title": "Poison Eve",
    "url": "https://playin.com/embed/v1/demo/PoisonEve",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "wingsofriches000",
    "title": "Wings of Riches™",
    "url": "https://playin.com/embed/v1/demo/wingsofriches000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "transylvanianigh",
    "title": "Transylvania: Night of Blood",
    "url": "https://playin.com/embed/v1/demo/transylvanianigh",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DragonTribe",
    "title": "Dragon Tribe ",
    "url": "https://playin.com/embed/v1/demo/DragonTribe",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "goldentavern0000",
    "title": "Finn's Golden Tavern",
    "url": "https://playin.com/embed/v1/demo/goldentavern0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "happyapples00000",
    "title": "Happy Apples",
    "url": "https://playin.com/embed/v1/demo/happyapples00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TombOfNefertiti",
    "title": "Tomb of Nefertiti",
    "url": "https://playin.com/embed/v1/demo/TombOfNefertiti",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "santavsrudolf000",
    "title": "Santa vs Rudolf",
    "url": "https://playin.com/embed/v1/demo/santavsrudolf000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bugsysbar0000000",
    "title": "Bugsy's Bar",
    "url": "https://playin.com/embed/v1/demo/bugsysbar0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "ManhattanGoesWild",
    "title": "Manhattan Goes Wild",
    "url": "https://playin.com/embed/v1/demo/ManhattanGoesWild",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "warlords00000000",
    "title": "Warlords - Crystals of Power™",
    "url": "https://playin.com/embed/v1/demo/warlords00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "buffalomaniamega",
    "title": "Buffalo Mania Megaways™",
    "url": "https://playin.com/embed/v1/demo/buffalomaniamega",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "PixiesVsPirates",
    "title": "Pixies vs Pirates",
    "url": "https://playin.com/embed/v1/demo/PixiesVsPirates",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "ozzy000000000000",
    "title": "Ozzy Osbourne™",
    "url": "https://playin.com/embed/v1/demo/ozzy000000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "blobsterscluster",
    "title": "Blobsters Clusterbuster™",
    "url": "https://playin.com/embed/v1/demo/blobsterscluster",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Hot4Cash",
    "title": "Hot 4 Cash",
    "url": "https://playin.com/embed/v1/demo/Hot4Cash",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "magicmaidcafe000",
    "title": "Magic Maid Cafe™",
    "url": "https://playin.com/embed/v1/demo/magicmaidcafe000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "peggysweets00000",
    "title": "Peggy Sweets",
    "url": "https://playin.com/embed/v1/demo/peggysweets00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Thor",
    "title": "Thor Hammer Time",
    "url": "https://playin.com/embed/v1/demo/Thor",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "whosthebride0000",
    "title": "Who's the Bride™",
    "url": "https://playin.com/embed/v1/demo/whosthebride0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "ancientdisco0000",
    "title": "Ancient Disco",
    "url": "https://playin.com/embed/v1/demo/ancientdisco0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TheCreepyCarnival",
    "title": "The Creepy Carnival",
    "url": "https://playin.com/embed/v1/demo/TheCreepyCarnival",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "longpao000000000",
    "title": "Long Pao™",
    "url": "https://playin.com/embed/v1/demo/longpao000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bloodsuckersmega",
    "title": "Blood Suckers™ Megaways™",
    "url": "https://playin.com/embed/v1/demo/bloodsuckersmega",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TractorBeam",
    "title": "Tractor Beam",
    "url": "https://playin.com/embed/v1/demo/TractorBeam",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "thewolfsnight000",
    "title": "The Wolf's Bane™",
    "url": "https://playin.com/embed/v1/demo/thewolfsnight000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "goodluckclusterb",
    "title": "Good Luck Clusterbuster™ ",
    "url": "https://playin.com/embed/v1/demo/goodluckclusterb",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "MayanMagic",
    "title": "Mayan Magic Wildfire",
    "url": "https://playin.com/embed/v1/demo/MayanMagic",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "fortunerangers00",
    "title": "Fortune Rangers™",
    "url": "https://playin.com/embed/v1/demo/fortunerangers00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "caishen168000000",
    "title": "Cai Shen 168",
    "url": "https://playin.com/embed/v1/demo/caishen168000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Tombstone",
    "title": "Tombstone",
    "url": "https://playin.com/embed/v1/demo/Tombstone",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "victorious000000",
    "title": "Victorious MAX™",
    "url": "https://playin.com/embed/v1/demo/victorious000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "pinatasandponies",
    "title": "Pinatas & Ponies",
    "url": "https://playin.com/embed/v1/demo/pinatasandponies",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Starstruck",
    "title": "Starstruck",
    "url": "https://playin.com/embed/v1/demo/Starstruck",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "conan00000000000",
    "title": "Conan",
    "url": "https://playin.com/embed/v1/demo/conan00000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "intherabbithole0",
    "title": "In the Rabbit Hole",
    "url": "https://playin.com/embed/v1/demo/intherabbithole0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Owls",
    "title": "Owls",
    "url": "https://playin.com/embed/v1/demo/Owls",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "imperialriches00",
    "title": "Imperial Riches™",
    "url": "https://playin.com/embed/v1/demo/imperialriches00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "santaspins000000",
    "title": "Santa Spins",
    "url": "https://playin.com/embed/v1/demo/santaspins000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Fruits",
    "title": "Fruits",
    "url": "https://playin.com/embed/v1/demo/Fruits",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "kingof3kingdoms0",
    "title": "King of 3 Kingdoms ",
    "url": "https://playin.com/embed/v1/demo/kingof3kingdoms0",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "athensmegaways00",
    "title": "Athens Megaways™",
    "url": "https://playin.com/embed/v1/demo/athensmegaways00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "IceIceYeti",
    "title": "Ice Ice Yeti",
    "url": "https://playin.com/embed/v1/demo/IceIceYeti",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "butterflystaxx20",
    "title": "Butterfly Staxx 2",
    "url": "https://playin.com/embed/v1/demo/butterflystaxx20",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "shadowsociety000",
    "title": "Shadow Society",
    "url": "https://playin.com/embed/v1/demo/shadowsociety000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "DungeonQuest",
    "title": "Dungeon Quest",
    "url": "https://playin.com/embed/v1/demo/DungeonQuest",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "grandspinn000000",
    "title": "Grand Spinn™",
    "url": "https://playin.com/embed/v1/demo/grandspinn000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "stolentreasures0",
    "title": "Stolen Treasures",
    "url": "https://playin.com/embed/v1/demo/stolentreasures0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "HotNudge",
    "title": "Hot Nudge",
    "url": "https://playin.com/embed/v1/demo/HotNudge",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "sweetyhoneyfruit",
    "title": "Sweety Honey Fruity™",
    "url": "https://playin.com/embed/v1/demo/sweetyhoneyfruit",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "cakeandicecream0",
    "title": "Cake & Ice Cream",
    "url": "https://playin.com/embed/v1/demo/cakeandicecream0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "CoinsOfFortune",
    "title": "Coins of Fortune",
    "url": "https://playin.com/embed/v1/demo/CoinsOfFortune",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "twinhappiness000",
    "title": "Twin Happiness™",
    "url": "https://playin.com/embed/v1/demo/twinhappiness000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "tricksandtreats0",
    "title": "Tricks and Treats",
    "url": "https://playin.com/embed/v1/demo/tricksandtreats0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "TeslaJolt",
    "title": "Tesla Jolt",
    "url": "https://playin.com/embed/v1/demo/TeslaJolt",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "cashomatic000000",
    "title": "Cashomatic",
    "url": "https://playin.com/embed/v1/demo/cashomatic000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "gonzitasquest000",
    "title": "Gonzita's Quest™ ",
    "url": "https://playin.com/embed/v1/demo/gonzitasquest000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "CasinoWinSpin",
    "title": "Casino Win Spin",
    "url": "https://playin.com/embed/v1/demo/CasinoWinSpin",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "spinsane00000000",
    "title": "Spinsane™",
    "url": "https://playin.com/embed/v1/demo/spinsane00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "greatgold0000000",
    "title": "Great Gold",
    "url": "https://playin.com/embed/v1/demo/greatgold0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Wixx",
    "title": "Wixx",
    "url": "https://playin.com/embed/v1/demo/Wixx",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "mysteryreelsdelu",
    "title": "Mystery Reels Deluxe",
    "url": "https://playin.com/embed/v1/demo/mysteryreelsdelu",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "KitchenDramaSushiMania",
    "title": "Kitchen Drama: Sushi Mania",
    "url": "https://playin.com/embed/v1/demo/KitchenDramaSushiMania",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "narcos0000000000",
    "title": "Narcos™",
    "url": "https://playin.com/embed/v1/demo/narcos0000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "godsoftroy000000",
    "title": "Gods of Troy",
    "url": "https://playin.com/embed/v1/demo/godsoftroy000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "Oktoberfest",
    "title": "Oktoberfest",
    "url": "https://playin.com/embed/v1/demo/Oktoberfest",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "arcane0000000000",
    "title": "Arcane: Reel Chaos",
    "url": "https://playin.com/embed/v1/demo/arcane0000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bountyraid200000",
    "title": "Bounty Raid 2",
    "url": "https://playin.com/embed/v1/demo/bountyraid200000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "rocknlock0000000",
    "title": "Rock'n'Lock",
    "url": "https://playin.com/embed/v1/demo/rocknlock0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildworlds000000",
    "title": "Wild Worlds™",
    "url": "https://playin.com/embed/v1/demo/wildworlds000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bassboss00000000",
    "title": "Bass Boss",
    "url": "https://playin.com/embed/v1/demo/bassboss00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "templeofnudges00",
    "title": "Temple of Nudges™",
    "url": "https://playin.com/embed/v1/demo/templeofnudges00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "10001nightsmegaw",
    "title": "10,001 Nights Megaways™",
    "url": "https://playin.com/embed/v1/demo/10001nightsmegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "scudamore0000000",
    "title": "Scudamore’s Super Stakes",
    "url": "https://playin.com/embed/v1/demo/scudamore0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "apacheway0000000",
    "title": "Apache Way",
    "url": "https://playin.com/embed/v1/demo/apacheway0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "reelrush20000000",
    "title": "Reel Rush 2™",
    "url": "https://playin.com/embed/v1/demo/reelrush20000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "majesticmysterie",
    "title": "Majestic Mysteries Power Reels™",
    "url": "https://playin.com/embed/v1/demo/majesticmysterie",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "goldengrimoire00",
    "title": "Golden Grimoire™",
    "url": "https://playin.com/embed/v1/demo/goldengrimoire00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dragonslckstacks",
    "title": "Dragon's Luck Power Reels",
    "url": "https://playin.com/embed/v1/demo/dragonslckstacks",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "strollingstaxx00",
    "title": "Strolling Staxx: Cubic Fruits™",
    "url": "https://playin.com/embed/v1/demo/strollingstaxx00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "serpentking00000",
    "title": "Serpent King",
    "url": "https://playin.com/embed/v1/demo/serpentking00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "turnyourfortune0",
    "title": "Turn Your Fortune™",
    "url": "https://playin.com/embed/v1/demo/turnyourfortune0",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "primatekingmegaw",
    "title": "Primate King Megaways™",
    "url": "https://playin.com/embed/v1/demo/primatekingmegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "mercyofthegods00",
    "title": "Mercy of the Gods™",
    "url": "https://playin.com/embed/v1/demo/mercyofthegods00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "flodder000000000",
    "title": "Flodder",
    "url": "https://playin.com/embed/v1/demo/flodder000000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildotron3000000",
    "title": "Wild-O-Tron 3000™",
    "url": "https://playin.com/embed/v1/demo/wildotron3000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "zaidasfortune000",
    "title": "Zaida’s Fortune™",
    "url": "https://playin.com/embed/v1/demo/zaidasfortune000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jinglespin000000",
    "title": "Jingle Spin",
    "url": "https://playin.com/embed/v1/demo/jinglespin000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bigcatrescuemega",
    "title": "Big Cat Rescue Megaways™",
    "url": "https://playin.com/embed/v1/demo/bigcatrescuemega",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "vikings000000000",
    "title": "Vikings Video Slot™",
    "url": "https://playin.com/embed/v1/demo/vikings000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "risquemegaways00",
    "title": "Risque Megaways™",
    "url": "https://playin.com/embed/v1/demo/risquemegaways00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildbazaar000000",
    "title": "Wild Bazaar™",
    "url": "https://playin.com/embed/v1/demo/wildbazaar000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bullsrunwild0000",
    "title": "Bulls Run Wild",
    "url": "https://playin.com/embed/v1/demo/bullsrunwild0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "mayhem0000000000",
    "title": "Mayhem",
    "url": "https://playin.com/embed/v1/demo/mayhem0000000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "winterwonders000",
    "title": "Winter Wonders",
    "url": "https://playin.com/embed/v1/demo/winterwonders000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "berryburst000000",
    "title": "Berryburst",
    "url": "https://playin.com/embed/v1/demo/berryburst000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "viralspiral00000",
    "title": "Viral Spiral",
    "url": "https://playin.com/embed/v1/demo/viralspiral00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "berryburstmax000",
    "title": "Berryburst MAX",
    "url": "https://playin.com/embed/v1/demo/berryburstmax000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "diamondroyale000",
    "title": "Diamond Royale",
    "url": "https://playin.com/embed/v1/demo/diamondroyale000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fairymirror00000",
    "title": "Fairytale Legends: Mirror Mirror™",
    "url": "https://playin.com/embed/v1/demo/fairymirror00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "narcosmexico0000",
    "title": "Narcos Mexico",
    "url": "https://playin.com/embed/v1/demo/narcosmexico0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jumanji000000000",
    "title": "Jumanji",
    "url": "https://playin.com/embed/v1/demo/jumanji000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "zillardking00000",
    "title": "Zillard King™",
    "url": "https://playin.com/embed/v1/demo/zillardking00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "lostrelics000000",
    "title": "Lost Relics™",
    "url": "https://playin.com/embed/v1/demo/lostrelics000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dragonsclusterbu",
    "title": "Dragons Clusterbuster™",
    "url": "https://playin.com/embed/v1/demo/dragonsclusterbu",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "archangels000000",
    "title": "Archangels: Salvation",
    "url": "https://playin.com/embed/v1/demo/archangels000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "genienights00000",
    "title": "Genie Nights",
    "url": "https://playin.com/embed/v1/demo/genienights00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "hotline000000000",
    "title": "Hotline™",
    "url": "https://playin.com/embed/v1/demo/hotline000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "fafababies000000",
    "title": "Fa Fa Babies",
    "url": "https://playin.com/embed/v1/demo/fafababies000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "hiddencoiofegypt",
    "title": "Coins of Egypt",
    "url": "https://playin.com/embed/v1/demo/hiddencoiofegypt",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "getthegoldinfini",
    "title": "Get the Gold Infinireels™",
    "url": "https://playin.com/embed/v1/demo/getthegoldinfini",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "asgardianstones0",
    "title": "Asgardian Stones",
    "url": "https://playin.com/embed/v1/demo/asgardianstones0",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "lastchancesaloon",
    "title": "Last Chance Saloon",
    "url": "https://playin.com/embed/v1/demo/lastchancesaloon",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "finn000000000000",
    "title": "Finn and the Swirly Spin",
    "url": "https://playin.com/embed/v1/demo/finn000000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "doggyrichesmegaw",
    "title": "Doggy Riches Megaways™",
    "url": "https://playin.com/embed/v1/demo/doggyrichesmegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "1942skywarrior00",
    "title": "1942: Sky Warrior",
    "url": "https://playin.com/embed/v1/demo/1942skywarrior00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "hustling00000000",
    "title": "Hustling",
    "url": "https://playin.com/embed/v1/demo/hustling00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "shangrila0000000",
    "title": "The Legend of Shangri-La: Cluster Pays™",
    "url": "https://playin.com/embed/v1/demo/shangrila0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "blazingclusters0",
    "title": "Blazing Clusters",
    "url": "https://playin.com/embed/v1/demo/blazingclusters0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wolfcub000000000",
    "title": "Wolf Cub™",
    "url": "https://playin.com/embed/v1/demo/wolfcub000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wildtundra000000",
    "title": "Wild Tundra",
    "url": "https://playin.com/embed/v1/demo/wildtundra000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "butterflystaxx00",
    "title": "Butterfly Staxx",
    "url": "https://playin.com/embed/v1/demo/butterflystaxx00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "jinglewaysmegawa",
    "title": "Jingle Ways Megaways™",
    "url": "https://playin.com/embed/v1/demo/jinglewaysmegawa",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jewelfruits00000",
    "title": "Fruit Spin™",
    "url": "https://playin.com/embed/v1/demo/jewelfruits00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "draculaawakening",
    "title": "Dracula Awakening",
    "url": "https://playin.com/embed/v1/demo/draculaawakening",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "scruffyduck00000",
    "title": "Scruffy Duck",
    "url": "https://playin.com/embed/v1/demo/scruffyduck00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "hothotchillipot0",
    "title": "Hot Hot Chilli Pot",
    "url": "https://playin.com/embed/v1/demo/hothotchillipot0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fairyhansel00000",
    "title": "Fairytale Legends: Hansel and Gretel",
    "url": "https://playin.com/embed/v1/demo/fairyhansel00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wildexpedition00",
    "title": "Wild Expedition",
    "url": "https://playin.com/embed/v1/demo/wildexpedition00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "junglespirir96f1",
    "title": "Jungle Spirit Megaways™",
    "url": "https://playin.com/embed/v1/demo/junglespirir96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "ancientsblessing",
    "title": "Ancients' Blessing",
    "url": "https://playin.com/embed/v1/demo/ancientsblessing",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "junglespirit0000",
    "title": "Jungle Spirit: Call of the Wild",
    "url": "https://playin.com/embed/v1/demo/junglespirit0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "hammergods000000",
    "title": "Hammer Gods",
    "url": "https://playin.com/embed/v1/demo/hammergods000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildwildwest0000",
    "title": "Wild Wild West: The Great Train Heist™",
    "url": "https://playin.com/embed/v1/demo/wildwildwest0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "beriched00000000",
    "title": "Beriched",
    "url": "https://playin.com/embed/v1/demo/beriched00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fortunehousepowe",
    "title": "Fortune House Power Reels™",
    "url": "https://playin.com/embed/v1/demo/fortunehousepowe",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "secretsofchristm",
    "title": "Secrets of Christmas™",
    "url": "https://playin.com/embed/v1/demo/secretsofchristm",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "lionshoard000000",
    "title": "Lion's Hoard",
    "url": "https://playin.com/embed/v1/demo/lionshoard000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fairyred00000000",
    "title": "Fairytale Legends: Red Riding Hood™",
    "url": "https://playin.com/embed/v1/demo/fairyred00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wellofwildsmegaw",
    "title": "Well of Wilds Megaways™",
    "url": "https://playin.com/embed/v1/demo/wellofwildsmegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "motorhead0000000",
    "title": "Motörhead™",
    "url": "https://playin.com/embed/v1/demo/motorhead0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "reptizillionspow",
    "title": "Reptizillions Power Reels™",
    "url": "https://playin.com/embed/v1/demo/reptizillionspow",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "highlights000000",
    "title": "Secrets of Atlantis",
    "url": "https://playin.com/embed/v1/demo/highlights000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dragonkinglegend",
    "title": "Dragon King: Legend of the Seas",
    "url": "https://playin.com/embed/v1/demo/dragonkinglegend",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jokerpro00000000",
    "title": "Joker Pro",
    "url": "https://playin.com/embed/v1/demo/jokerpro00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "ageofakkadia0000",
    "title": "Age of Akkadia",
    "url": "https://playin.com/embed/v1/demo/ageofakkadia0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "themepark0000000",
    "title": "Theme Park: Tickets of Fortune™",
    "url": "https://playin.com/embed/v1/demo/themepark0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "forever7s0000000",
    "title": "Forever 7's",
    "url": "https://playin.com/embed/v1/demo/forever7s0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "football00000000",
    "title": "Football: Champions Cup",
    "url": "https://playin.com/embed/v1/demo/football00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dynamiterichesme",
    "title": "Dynamite Riches Megaways™",
    "url": "https://playin.com/embed/v1/demo/dynamiterichesme",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jimihendrix00000",
    "title": "Jimi Hendrix Online Slot™",
    "url": "https://playin.com/embed/v1/demo/jimihendrix00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "shahmat000000000",
    "title": "Shah Mat",
    "url": "https://playin.com/embed/v1/demo/shahmat000000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "aloha00000000000",
    "title": "Aloha! Cluster Pays",
    "url": "https://playin.com/embed/v1/demo/aloha00000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "treasureminepowe",
    "title": "Treasure Mine Power Reels™",
    "url": "https://playin.com/embed/v1/demo/treasureminepowe",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "multipliermayhem",
    "title": "Drive: Multiplier Mayhem",
    "url": "https://playin.com/embed/v1/demo/multipliermayhem",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "nftmegaways00000",
    "title": "NFT Megaways™",
    "url": "https://playin.com/embed/v1/demo/nftmegaways00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "thewisecrackerli",
    "title": "The Wisecracker Lightning",
    "url": "https://playin.com/embed/v1/demo/thewisecrackerli",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "flowerschristmas",
    "title": "Flowers Christmas",
    "url": "https://playin.com/embed/v1/demo/flowerschristmas",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "neonlinks0000000",
    "title": "Neon Links",
    "url": "https://playin.com/embed/v1/demo/neonlinks0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fruitshopchristm",
    "title": "Fruit Shop Christmas",
    "url": "https://playin.com/embed/v1/demo/fruitshopchristm",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "tikifruitstotemf",
    "title": "Tiki Fruits: Totem Frenzy",
    "url": "https://playin.com/embed/v1/demo/tikifruitstotemf",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "koiprincess00000",
    "title": "Koi Princess™",
    "url": "https://playin.com/embed/v1/demo/koiprincess00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "mysticstaxx00000",
    "title": "Mystic Staxx",
    "url": "https://playin.com/embed/v1/demo/mysticstaxx00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "hooksheroes00000",
    "title": "Hook's Heroes",
    "url": "https://playin.com/embed/v1/demo/hooksheroes00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "riddleofthesphin",
    "title": "Riddle of the Sphinx",
    "url": "https://playin.com/embed/v1/demo/riddleofthesphin",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "dazzle0000000000",
    "title": "Dazzle Me",
    "url": "https://playin.com/embed/v1/demo/dazzle0000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "joeexotic0000000",
    "title": "Joe Exotic",
    "url": "https://playin.com/embed/v1/demo/joeexotic0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "neonstaxx0000000",
    "title": "Neon Staxx™",
    "url": "https://playin.com/embed/v1/demo/neonstaxx0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wildhotchilliree",
    "title": "Wild Hot Chilli Reels",
    "url": "https://playin.com/embed/v1/demo/wildhotchilliree",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "stickers00000000",
    "title": "Stickers™",
    "url": "https://playin.com/embed/v1/demo/stickers00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "harlecoin0000000",
    "title": "HarleCoin",
    "url": "https://playin.com/embed/v1/demo/harlecoin0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "kingofslots00000",
    "title": "King of Slots™",
    "url": "https://playin.com/embed/v1/demo/kingofslots00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "whatthefoxmegawa",
    "title": "What the Fox Megaways™",
    "url": "https://playin.com/embed/v1/demo/whatthefoxmegawa",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "colossalpinatas0",
    "title": "Spiñata Grande",
    "url": "https://playin.com/embed/v1/demo/colossalpinatas0",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "legendofathena00",
    "title": "Legend of Athena",
    "url": "https://playin.com/embed/v1/demo/legendofathena00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "steamtowerj0r100",
    "title": "Steam Tower™",
    "url": "https://playin.com/embed/v1/demo/steamtowerj0r100",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "vaultcracker0000",
    "title": "Vault Cracker",
    "url": "https://playin.com/embed/v1/demo/vaultcracker0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "pyramid000000000",
    "title": "Pyramid: Quest for Immortality™",
    "url": "https://playin.com/embed/v1/demo/pyramid000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "piratesplentymeg",
    "title": "Pirates Plenty Megaways™",
    "url": "https://playin.com/embed/v1/demo/piratesplentymeg",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "monkeys000000000",
    "title": "Go Bananas!™",
    "url": "https://playin.com/embed/v1/demo/monkeys000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "777strike0000000",
    "title": "777 Strike",
    "url": "https://playin.com/embed/v1/demo/777strike0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wishmasteroct000",
    "title": "The Wish Master™",
    "url": "https://playin.com/embed/v1/demo/wishmasteroct000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "nightroller00000",
    "title": "Night Roller",
    "url": "https://playin.com/embed/v1/demo/nightroller00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "regalbeasts00000",
    "title": "Regal Beasts",
    "url": "https://playin.com/embed/v1/demo/regalbeasts00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "cashultimate0000",
    "title": "Cash Ultimate",
    "url": "https://playin.com/embed/v1/demo/cashultimate0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fireflies0000000",
    "title": "Lights™",
    "url": "https://playin.com/embed/v1/demo/fireflies0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "primateking00000",
    "title": "Primate King",
    "url": "https://playin.com/embed/v1/demo/primateking00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildwater0000000",
    "title": "Wild Water™",
    "url": "https://playin.com/embed/v1/demo/wildwater0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dragonsfireinfin",
    "title": "Dragon's Fire Infinireels™",
    "url": "https://playin.com/embed/v1/demo/dragonsfireinfin",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "twinspin00000000",
    "title": "Twin Spin™",
    "url": "https://playin.com/embed/v1/demo/twinspin00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "dragonslckdeluxe",
    "title": "Dragon's Luck Deluxe",
    "url": "https://playin.com/embed/v1/demo/dragonslckdeluxe",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "secretofthestone",
    "title": "Secret of the Stones MAX™",
    "url": "https://playin.com/embed/v1/demo/secretofthestone",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "trillionaire0000",
    "title": "Trillionaire",
    "url": "https://playin.com/embed/v1/demo/trillionaire0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "reelrush00000000",
    "title": "Reel Rush™",
    "url": "https://playin.com/embed/v1/demo/reelrush00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "thorsvengeance00",
    "title": "Thor’s Vengeance",
    "url": "https://playin.com/embed/v1/demo/thorsvengeance00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "eggomatic0000000",
    "title": "EggOMatic",
    "url": "https://playin.com/embed/v1/demo/eggomatic0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bettyborisandboo",
    "title": "Betty, Boris and Boo",
    "url": "https://playin.com/embed/v1/demo/bettyborisandboo",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "spacewars0000000",
    "title": "Space Wars™",
    "url": "https://playin.com/embed/v1/demo/spacewars0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "agentroyale00000",
    "title": "Agent Royale",
    "url": "https://playin.com/embed/v1/demo/agentroyale00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildturkey000000",
    "title": "Wild Turkey™",
    "url": "https://playin.com/embed/v1/demo/wildturkey000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "warofgods0000000",
    "title": "War of Gods",
    "url": "https://playin.com/embed/v1/demo/warofgods0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "luckyangler00000",
    "title": "Lucky Angler: A Snowy Catch",
    "url": "https://playin.com/embed/v1/demo/luckyangler00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "regalstreak00000",
    "title": "Regal Streak",
    "url": "https://playin.com/embed/v1/demo/regalstreak00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "elements00000000",
    "title": "Elements: The Awakening",
    "url": "https://playin.com/embed/v1/demo/elements00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "sylvanspirits000",
    "title": "Sylvan Spirits",
    "url": "https://playin.com/embed/v1/demo/sylvanspirits000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jackhammer200000",
    "title": "Jack Hammer 2: Fishy Business",
    "url": "https://playin.com/embed/v1/demo/jackhammer200000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "jinglebellspower",
    "title": "Jingle Bells Power Reels",
    "url": "https://playin.com/embed/v1/demo/jinglebellspower",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "excalibur0000000",
    "title": "Excalibur",
    "url": "https://playin.com/embed/v1/demo/excalibur0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "10001nights00000",
    "title": "10,001 Nights",
    "url": "https://playin.com/embed/v1/demo/10001nights00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jackandbeanstalk",
    "title": "Jack and the Beanstalk™",
    "url": "https://playin.com/embed/v1/demo/jackandbeanstalk",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "yucatansmystery0",
    "title": "Yucatan’s Mystery",
    "url": "https://playin.com/embed/v1/demo/yucatansmystery0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "mythicmaiden0000",
    "title": "Mythic Maiden™",
    "url": "https://playin.com/embed/v1/demo/mythicmaiden0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "aurumcodex000000",
    "title": "Aurum Codex",
    "url": "https://playin.com/embed/v1/demo/aurumcodex000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "pathofdestiny000",
    "title": "Path of Destiny",
    "url": "https://playin.com/embed/v1/demo/pathofdestiny000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "robinhood0000000",
    "title": "Robin Hood: Shifting Riches",
    "url": "https://playin.com/embed/v1/demo/robinhood0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "goldentsar000000",
    "title": "Golden Tsar",
    "url": "https://playin.com/embed/v1/demo/goldentsar000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "flowers000000000",
    "title": "Flowers",
    "url": "https://playin.com/embed/v1/demo/flowers000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "hoardofposeidon0",
    "title": "Hoard of Poseidon",
    "url": "https://playin.com/embed/v1/demo/hoardofposeidon0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fruitsne00000000",
    "title": "Fruit Case",
    "url": "https://playin.com/embed/v1/demo/fruitsne00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "clashofthebeasts",
    "title": "Clash of the Beasts",
    "url": "https://playin.com/embed/v1/demo/clashofthebeasts",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "hallofgods000000",
    "title": "Hall of Gods™",
    "url": "https://playin.com/embed/v1/demo/hallofgods000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "luckyfridays0000",
    "title": "Lucky Fridays",
    "url": "https://playin.com/embed/v1/demo/luckyfridays0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jackhammer000000",
    "title": "Jack Hammer",
    "url": "https://playin.com/embed/v1/demo/jackhammer000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "wildoclock000000",
    "title": "Wild O'Clock",
    "url": "https://playin.com/embed/v1/demo/wildoclock000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "piggyriches00000",
    "title": "Piggy Riches™",
    "url": "https://playin.com/embed/v1/demo/piggyriches00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "24hourgrandprix0",
    "title": "24 Hour Grand Prix",
    "url": "https://playin.com/embed/v1/demo/24hourgrandprix0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "crystalmirror000",
    "title": "Crystal Mirror",
    "url": "https://playin.com/embed/v1/demo/crystalmirror000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "5families0000000",
    "title": "5 Families",
    "url": "https://playin.com/embed/v1/demo/5families0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "cirquedelafortun",
    "title": "Cirque de la Fortune",
    "url": "https://playin.com/embed/v1/demo/cirquedelafortun",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "megafortune00000",
    "title": "Mega Fortune™",
    "url": "https://playin.com/embed/v1/demo/megafortune00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "gonzosqumegaways",
    "title": "Gonzo's Quest™ Megaways™",
    "url": "https://playin.com/embed/v1/demo/gonzosqumegaways",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "reelsteal0000000",
    "title": "The Reel Steal™",
    "url": "https://playin.com/embed/v1/demo/reelsteal0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bombuster0000000",
    "title": "Bombuster",
    "url": "https://playin.com/embed/v1/demo/bombuster0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "megajoker0000000",
    "title": "Mega Joker",
    "url": "https://playin.com/embed/v1/demo/megajoker0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "cashvolt00000000",
    "title": "Cash Volt",
    "url": "https://playin.com/embed/v1/demo/cashvolt00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jackpot600000000",
    "title": "Jackpot 6000",
    "url": "https://playin.com/embed/v1/demo/jackpot600000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bountyraid000000",
    "title": "Bounty Raid",
    "url": "https://playin.com/embed/v1/demo/bountyraid000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "arabian000000000",
    "title": "Arabian Nights",
    "url": "https://playin.com/embed/v1/demo/arabian000000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "reelkeeper000000",
    "title": "Reel Keeper",
    "url": "https://playin.com/embed/v1/demo/reelkeeper000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "gemsgonewildpowe",
    "title": "Gems Gone Wild Power Reels",
    "url": "https://playin.com/embed/v1/demo/gemsgonewildpowe",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "multiplierriches",
    "title": "Multiplier Riches",
    "url": "https://playin.com/embed/v1/demo/multiplierriches",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "riostars00000000",
    "title": "Rio Stars",
    "url": "https://playin.com/embed/v1/demo/riostars00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "aztecspins000000",
    "title": "Aztec Spins",
    "url": "https://playin.com/embed/v1/demo/aztecspins000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "robinhoodswildfo",
    "title": "Robin Hood’s Wild Forest",
    "url": "https://playin.com/embed/v1/demo/robinhoodswildfo",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "atlantis00000000",
    "title": "Atlantis",
    "url": "https://playin.com/embed/v1/demo/atlantis00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "zeuslightningpow",
    "title": "Zeus Lightning Power Reels™",
    "url": "https://playin.com/embed/v1/demo/zeuslightningpow",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "thewildhatter000",
    "title": "The Wild Hatter",
    "url": "https://playin.com/embed/v1/demo/thewildhatter000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "diamondblitz0000",
    "title": "Diamond Blitz",
    "url": "https://playin.com/embed/v1/demo/diamondblitz0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "4squad0000000000",
    "title": "4Squad",
    "url": "https://playin.com/embed/v1/demo/4squad0000000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "vaultofanubis000",
    "title": "Vault of Anubis",
    "url": "https://playin.com/embed/v1/demo/vaultofanubis000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "goldencryptex000",
    "title": "Golden Cryptex",
    "url": "https://playin.com/embed/v1/demo/goldencryptex000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "rainbowjackpotsp",
    "title": "Rainbow Jackpots Power Lines",
    "url": "https://playin.com/embed/v1/demo/rainbowjackpotsp",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wingsofra0000000",
    "title": "Wings of Ra",
    "url": "https://playin.com/embed/v1/demo/wingsofra0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "dicedicedice0000",
    "title": "Dice Dice Dice",
    "url": "https://playin.com/embed/v1/demo/dicedicedice0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "piggyrichesmegaw",
    "title": "Piggy Riches Megaways™",
    "url": "https://playin.com/embed/v1/demo/piggyrichesmegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jewelscarabs0000",
    "title": "Jewel Scarabs",
    "url": "https://playin.com/embed/v1/demo/jewelscarabs0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "legendaryexcalib",
    "title": "Legendary Excalibur",
    "url": "https://playin.com/embed/v1/demo/legendaryexcalib",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "luckyoktoberfest",
    "title": "Lucky Oktoberfest",
    "url": "https://playin.com/embed/v1/demo/luckyoktoberfest",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "dynamiteriches00",
    "title": "Dynamite Riches",
    "url": "https://playin.com/embed/v1/demo/dynamiteriches00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "davincismystery0",
    "title": "Da Vinci's Mystery",
    "url": "https://playin.com/embed/v1/demo/davincismystery0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "eagleriches00000",
    "title": "Eagle Riches",
    "url": "https://playin.com/embed/v1/demo/eagleriches00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "mysteryreelspowe",
    "title": "Mystery Reels Power Reels™",
    "url": "https://playin.com/embed/v1/demo/mysteryreelspowe",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "dragonsluckmegaw",
    "title": "Dragon's Luck Megaways",
    "url": "https://playin.com/embed/v1/demo/dragonsluckmegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildelements0000",
    "title": "Wild Elements",
    "url": "https://playin.com/embed/v1/demo/wildelements0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fruitsnap0000000",
    "title": "Fruit Snap",
    "url": "https://playin.com/embed/v1/demo/fruitsnap0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "megarise00000000",
    "title": "Mega Rise",
    "url": "https://playin.com/embed/v1/demo/megarise00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "royalgems0000000",
    "title": "Royal Gems",
    "url": "https://playin.com/embed/v1/demo/royalgems0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "dragonsfiremegaw",
    "title": "Dragon's Fire Megaways™",
    "url": "https://playin.com/embed/v1/demo/dragonsfiremegaw",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wellofwishes0000",
    "title": "Well of Wishes",
    "url": "https://playin.com/embed/v1/demo/wellofwishes0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "goldenleprechaun",
    "title": "Golden Leprechaun Megaways™",
    "url": "https://playin.com/embed/v1/demo/goldenleprechaun",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "piratespeforgold",
    "title": "Pirates Plenty Battle for Gold",
    "url": "https://playin.com/embed/v1/demo/piratespeforgold",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "mysticwheel00000",
    "title": "Mystic Wheel",
    "url": "https://playin.com/embed/v1/demo/mysticwheel00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "phoenixfwerreels",
    "title": "Phoenix Fire Power Reels™",
    "url": "https://playin.com/embed/v1/demo/phoenixfwerreels",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildcatsmultilin",
    "title": "Wild Cats Multiline",
    "url": "https://playin.com/embed/v1/demo/wildcatsmultilin",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "winescalator0000",
    "title": "Win Escalator",
    "url": "https://playin.com/embed/v1/demo/winescalator0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jackpotquest0000",
    "title": "Jackpot Quest",
    "url": "https://playin.com/embed/v1/demo/jackpotquest0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fivestarpowerree",
    "title": "Five Star Power Reels",
    "url": "https://playin.com/embed/v1/demo/fivestarpowerree",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "reelkingmega0000",
    "title": "Reel King Mega",
    "url": "https://playin.com/embed/v1/demo/reelkingmega0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "megadragon000000",
    "title": "Mega Dragon",
    "url": "https://playin.com/embed/v1/demo/megadragon000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "megapyramid00000",
    "title": "Mega Pyramid",
    "url": "https://playin.com/embed/v1/demo/megapyramid00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "devilsnumber0000",
    "title": "Devil's Number",
    "url": "https://playin.com/embed/v1/demo/devilsnumber0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "mysteryreelsmega",
    "title": "Mystery Reels Megaways™",
    "url": "https://playin.com/embed/v1/demo/mysteryreelsmega",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "piratesplenty000",
    "title": "Pirates Plenty",
    "url": "https://playin.com/embed/v1/demo/piratesplenty000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "vickyventura0000",
    "title": "Vicky Ventura",
    "url": "https://playin.com/embed/v1/demo/vickyventura0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "theequalizer0000",
    "title": "The Equalizer",
    "url": "https://playin.com/embed/v1/demo/theequalizer0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "thorslightning00",
    "title": "Thor’s Lightning",
    "url": "https://playin.com/embed/v1/demo/thorslightning00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "gemtastic0000000",
    "title": "Gemtastic",
    "url": "https://playin.com/embed/v1/demo/gemtastic0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "spintown00000000",
    "title": "Spin Town",
    "url": "https://playin.com/embed/v1/demo/spintown00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "thegreatesttrain",
    "title": "The Greatest Train Robbery",
    "url": "https://playin.com/embed/v1/demo/thegreatesttrain",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "tikifruits000000",
    "title": "Tiki Fruits",
    "url": "https://playin.com/embed/v1/demo/tikifruits000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jackinapot000000",
    "title": "Jack in a Pot",
    "url": "https://playin.com/embed/v1/demo/jackinapot000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "piggypirates0000",
    "title": "Piggy Pirates",
    "url": "https://playin.com/embed/v1/demo/piggypirates0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "ninjaways0000000",
    "title": "Ninja Ways",
    "url": "https://playin.com/embed/v1/demo/ninjaways0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fortunecharm0000",
    "title": "Fortune Charm",
    "url": "https://playin.com/embed/v1/demo/fortunecharm0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "reactor000000000",
    "title": "Reactor",
    "url": "https://playin.com/embed/v1/demo/reactor000000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "totemlightningpo",
    "title": "Totem Lightning Power Reels™",
    "url": "https://playin.com/embed/v1/demo/totemlightningpo",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "flamingfox000000",
    "title": "Flaming Fox",
    "url": "https://playin.com/embed/v1/demo/flamingfox000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "dragonsfire00000",
    "title": "Dragon's Fire",
    "url": "https://playin.com/embed/v1/demo/dragonsfire00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fruitblox0000000",
    "title": "Fruit blox",
    "url": "https://playin.com/embed/v1/demo/fruitblox0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jesterspins00000",
    "title": "Jester Spins",
    "url": "https://playin.com/embed/v1/demo/jesterspins00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "mayangods0000000",
    "title": "Mayan Gods",
    "url": "https://playin.com/embed/v1/demo/mayangods0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildcircus000000",
    "title": "Wild Circus",
    "url": "https://playin.com/embed/v1/demo/wildcircus000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "sumospins0000000",
    "title": "Sumo Spins",
    "url": "https://playin.com/embed/v1/demo/sumospins0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "esqueletomariach",
    "title": "Esqueleto Mariachi",
    "url": "https://playin.com/embed/v1/demo/esqueletomariach",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "laserfruit000000",
    "title": "Laser Fruit",
    "url": "https://playin.com/embed/v1/demo/laserfruit000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "reddiamond000000",
    "title": "Red Diamond",
    "url": "https://playin.com/embed/v1/demo/reddiamond000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "emeralddiamond00",
    "title": "Emerald Diamond",
    "url": "https://playin.com/embed/v1/demo/emeralddiamond00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "midasgold0000000",
    "title": "Midas Gold",
    "url": "https://playin.com/embed/v1/demo/midasgold0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildnords0000000",
    "title": "Wild Nords",
    "url": "https://playin.com/embed/v1/demo/wildnords0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "snowwildandthe7f",
    "title": "Snow Wild and the Seven Features",
    "url": "https://playin.com/embed/v1/demo/snowwildandthe7f",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "treasuremine0000",
    "title": "Treasure Mine",
    "url": "https://playin.com/embed/v1/demo/treasuremine0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "rocketmen0000000",
    "title": "Rocket Men",
    "url": "https://playin.com/embed/v1/demo/rocketmen0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "masquerade000000",
    "title": "Masquerade",
    "url": "https://playin.com/embed/v1/demo/masquerade000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "reelheist0000000",
    "title": "Reel Heist",
    "url": "https://playin.com/embed/v1/demo/reelheist0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "crazygenie000000",
    "title": "Crazy Genie",
    "url": "https://playin.com/embed/v1/demo/crazygenie000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "luckydevil000000",
    "title": "Lucky Little Devil",
    "url": "https://playin.com/embed/v1/demo/luckydevil000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "mysteryfruit0000",
    "title": "Mystery Reels",
    "url": "https://playin.com/embed/v1/demo/mysteryfruit0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "raslegend0000000",
    "title": "Ra's Legend",
    "url": "https://playin.com/embed/v1/demo/raslegend0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "threemusketeers0",
    "title": "Three Musketeers",
    "url": "https://playin.com/embed/v1/demo/threemusketeers0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "tenelements00000",
    "title": "Ten Elements",
    "url": "https://playin.com/embed/v1/demo/tenelements00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "cinderella000000",
    "title": "Cinderella's Ball",
    "url": "https://playin.com/embed/v1/demo/cinderella000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "luckyeaster00000",
    "title": "Lucky Easter",
    "url": "https://playin.com/embed/v1/demo/luckyeaster00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "liondance0000000",
    "title": "Lion Dance",
    "url": "https://playin.com/embed/v1/demo/liondance0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "grandwheel000000",
    "title": "Grand Wheel",
    "url": "https://playin.com/embed/v1/demo/grandwheel000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "luckyvalentine00",
    "title": "Lucky Valentine",
    "url": "https://playin.com/embed/v1/demo/luckyvalentine00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "elvenmagic000000",
    "title": "Elven Magic",
    "url": "https://playin.com/embed/v1/demo/elvenmagic000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "arcadebomb000000",
    "title": "Arcade Bomb",
    "url": "https://playin.com/embed/v1/demo/arcadebomb000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "imperialpalace00",
    "title": "Imperial Palace",
    "url": "https://playin.com/embed/v1/demo/imperialpalace00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "luckyfortunecat0",
    "title": "Lucky Fortune Cat",
    "url": "https://playin.com/embed/v1/demo/luckyfortunecat0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "persianfortune00",
    "title": "Persian Fortune",
    "url": "https://playin.com/embed/v1/demo/persianfortune00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "stage88800000000",
    "title": "Stage 888",
    "url": "https://playin.com/embed/v1/demo/stage88800000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildwildchest000",
    "title": "Wild Wild Chest",
    "url": "https://playin.com/embed/v1/demo/wildwildchest000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fivestar00000000",
    "title": "Five Star",
    "url": "https://playin.com/embed/v1/demo/fivestar00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "rainbowjackpots0",
    "title": "Rainbow Jackpots",
    "url": "https://playin.com/embed/v1/demo/rainbowjackpots0",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "luckyhalloween00",
    "title": "Lucky Halloween",
    "url": "https://playin.com/embed/v1/demo/luckyhalloween00",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fortunehouse0000",
    "title": "Fortune House",
    "url": "https://playin.com/embed/v1/demo/fortunehouse0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "ancientscript000",
    "title": "Ancient Script",
    "url": "https://playin.com/embed/v1/demo/ancientscript000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "gemsgonewild0000",
    "title": "Gems Gone Wild",
    "url": "https://playin.com/embed/v1/demo/gemsgonewild0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "templeofgold0000",
    "title": "Golden Temple",
    "url": "https://playin.com/embed/v1/demo/templeofgold0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "pussnboots000000",
    "title": "Puss'n Boots",
    "url": "https://playin.com/embed/v1/demo/pussnboots000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "goldenoffer00000",
    "title": "Golden Offer",
    "url": "https://playin.com/embed/v1/demo/goldenoffer00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "threekingdoms000",
    "title": "Three Kingdoms",
    "url": "https://playin.com/embed/v1/demo/threekingdoms000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "epicjourney00000",
    "title": "Epic Journey ",
    "url": "https://playin.com/embed/v1/demo/epicjourney00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "goldstar00000000",
    "title": "Gold Star",
    "url": "https://playin.com/embed/v1/demo/goldstar00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "bluediamond00000",
    "title": "Blue Diamond",
    "url": "https://playin.com/embed/v1/demo/bluediamond00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "megajade00000000",
    "title": "Mega Jade",
    "url": "https://playin.com/embed/v1/demo/megajade00000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "chinesetreasures",
    "title": "Chinese Treasures",
    "url": "https://playin.com/embed/v1/demo/chinesetreasures",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jadecharms000000",
    "title": "Jade Charms",
    "url": "https://playin.com/embed/v1/demo/jadecharms000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "jinglebells00000",
    "title": "Jingle Bells",
    "url": "https://playin.com/embed/v1/demo/jinglebells00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "luckywizard00000",
    "title": "Lucky Wizard",
    "url": "https://playin.com/embed/v1/demo/luckywizard00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "magicgate0000000",
    "title": "Magic Gate",
    "url": "https://playin.com/embed/v1/demo/magicgate0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "oceanfortune0000",
    "title": "Ocean Fortune",
    "url": "https://playin.com/embed/v1/demo/oceanfortune0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "redphoenixrising",
    "title": "Phoenix",
    "url": "https://playin.com/embed/v1/demo/redphoenixrising",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "divineways000000",
    "title": "Divine Ways",
    "url": "https://playin.com/embed/v1/demo/divineways000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "fortunefest00000",
    "title": "Fortune Fest",
    "url": "https://playin.com/embed/v1/demo/fortunefest00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildfight0000000",
    "title": "Wild Fight",
    "url": "https://playin.com/embed/v1/demo/wildfight0000000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "wildspartans0000",
    "title": "Wild Spartans",
    "url": "https://playin.com/embed/v1/demo/wildspartans0000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "godofwealth00000",
    "title": "God of Wealth",
    "url": "https://playin.com/embed/v1/demo/godofwealth00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "goldenlotus00000",
    "title": "Golden Lotus",
    "url": "https://playin.com/embed/v1/demo/goldenlotus00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "demonbeatsr96f10",
    "title": "Demon Beats",
    "url": "https://playin.com/embed/v1/demo/demonbeatsr96f10",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "whatsupwitcr96f1",
    "title": "What's Up? Witches",
    "url": "https://playin.com/embed/v1/demo/whatsupwitcr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "deadalive3r96f10",
    "title": "Dead or Alive™ 3: Wanted",
    "url": "https://playin.com/embed/v1/demo/deadalive3r96f10",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "deadwestr96f1000",
    "title": "Dead West",
    "url": "https://playin.com/embed/v1/demo/deadwestr96f1000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "gonzosquestr96f1",
    "title": "Gonzo's Quest II: Return to El Dorado",
    "url": "https://playin.com/embed/v1/demo/gonzosquestr96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "divinefortur96f1",
    "title": "Divine Fortune Black",
    "url": "https://playin.com/embed/v1/demo/divinefortur96f1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "BloodAndShadow2",
    "title": "Blood & Shadow 2",
    "url": "https://playin.com/embed/v1/demo/BloodAndShadow2",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "BloodAndShadow",
    "title": "Blood & Shadow",
    "url": "https://playin.com/embed/v1/demo/BloodAndShadow",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "blackjack3ne0000",
    "title": "Blackjack",
    "url": "https://playin.com/embed/v1/demo/blackjack3ne0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "ameriroulette3ne",
    "title": "American Roulette",
    "url": "https://playin.com/embed/v1/demo/ameriroulette3ne",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "Mental",
    "title": "Mental",
    "url": "https://playin.com/embed/v1/demo/Mental",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "alohaxmas0000000",
    "title": "Aloha! Christmas",
    "url": "https://playin.com/embed/v1/demo/alohaxmas0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "divinemegaways00",
    "title": "Divine Fortune Megaways",
    "url": "https://playin.com/embed/v1/demo/divinemegaways00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "discodanny000000",
    "title": "Disco Danny",
    "url": "https://playin.com/embed/v1/demo/discodanny000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "BarbarianFury",
    "title": "Barbarian Fury",
    "url": "https://playin.com/embed/v1/demo/BarbarianFury",
    "providerId": "nolimit-city",
    "providerName": "Nolimit City"
  },
  {
    "id": "casinoholdemne00",
    "title": "Casino Hold'em Poker",
    "url": "https://playin.com/embed/v1/demo/casinoholdemne00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "deadoralive2fb00",
    "title": "Dead or Alive 2",
    "url": "https://playin.com/embed/v1/demo/deadoralive2fb00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "halloweenjack000",
    "title": "Halloween Jack™",
    "url": "https://playin.com/embed/v1/demo/halloweenjack000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "doublestacks0000",
    "title": "Double Stacks",
    "url": "https://playin.com/embed/v1/demo/doublestacks0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bloodsuckers2000",
    "title": "Blood Suckers 2",
    "url": "https://playin.com/embed/v1/demo/bloodsuckers2000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "roulette2advne00",
    "title": "Roulette Advanced",
    "url": "https://playin.com/embed/v1/demo/roulette2advne00",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "godsoffortune000",
    "title": "Divine Fortune",
    "url": "https://playin.com/embed/v1/demo/godsoffortune000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bonanza",
    "title": "Bonanza",
    "url": "https://playin.com/embed/v1/demo/bonanzav60000000",
    "providerId": "big-time-gaming",
    "providerName": "Big Time Gaming"
  },
  {
    "id": "dragonsluck00000",
    "title": "Dragon's Luck",
    "url": "https://playin.com/embed/v1/demo/dragonsluck00000",
    "providerId": "red-tiger",
    "providerName": "Red Tiger"
  },
  {
    "id": "baccarat2ne00000",
    "title": "Baccarat professional series",
    "url": "https://playin.com/embed/v1/demo/baccarat2ne00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "jacksmultihandn1",
    "title": "Jacks or Better Double Up",
    "url": "https://playin.com/embed/v1/demo/jacksmultihandn1",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "roulettesne00000",
    "title": "Roulette Touch",
    "url": "https://playin.com/embed/v1/demo/roulettesne00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "starburst",
    "title": "Starburst™",
    "url": "https://playin.com/embed/v1/demo/starburstr000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "fruitshop0000000",
    "title": "Fruit Shop",
    "url": "https://playin.com/embed/v1/demo/fruitshop0000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "ghostpirates0000",
    "title": "Ghost Pirates™",
    "url": "https://playin.com/embed/v1/demo/ghostpirates0000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "gonzo",
    "title": "Gonzo's Quest",
    "url": "https://playin.com/embed/v1/demo/eldorado00000000",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "bloodsuckersj0r2",
    "title": "Blood Suckers",
    "url": "https://playin.com/embed/v1/demo/bloodsuckersj0r2",
    "providerId": "netent",
    "providerName": "NetEnt"
  },
  {
    "id": "deadoralive00000",
    "title": "Dead or Alive",
    "url": "https://playin.com/embed/v1/demo/deadoralive00000",
    "providerId": "netent",
    "providerName": "NetEnt"
  }
].concat(HACKSAW_GAMES, BGAMING_GAMES, GAMZIX_GAMES, AVATARUX_GAMES, THREE_OAKS_GAMES, RELAX_GAMES);

export function getGameFacts(game) {
  const facts = HACKSAW_GAME_DETAILS[game.id] ?? BGAMING_GAME_DETAILS[game.id] ?? OTHER_GAME_DETAILS[game.id];
  const payout = HACKSAW_PUBLISHED_RTP[game.id] ?? EVOLUTION_PUBLISHED_RTP[game.id] ?? PROVIDER_PUBLISHED_RTP[game.id];
  if (!facts) return payout;
  if (!payout || facts.rtp != null) return facts;
  return { ...payout, ...facts, rtpSource: payout.rtpSource ?? payout.source };
}

// Keep imported records for saved-account history and future cover review.
// Every public browsing and player surface uses the same approved-cover catalog.
export const GAMES = ALL_GAMES.filter(game => Object.hasOwn(GAME_ARTWORK, game.id));
const providerCounts = new Map();
for (const game of GAMES) providerCounts.set(game.providerId, (providerCounts.get(game.providerId) || 0) + 1);
export const PROVIDERS = PROVIDER_DEFINITIONS
  .map(({ id, name }) => ({ id, name, count: providerCounts.get(id) || 0 }))
  .filter(provider => provider.count > 0);

for (const game of ALL_GAMES) {
  if (getProviderDemoUrl(game)) continue;
  const url = new URL(game.url);
  if (game.providerId === 'gamzix') {
    if (url.origin !== 'https://link.gamzix.com' || url.username || url.password || url.search || url.hash ||
        !/^\/[A-Za-z0-9-]+$/.test(url.pathname) || !/^\d+$/.test(game.providerGameId)) {
      throw new Error('Unexpected official Gamzix demo record: ' + game.id);
    }
    continue;
  }
  if (game.providerId === 'bgaming') {
    if (!['https://demo.bgaming-network.com', 'https://bgaming-network.com'].includes(url.origin) || url.username || url.password ||
        !/^[A-Za-z0-9]+$/.test(game.providerGameId) ||
        url.pathname !== `/play/${game.providerGameId}/FUN` ||
        (url.searchParams.has('server') && url.searchParams.get('server') !== 'demo')) {
      throw new Error('Unexpected official BGaming demo record: ' + game.id);
    }
    continue;
  }
  if (game.providerId === 'hacksaw-gaming') {
    if (url.origin !== 'https://www.hacksawgaming.com' || url.username || url.password ||
        !/^\d+$/.test(game.providerGameId) || game.id !== `hacksaw-${game.providerGameId}`) {
      throw new Error('Unexpected official Hacksaw game record: ' + game.id);
    }
    continue;
  }
  if (url.origin !== 'https://playin.com' || !url.pathname.startsWith('/embed/v1/demo/') || url.username || url.password) {
    throw new Error('Unexpected public demo URL for ' + game.id);
  }
}
