import assert from 'node:assert/strict';
import { once } from 'node:events';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';
import { checkCatalogJourney, checkMobileCatalogJourney } from './catalog-journey.mjs';

test('players browse scoped catalogs from the menu and return from full-screen search on desktop and mobile', { timeout: 120_000 }, async t => {
  const dist = new URL('../../dist/', import.meta.url);
  await access(new URL('index.html', dist));
  const server = createAppServer({ publicRoot: fileURLToPath(dist) });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    const closed = once(server, 'close');
    server.close();
    server.closeAllConnections();
    return closed;
  });

  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  t.after(() => browser.close());
  const baseUrl = `http://127.0.0.1:${server.address().port}/luckyloopcasino/`;
  for (const [name, options, journey] of [
    ['desktop', { viewport: { width: 1440, height: 900 } }, checkCatalogJourney],
    ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, checkMobileCatalogJourney],
  ]) {
    await t.test(name, async device => {
      const page = await browser.newPage(options);
      device.after(() => page.close());
      page.setDefaultTimeout(10_000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await journey(page, baseUrl);
      assert.deepEqual(errors, [], 'Uncaught browser errors during the catalog journey');
    });
  }
});
