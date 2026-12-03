import assert from 'node:assert/strict';
import test from 'node:test';
import { initCoinChooser } from '../public/coin-chooser.js';

function chooser(options) {
  const nodes = {};
  for (const id of ['game-play-gc', 'game-play-sc', 'game-play-confirm', 'game-coin-feedback']) {
    nodes[id] = {
      addEventListener(type, handler) { this[type] = handler; },
      setAttribute(name, value) { this[name] = value; },
    };
  }
  const document = { querySelector: selector => nodes[selector.slice(1)], addEventListener() {} };
  const api = initCoinChooser({ document, ...options });
  return { api, gc: nodes['game-play-gc'], sc: nodes['game-play-sc'], play: nodes['game-play-confirm'], status: nodes['game-coin-feedback'] };
}

test('a currency write failure restores the previous coin, announces the problem and allows a retry', async () => {
  let attempts = 0;
  const p = chooser({ async onSelect() { if (++attempts === 1) throw new Error('Offline'); } });
  await p.sc.click();
  assert.equal(p.gc['aria-pressed'], 'true');
  assert.equal(p.sc['aria-pressed'], 'false');
  assert.match(p.status.textContent, /Gold Coins is still selected/);
  await p.sc.click();
  assert.equal(p.status.textContent, '');
  assert.equal(p.sc['aria-pressed'], 'true');
});

test('a pending play action rejects duplicate clicks and a reset clears obsolete feedback', async () => {
  const deferred = Promise.withResolvers();
  let calls = 0;
  const p = chooser({ onPlay() { calls++; return deferred.promise; } });
  const play = p.play.click();
  assert.equal(p.play.disabled, true);
  await p.play.click();
  assert.equal(calls, 1);
  deferred.reject(new Error('Currency unavailable'));
  await play;
  assert.equal(p.play.disabled, false);
  assert.match(p.status.textContent, /try again/);
  p.api.reset();
  assert.equal(p.status.textContent, '');

  const oldRequest = Promise.withResolvers();
  const next = chooser({ onSelect: () => oldRequest.promise });
  const selection = next.sc.click();
  next.api.reset('SC');
  oldRequest.reject(new Error('Previous game failed'));
  await selection;
  assert.equal(next.sc['aria-pressed'], 'true');
  assert.equal(next.status.textContent, '');
});
