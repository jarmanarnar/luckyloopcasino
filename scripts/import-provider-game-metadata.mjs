import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AVATARUX_GAMES } from '../public/avatarux-games.js';
import { GAMZIX_GAMES } from '../public/gamzix-games.js';

// Input: a snapshot directory containing gamzix-avatarux/gamzix-all-games.json
// and avatarux-expansion/pages/<slug>.html, as captured from the studios.
const root = fileURLToPath(new URL('../', import.meta.url));
const input = process.argv[2] || path.join(root, 'artifacts/provider-expansion-20261123');
const output = process.argv[3] || path.join(root, 'public/provider-game-metadata.js');
const feed = JSON.parse(await readFile(path.join(input, 'gamzix-avatarux/gamzix-all-games.json'), 'utf8'));
const byProviderId = new Map(feed.map(record => [String(record.game_id), record]));
if (byProviderId.size !== feed.length) throw new Error('Duplicate Gamzix game IDs in source');
const details = {};

for (const game of GAMZIX_GAMES) {
  const record = byProviderId.get(game.providerGameId);
  if (!record || game.pageUrl.replace(/\/$/, '') !== `https://gamzix.com/games/${record.slug}`) {
    throw new Error(`Gamzix source mismatch for ${game.id}`);
  }
  const entry = { source: game.pageUrl };
  // The provider explicitly distinguishes rtp_default from rtp_available.
  // A strategy-dependent range cannot be represented by a single badge.
  const percent = /^(\d+(?:\.\d+)?)%$/.exec(record.rtp_default?.trim());
  if (percent && Number(percent[1]) > 0 && Number(percent[1]) <= 100) {
    entry.rtp = Number(percent[1]);
    entry.rtpScope = 'published';
  }
  if (Number.isSafeInteger(record.max_win_multiplier) && record.max_win_multiplier > 0) {
    entry.maxWinMultiplier = record.max_win_multiplier;
  }
  // Gamzix's game pages render volatility as filled stars on a six-star scale.
  if (Number.isInteger(record.volatility) && record.volatility > 0 && record.volatility <= 6) {
    entry.volatility = `${record.volatility} / 6`;
  }
  const fixedLines = /^(\d+)(?:\s*\((?:fixed|paylines)\)|\s+pay\s*lines?)$/i.exec(record.lines);
  if (fixedLines) entry.paylines = Number(fixedLines[1]);
  const featureKeys = [['hold_the_spin', 'Hold the Spin'], ['free_spins', 'Free Spins'], ['buy_bonus', 'Bonus Buy']];
  const features = featureKeys.filter(([field]) => record[field] === true).map(([, label]) => label);
  if (features.length) entry.features = features;
  details[game.id] = entry;
}

for (const game of AVATARUX_GAMES) {
  const slug = new URL(game.pageUrl).pathname.split('/')[2];
  const html = await readFile(path.join(input, 'avatarux-expansion/pages', slug + '.html'), 'utf8');
  if (!html.includes(`<link rel="canonical" href="${game.pageUrl}"`)) {
    throw new Error(`AvatarUX source mismatch for ${game.id}`);
  }
  const attributes = new Map();
  for (const match of html.matchAll(/<h3 class="h5">([^<]+)<\/h3>\s*<\/div>\s*<span\b[^>]*>([\s\S]*?)<\/span>\s*<\/div>/g)) {
    attributes.set(match[1].trim(), match[2]);
  }
  const entry = { source: game.pageUrl };
  const potential = /^(?:x\s*)?([\d,]+)(?:\s*x)?$/i.exec(attributes.get('Win Potential')?.trim());
  if (potential) entry.maxWinMultiplier = Number(potential[1].replaceAll(',', ''));
  const variances = [...(attributes.get('Variance') || '').matchAll(/<span class="single-slug">([^<]+)<\/span>/g)];
  if (variances.length) entry.volatility = variances.map(match => match[1].trim()).join(' / ');
  // These pages list several RTP variants without identifying the default.
  if (Object.keys(entry).length > 1) details[game.id] = entry;
}

const header = '// Provider game-page facts. Regenerate with scripts/import-provider-game-metadata.mjs.\n';
await writeFile(output, `${header}export const OTHER_GAME_DETAILS = Object.freeze(${JSON.stringify(details, null, 2)});\n`);
