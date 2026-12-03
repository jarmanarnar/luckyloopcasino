import assert from 'node:assert/strict';
import test from 'node:test';
import { IDBFactory } from 'fake-indexeddb';
import { openDemoAccount } from '../public/demo-account.js';
import { createAuthRouter, requiresAccount } from '../public/auth-routing.js';
import { parseRoute } from '../public/routes.js';
import { openAccountStore } from '../public/demo-account-store.js';

const credentials = { email: 'demo@example.test', password: 'LocalDemo37!', accepted: true };

test('registration, logout and login keep one player, one wallet and the original ledger', async () => {
  const indexedDB = new IDBFactory();
  let account = await openDemoAccount({ indexedDB, scope: undefined, catalogIds: ['alpha'] });
  try {
    const before = account.getSnapshot();
    assert.deepEqual(before.wallet.balances, { GC: 0, SC: 0 });
    assert.equal(account.isSignedIn(), false);
    assert.equal((await account.claimDaily()).ok, false, 'guests cannot credit the wallet');
    assert.equal((await account.claimTask('welcome-member')).ok, false, 'public achievement browsing does not authorize claims');
    assert.equal((await account.register({ ...credentials, accepted: false })).ok, false);
    assert.equal((await account.register({ ...credentials, password: 'short' })).ok, false);
    assert.equal((await account.register({ ...credentials, email: ' DEMO@example.test ' })).ok, true);
    assert.equal(account.isSignedIn(), true);
    assert.deepEqual(account.getSnapshot().wallet.balances, { GC: 0, SC: 0 }, 'registration does not grant starting coins');
    assert.equal(account.getSnapshot().identity.email, 'demo@example.test');
    assert.equal(account.getSnapshot().auth, undefined, 'credentials are never returned to UI snapshots');
    const persisted = await openAccountStore({ indexedDB, create: () => { throw new Error('Account already exists'); } });
    try {
      const saved = await persisted.read();
      assert.equal(saved.auth.credential.hash.length, 32);
      assert.equal(saved.auth.credential.salt.length, 16);
      assert.equal(JSON.stringify(saved).includes(credentials.password), false, 'the database never stores the password as text');
    } finally { persisted.close(); }
    assert.deepEqual(account.getSnapshot().ledger, before.ledger);
    await account.claimDaily();
    const credited = account.getSnapshot();
    assert.deepEqual(credited.wallet.balances, { GC: 1000, SC: 0 });
    await account.logout();
    assert.equal(account.isSignedIn(), false);
    assert.equal(account.getSnapshot().identity.email, null);
    assert.equal((await account.claimTask('welcome-member')).ok, false, 'signed-out members cannot claim a previously earned achievement');
    assert.equal((await account.toggleFavorite('alpha')).ok, false);
    assert.equal((await account.register(credentials)).ok, false, 'registering again never replaces an existing account');
    assert.equal((await account.login({ email: credentials.email, password: 'WrongPassword37!' })).ok, false);
    assert.equal((await account.login({ email: 'other@example.test', password: credentials.password })).ok, false);
    assert.equal((await account.login(credentials)).ok, true);
    assert.equal(account.getSnapshot().playerId, before.playerId);
    assert.deepEqual(account.getSnapshot().wallet, credited.wallet);
    assert.deepEqual(account.getSnapshot().ledger, credited.ledger);
    assert.equal((await account.claimDaily()).ok, false);
    account.close();
    account = await openDemoAccount({ indexedDB, scope: undefined, catalogIds: ['alpha'] });
    assert.equal(account.isSignedIn(), true);
    assert.equal(account.getSnapshot().playerId, before.playerId);
    assert.equal(JSON.stringify(account.getSnapshot()).includes(credentials.password), false);
  } finally { account.close(); }
});

test('concurrent registrations cannot bind two identities or recreate balances', async () => {
  const indexedDB = new IDBFactory();
  const a = await openDemoAccount({ indexedDB, scope: undefined });
  const b = await openDemoAccount({ indexedDB, scope: undefined });
  try {
    const attempts = await Promise.all([a.register(credentials),b.register({ ...credentials, email: 'other@example.test' })]);
    assert.equal(attempts.filter(result => result.ok).length, 1);
    await a.refresh(); await b.refresh();
    assert.equal(a.getSnapshot().playerId, b.getSnapshot().playerId);
    assert.equal(a.getSnapshot().ledger.length, 2);
    await a.logout(); await b.refresh();
    assert.equal(b.isSignedIn(), false);
    assert.equal((await b.claimDaily()).ok, false, 'authorization reads the committed session in the same transaction');
  } finally { a.close(); b.close(); }
});

