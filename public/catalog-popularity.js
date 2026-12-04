// The account server supplies site-wide aggregates. Static previews use
// launches recorded on this browser, with the same seven-day player metric.
const DAY = 86400000;
const WEEK = 7 * DAY;
const PREFIX = 'cop-coin:catalog-play:v1:';
const listeners = new Set();
let serverScores = null;

function notify() {
  for (const listener of listeners) {
    try { listener(); } catch (error) { console.error('Unable to update the Popular games view:', error); }
  }
}

function browserStorage() {
  try { return globalThis.window?.localStorage; } catch { return undefined; }
}

function removeMatching(storage, matches) {
  const expired = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(PREFIX) && matches(key.slice(PREFIX.length).split(':'))) expired.push(key);
  }
  for (const key of expired) storage.removeItem(key);
  return expired.length > 0;
}

export function importPopularityHistory(playerId, history, storage = browserStorage(), now = Date.now()) {
  if (!storage || !playerId || !Array.isArray(history)) return;
  let changed = false;
  try {
    changed = removeMatching(storage, ([at]) => Number(at) <= now - WEEK);
    for (const entry of history) {
      if (entry?.type !== 'game' || !entry.gameId) continue;
      const at = Date.parse(entry.at);
      if (!Number.isFinite(at) || at <= now - WEEK || at > now) continue;
      // An immutable key per recorded launch keeps imports idempotent and
      // concurrent tabs from overwriting each other's more recent visits.
      const key = PREFIX + [at, encodeURIComponent(playerId), encodeURIComponent(entry.gameId)].join(':');
      if (storage.getItem(key) !== null) continue;
      storage.setItem(key, '1');
      changed = true;
    }
  } catch { /* The account's committed game visit remains authoritative. */ }
  if (changed) notify();
}

export function clearPopularityHistory(playerId, storage = browserStorage()) {
  if (!storage || !playerId) return;
  try {
    const id = encodeURIComponent(playerId);
    if (removeMatching(storage, ([, player]) => player === id)) notify();
  } catch { /* Storage may already have been cleared. */ }
}

export function setServerPopularityScores(scores) {
  if (scores === null) {
    if (serverScores === null) return;
    serverScores = null;
  } else {
    const next = new Map(Object.entries(scores).filter(([, count]) => Number.isSafeInteger(count) && count > 0));
    if (serverScores?.size === next.size && [...next].every(([id, n]) => serverScores.get(id) === n)) return;
    serverScores = next;
  }
  notify();
}

export function getPopularityScores(storage = browserStorage(), now = Date.now()) {
  if (serverScores) return new Map(serverScores);
  const players = new Map();
  if (!storage) return players;
  try {
    for (let i = storage.length - 1; i >= 0; i--) {
      const key = storage.key(i);
      if (!key?.startsWith(PREFIX)) continue;
      const [time, player, gameKey] = key.slice(PREFIX.length).split(':');
      const at = Number(time);
      if (!player || !gameKey || !Number.isFinite(at) || at <= now - WEEK || at > now) continue;
      let gameId;
      try { gameId = decodeURIComponent(gameKey); } catch { continue; }
      if (!players.has(gameId)) players.set(gameId, new Set());
      players.get(gameId).add(player);
    }
  } catch { /* Storage access can be disabled while the app is running. */ }
  return new Map(Array.from(players, ([gameId, ids]) => [gameId, ids.size]));
}

export function subscribePopularity(listener, scope = globalThis.window) {
  const onStorage = event => {
    if (event.key === null || event.key?.startsWith(PREFIX)) listener();
  };
  listeners.add(listener);
  scope?.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    scope?.removeEventListener('storage', onStorage);
  };
}
