import assert from 'node:assert/strict';
import test from 'node:test';
import { restartSession, takeSessionIntent } from '../public/session-reload.js';

function page(hash, initialState = {}) {
  const location = new URL('https://example.test/demo/?preview=1' + hash);
  const reloads = [];
  location.reload = () => reloads.push(location.href);
  const history = {
    state: initialState,
    replaceState(state, _, url) {
      this.state = structuredClone(state);
      if (url !== undefined) location.href = new URL(url, location).href;
    },
  };
  return { location, history, reloads };
}

test('ordinary sign-in reloads the current document and preserves the URL and its scroll state', () => {
  const state = { loopRoute: { id: 2, index: 1, scroll: { x: 0, y: 468 } }, other: 'keep' };
  const scope = page('#/games/nunchucksr96f100?from=%23%2F', state);
  const url = scope.location.href;
  restartSession({}, undefined, scope);
  assert.deepEqual(scope.reloads, [url]);
  assert.deepEqual(scope.history.state, state);
  assert.equal(takeSessionIntent(scope), null);
});

test('logout reloads the guest lobby and resets the former route’s catalog and scroll position', () => {
  const scope = page('#/favorites', {
    loopRoute: { id: 4, index: 3, scroll: { x: 0, y: 725 }, catalogLimit: 96 }, other: 'keep',
    loopSessionIntent: { type: 'profile' },
  });
  restartSession({ route: { type: 'home' } }, undefined, scope);
  assert.deepEqual(scope.reloads, ['https://example.test/demo/?preview=1#/']);
  assert.deepEqual(scope.history.state, { loopRoute: { id: 4, index: 3, scroll: { x: 0, y: 0 } }, other: 'keep' });
  assert.equal(takeSessionIntent(scope), null);
});

test('a mobile login waits for popup history to return to its base before reloading the requested route', () => {
  const scope = page('#/', { loopPopup: { keys: ['login'] } });
  let afterTraversal;
  const popup = { beforeNavigate(action) { afterTraversal = action; return true; } };
  restartSession({ route: { type: 'favorites', query: 'space' } }, popup, scope);
  assert.deepEqual(scope.reloads, []);
  assert.equal(scope.location.hash, '#/');
  scope.history.state = { base: true };
  afterTraversal();
  assert.deepEqual(scope.reloads, ['https://example.test/demo/?preview=1#/favorites?q=space']);
  assert.deepEqual(scope.history.state, { base: true });
});

test('only UI intent fields survive the document reload and a later refresh cannot replay them', () => {
  const scope = page('#/achievements', { other: 'keep' });
  restartSession({ resume: { type: 'verification', channel: 'email', email: 'example@example.test', password: 'discard' } }, undefined, scope);
  assert.deepEqual(scope.history.state.loopSessionIntent, { type: 'verification', channel: 'email' });
  assert.deepEqual(takeSessionIntent(scope), { type: 'verification', channel: 'email' });
  assert.equal(takeSessionIntent(scope), null);
  assert.deepEqual(scope.history.state, { other: 'keep' });
  assert.equal(scope.location.hash, '#/achievements');
});