test('one-click entry starts identical independent demos and preserves progress across return visits', async () => {
  const openFresh = indexedDB => openDemoAccount({ indexedDB, scope: undefined });
  const browser = new IDBFactory();
  const first = await openFresh(browser);
  const otherTab = await openFresh(browser);
  const otherBrowser = await openFresh(new IDBFactory());
  try {
    const enter = account => account.resumeDemo({ createIfMissing: true, accepted: true });
    const guest = first.getSnapshot();
    assert.equal((await first.resumeDemo({ createIfMissing: true })).ok, false);
    assert.equal((await first.resumeDemo({ createIfMissing: true, accepted: false })).ok, false);
    assert.deepEqual(first.getSnapshot(), guest);
    const results = await Promise.all([enter(first), enter(otherTab), enter(otherBrowser)]);
    assert.ok(results.every(result => result.ok));
    const initial = first.getSnapshot();
    const independent = otherBrowser.getSnapshot();
    assert.equal(initial.signedIn, true);
    assert.equal(initial.identity.email, null);
    assert.equal(initial.playerId, otherTab.getSnapshot().playerId);
    assert.notEqual(initial.playerId, independent.playerId);
    assert.deepEqual(initial.member.profile, independent.member.profile);
    assert.deepEqual(initial.wallet.balances, independent.wallet.balances);
    assert.equal(initial.ledger.length, 2);

    await first.claimDaily();
    await first.logout();
    assert.equal((await otherTab.resumeDemo()).ok, true);
    await first.refresh();
    assert.equal(first.getSnapshot().playerId, initial.playerId);
    assert.equal(first.getSnapshot().wallet.balances.GC, 1000);
    assert.equal(otherBrowser.getSnapshot().wallet.balances.GC, 0);
    assert.equal(first.getSnapshot().identity.registeredAt, initial.identity.registeredAt);
    await first.logout();
    assert.equal((await first.register(credentials)).ok, true);
    assert.equal(first.getSnapshot().identity.registeredAt, initial.identity.registeredAt);
    assert.equal(first.getSnapshot().wallet.balances.GC, 1000);
    await first.logout();
    assert.equal((await first.login(credentials)).ok, true);
  } finally { first.close(); otherTab.close(); otherBrowser.close(); }
});

test('saved demo entry needs no remembered credentials and never replaces the account or repeats credits', async () => {
  const indexedDB = new IDBFactory();
  const account = await openDemoAccount({ indexedDB, scope: undefined, catalogIds: ['alpha'] });
  try {
    const empty = account.getSnapshot();
    assert.equal((await account.resumeDemo()).ok, false, 'recovery alone must not create an account');
    assert.deepEqual(account.getSnapshot(), empty);
    await account.register(credentials);
    await account.saveProfile({ displayName: 'Saved Player', avatar: '★' });
    await account.toggleFavorite('alpha');
    await account.claimDaily();
    await account.logout();
    const saved = account.getSnapshot();
    const results = await Promise.all([account.resumeDemo(), account.resumeDemo()]);
    assert.ok(results.every(result => result.ok));
    assert.equal(account.isSignedIn(), true);
    assert.equal(account.getSnapshot().playerId, saved.playerId);
    assert.deepEqual(account.getSnapshot().wallet, saved.wallet);
    assert.deepEqual(account.getSnapshot().ledger, saved.ledger);
    assert.deepEqual(account.getSnapshot().member, saved.member);
    assert.equal((await account.claimDaily()).ok, false);
    await account.logout();
    assert.equal((await account.login(credentials)).ok, true, 'the original password remains valid');
  } finally { account.close(); }
});

test('credential-free demo entry is refused for a non-test account', async () => {
  const indexedDB = new IDBFactory();
  const account = await openDemoAccount({ indexedDB, scope: undefined });
  const persisted = await openAccountStore({ indexedDB, create: () => { throw new Error('Existing account'); } });
  try {
    await account.register(credentials);
    await account.logout();
    await persisted.transact(current => ({ account: { ...current, isTest: false, revision: current.revision + 1 }, result: { ok: true } }));
    assert.equal((await account.resumeDemo()).ok, false);
    assert.equal((await account.resumeDemo({ createIfMissing: true, accepted: true })).ok, false);
    assert.equal(account.isSignedIn(), false);
  } finally { persisted.close(); account.close(); }
});

