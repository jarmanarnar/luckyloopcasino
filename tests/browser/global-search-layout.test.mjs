import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';

test('mobile search keeps its controls clear of the status bar, scrolls results independently and restores the selected card', async t => {
  const server = createAppServer();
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
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(8_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 44, bottom: 34 } });

  await page.goto(`http://127.0.0.1:${server.address().port}/luckyloopcasino/#/`);
  const open = page.getByRole('region', { name: 'Browse games' }).getByRole('button', { name: 'Search games' });
  await open.click();
  const dialog = page.getByRole('dialog', { name: 'Search all games' });
  const input = dialog.getByRole('searchbox');
  const close = dialog.getByRole('button', { name: 'Close search' });
  await input.waitFor();
  const measure = async () => ({
    inputY: (await input.boundingBox()).y,
    closeY: (await close.boundingBox()).y,
    shellScroll: await dialog.evaluate(el => el.scrollTop),
    pageScroll: await page.evaluate(() => window.scrollY),
  });
  const before = await measure();
  assert.ok(before.inputY >= 44 && before.closeY >= 44, 'Search controls clear the top safe area');

  const filters = dialog.locator('.global-search__filters');
  const initialFiltersY = (await filters.boundingBox()).y;
  const card = dialog.getByRole('list', { name: 'Games', exact: true }).getByRole('button').last();
  await card.scrollIntoViewIfNeeded();
  assert.deepEqual(await measure(), before, 'Scrolling results keeps the controls, the shell and the lobby in place');
  const body = dialog.locator('.global-search__body');
  const scrollPosition = await body.evaluate(el => el.scrollTop);
  assert.ok(scrollPosition > 200, 'The results body actually scrolled');
  assert.ok(Math.abs((await filters.boundingBox()).y + scrollPosition - initialFiltersY) <= 1, 'Filters scroll with results');
  const label = await card.getAttribute('aria-label');
  await card.click();
  await page.getByRole('button', { name: 'Back to search results' }).click();
  await dialog.waitFor();
  assert.ok(Math.abs(await body.evaluate(el => el.scrollTop) - scrollPosition) <= 1, 'Restores nested scroll');
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), label);

  // Simulate a landscape keyboard that shrinks and pans the visual viewport
  // without changing the layout viewport, as distinct from resizing the whole window.
  await page.setViewportSize({ width: 844, height: 390 });
  await input.focus();
  await page.evaluate(() => {
    Object.defineProperties(window.visualViewport, {
      height: { configurable: true, get: () => 230 },
      offsetTop: { configurable: true, get: () => 20 },
    });
    window.visualViewport.dispatchEvent(new Event('resize'));
  });
  await page.waitForFunction(() => {
    const rect = document.querySelector('#global-search-dialog').getBoundingClientRect();
    return Math.abs(rect.top - 20) <= 1 && Math.abs(rect.bottom - 250) <= 1;
  });
  assert.ok((await close.boundingBox()).y >= 20 + 44, 'Close remains reachable below the safe area');
  assert.ok((await body.boundingBox()).height > 0, 'Results retain their own visible area above the keyboard');
  await close.click();
  await dialog.waitFor({ state: 'hidden' });
  await page.waitForFunction(el => el === document.activeElement, await open.elementHandle(), { timeout: 8_000 });
});
