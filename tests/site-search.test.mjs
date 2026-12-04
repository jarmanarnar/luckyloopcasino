import assert from 'node:assert/strict';
import test from 'node:test';
import { initSiteSearch } from '../public/site-search.js';
import { initRouter } from '../public/routes.js';
import { routeBrowser } from './helpers/route-browser.mjs';

test('search retains the scoped page, loaded cards and scroll through writing, opening a result and Back', () => {
  const browser = routeBrowser('#/slots?provider=bgaming');
  const router = initRouter({ window: browser.scope });
  const renders = [], opens = [], closes = [];
  let actions;
  const { pageRouter, openSearch } = initSiteSearch({
    router, account: { isSignedIn: () => false },
    createOverlay(callbacks) {
      actions = callbacks;
      return { open: value => opens.push(value), close: options => closes.push(options) };
    },
  });
  const trigger = {};
  pageRouter.subscribe(page => renders.push(page.type));
  browser.scroll(520);
  router.saveCatalogLimit(70);
  openSearch({ returnFocusTo: trigger });
  assert.equal(opens[0].trigger, trigger);
  assert.equal(opens[0].gameTypeId, undefined);
  assert.equal(opens[0].providerId, undefined);
  actions.onChange({ query: 'poker', gameTypeId: 'table', providerId: 'netent', sort: 'added' });
  assert.equal(browser.entries.length, 2);
  assert.equal(pageRouter.getRoute().providerId, 'bgaming');
  assert.deepEqual(renders, []);
  actions.onGame('example');
  assert.equal(closes.at(-1).restoreFocus, false);
  browser.move(-1);
  browser.flush();
  assert.deepEqual(renders, ['game-details', 'family']);
  assert.equal(opens.at(-1).query, 'poker');
  assert.equal(opens.at(-1).gameTypeId, 'table');
  assert.equal(opens.at(-1).providerId, 'netent');
  assert.equal(opens.at(-1).sort, 'added');
  assert.equal(pageRouter.getCatalogLimit(), 70);
  actions.onChange({ query: '', gameTypeId: '', providerId: '', sort: '' });
  assert.equal(router.getRoute().providerId, undefined);
  actions.onClose();
  browser.flush();
  assert.equal(browser.scope.location.hash, '#/slots?provider=bgaming');
  assert.equal(browser.scope.scrollY, 520);
  assert.equal(closes.at(-1).restoreFocus, true);
});