test('public browsing stays open while account, purchase and game actions require login', () => {
  for (const route of [{ type: 'home' },{ type: 'category', categoryId: 'fruit' },{ type: 'providers' },
    { type: 'game-details', gameId: 'alpha' },
    { type: 'search' },{ type: 'feature', pageId: 'support' },{ type: 'feature', pageId: 'achievements' }]) {
    assert.equal(requiresAccount(route), false);
  }
  for (const route of [{ type: 'game', gameId: 'alpha' },{ type: 'favorites' },{ type: 'store' },
    ...['profile','history','settings','redeem','notifications'].map(pageId=>({type:'feature',pageId}))]) {
    assert.equal(requiresAccount(route), true);
  }
});

test('guests can open achievements by deep link, navigation and browser history without an auth prompt', () => {
  const achievements = { type: 'feature', pageId: 'achievements' };
  let route = achievements;
  const listeners = [], prompts = [], mounted = [];
  const raw = {
    getRoute: () => route,
    subscribe(fn, { priority = 0 } = {}) { listeners.push({ fn, priority }); },
    navigate(next) { route = next; for (const listener of [...listeners].sort((a, b) => a.priority - b.priority)) listener.fn(route); },
  };
  const router = createAuthRouter(raw, { isSignedIn: () => false }, requested => prompts.push(requested));
  assert.deepEqual(router.getRoute(), achievements, 'initial achievement deep link is not replaced with home');
  router.subscribe(next => mounted.push(next));
  router.navigate({ type: 'home' });
  router.navigate(achievements);
  assert.deepEqual(mounted.at(-1), achievements, 'sidebar and footer navigation mounts the public page');
  raw.navigate({ type: 'home' });
  raw.navigate(achievements);
  assert.deepEqual(mounted.at(-1), achievements, 'browser Back and Forward can restore the public page');
  assert.deepEqual(prompts, []);
  router.navigate({ type: 'feature', pageId: 'profile' });
  assert.deepEqual(router.getRoute(), achievements, 'a private destination remains blocked from the public page');
  assert.deepEqual(prompts, [{ type: 'feature', pageId: 'profile' }]);
});

test('a guest opening a player link sees the public game details behind the login prompt', () => {
  let route = parseRoute('#game=alpha'), signedIn = false;
  const listeners = [], prompts = [], mounted = [];
  const raw = {
    getRoute: () => route,
    subscribe(fn, { priority = 0 } = {}) { listeners.push({ fn, priority }); },
    navigate(next) { route = next; for (const listener of [...listeners].sort((a,b)=>a.priority-b.priority)) listener.fn(route); },
  };
  const router = createAuthRouter(raw, { isSignedIn: () => signedIn }, request => prompts.push(request));
  const details = { type: 'game-details', gameId: 'alpha' };
  assert.deepEqual(router.getRoute(), details);
  assert.deepEqual(prompts, [details]);
  router.subscribe(next=>mounted.push(next.type));
  raw.navigate(parseRoute('#game=alpha'));
  assert.deepEqual(router.getRoute(), details, 'browser history cannot expose a playable session');
  assert.ok(mounted.every(type => type === 'game-details'));
  signedIn = true;
  router.navigate(prompts.at(-1));
  assert.deepEqual(router.getRoute(), details, 'successful login returns to the game with its coin chooser');
});

test('guests can browse game details by link, card and history while Play requires sign-in', () => {
  const first = parseRoute('#/games/alpha?from=%23%2Fscratchcards');
  const second = parseRoute('#/games/beta');
  const play = parseRoute('#game=alpha&from=%23%2Fgames%2Falpha');
  let route = first;
  let signedIn = false;
  const subscribers = [], prompts = [], mounted = [];
  const raw = {
    getRoute: () => route,
    subscribe(fn, { priority = 0 } = {}) { subscribers.push({ fn, priority }); },
    navigate(next) {
      route = next;
      for (const listener of [...subscribers].sort((a, b) => a.priority - b.priority)) listener.fn(route);
    },
  };
  const router = createAuthRouter(raw, { isSignedIn: () => signedIn }, requested => prompts.push(requested));
  assert.deepEqual(router.getRoute(), first, 'a fresh deep link stays on the requested game');
  router.subscribe(next => mounted.push(next));
  router.navigate(second);
  raw.navigate(first);
  assert.deepEqual(mounted, [second, first]);
  assert.deepEqual(prompts, []);
  router.navigate(play);
  assert.deepEqual(router.getRoute(), first, 'the guest can dismiss Login and continue viewing the same game');
  assert.deepEqual(prompts, [play]);
  signedIn = true;
  router.navigate(prompts[0]);
  assert.deepEqual(mounted.at(-1), play, 'successful sign-in resumes the selected game');
});
