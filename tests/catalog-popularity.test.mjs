import assert from 'node:assert/strict';
import test from 'node:test';
import { IDBFactory } from 'fake-indexeddb';
import { getPopularityScores, importPopularityHistory, setServerPopularityScores, subscribePopularity } from '../public/catalog-popularity.js';
import { openDemoAccount } from '../public/demo-account.js';
import { openServerAccount } from '../public/server-account.js';

function memoryStorage() {
  const values = new Map();
  return {
    get length() { return values.size; },
    key: i => [...values.keys()][i] ?? null,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
}

test('weekly popularity counts distinct local players, ignores future/reward events and expires old plays', () => {
  const day = 86400000, now = Date.UTC(2026, 11, 4, 18);
  const play = (gameId, daysAgo) => ({ type: 'game', gameId, at: new Date(now - daysAgo * day).toISOString() });
  const storage = memoryStorage();
  const alice = [play('alpha', 1), play('alpha', 0), play('beta', 6.5), play('expired', 7), play('future', -2),
    { ...play('reward', 0), type: 'reward' }];
  const bob = [play('alpha', 2)];
  importPopularityHistory('alice', alice, storage, now);
  importPopularityHistory('bob', bob, storage, now);
  const count = storage.length;
  importPopularityHistory('alice', alice, storage, now);
  assert.equal(storage.length, count);
  assert.deepEqual(getPopularityScores(storage, now), new Map([['alpha', 2], ['beta', 1]]));
  assert.deepEqual(getPopularityScores(storage, now + 5 * day), new Map([['alpha', 1]]));
  importPopularityHistory('alice', [], storage, now + 7 * day);
  assert.deepEqual(getPopularityScores(storage, now + 7 * day), new Map());
  assert.equal(storage.length, 0);
});

test('only committed visits update Popular; re-opening, logging out and deleting respect account state', async () => {
  const storage = memoryStorage(), indexedDB = new IDBFactory();
  const config = { indexedDB, storage, catalogIds: ['alpha'] }, game = { id: 'alpha', title: 'Alpha' };
  let updates = 0;
  const unsubscribe = subscribePopularity(() => { updates++; });
  let account = await openDemoAccount(config);
  try {
    assert.equal((await account.recordGameVisit(game)).ok, false);
    assert.equal(getPopularityScores(storage).size, 0);
    await account.resumeDemo({ createIfMissing: true, accepted: true });
    await account.recordPageVisit('game-details');
    assert.equal(getPopularityScores(storage).size, 0);
    await account.recordGameVisit(game);
    assert.equal(updates, 1);
    await account.recordGameVisit(game);
    assert.deepEqual(getPopularityScores(storage), new Map([['alpha', 1]]));
    await account.logout();
    assert.equal(getPopularityScores(storage).get('alpha'), 1);
    account.close();
    account = await openDemoAccount(config);
    await account.resumeDemo();
    await account.deleteAccount();
    assert.equal(getPopularityScores(storage).size, 0);
  } finally { unsubscribe(); account.close(); }
});

test('the server account hydrates shared scores and publishes changes independent of private account revision', async () => {
  let scores = { alpha: 2 }, updates = 0;
  const unsubscribe = subscribePopularity(() => updates++);
  const account = await openServerAccount({ fetch: async () => ({ json: async () => ({
    member: {}, snapshot: { playerId: 'server-guest', signedIn: false, revision: 0 },
    popularityScores: scores, result: { ok: true },
  }) }) });
  try {
    assert.deepEqual(getPopularityScores(), new Map([['alpha', 2]]));
    await account.refresh();
    assert.equal(updates, 1);
    scores = { alpha: 3, beta: 1 };
    await account.refresh();
    assert.equal(updates, 2);
    assert.deepEqual(getPopularityScores(), new Map([['alpha', 3], ['beta', 1]]));
    scores = {};
    await account.refresh();
    assert.equal(getPopularityScores().size, 0);
  } finally { account.close(); unsubscribe(); setServerPopularityScores(null); }
});
