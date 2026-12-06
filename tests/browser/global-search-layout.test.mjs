import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';

async function startSearchDemo(t) {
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
  return { browser, baseUrl: `http://127.0.0.1:${server.address().port}/luckyloopcasino/` };
}

const hasFocus = locator => locator.evaluate(el => el === document.activeElement);
const fieldBorder = input => input.evaluate(el => getComputedStyle(el.form).borderTopColor);

test('catalog and fullscreen search preserve their focus and border through typing and clearing', async t => {
  const { browser, baseUrl } = await startSearchDemo(t);
  for (const width of [390, 1440]) {
    await t.test(`${width}px`, async device => {
      const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width === 390, hasTouch: width === 390 });
      device.after(() => page.close());
      page.setDefaultTimeout(8_000);

      await page.goto(baseUrl + '#/games');
      const catalog = page.locator('#catalog-page-search-input');
      await catalog.waitFor();
      assert.equal(await hasFocus(catalog), false);
      const idleBorder = await fieldBorder(catalog);
      await catalog.click();
      assert.ok(await hasFocus(catalog));
      assert.equal(await fieldBorder(catalog), idleBorder);

      async function clearUsingKeyboard(input, clear, expectedBorder) {
        await input.fill('roulette');
        await input.press('Tab');
        assert.ok(await hasFocus(clear));
        assert.equal(await fieldBorder(input), expectedBorder);
        await clear.press('Enter');
        assert.equal(await input.inputValue(), '');
        assert.ok(await hasFocus(input));
        assert.equal(await fieldBorder(input), expectedBorder);
      }
      await clearUsingKeyboard(catalog, page.locator('#catalog-search-clear'), idleBorder);

      await page.goto(baseUrl + '#/');
      const open = page.getByRole('region', { name: 'Browse games' }).getByRole('button', { name: 'Search games' });
      await open.click();
      const dialog = page.getByRole('dialog', { name: 'Search all games' });
      const input = dialog.getByRole('searchbox');
      await input.waitFor();
      assert.ok(await hasFocus(input));
      const activeBorder = await dialog.evaluate(el => {
        const sample = document.createElement('span');
        sample.style.color = 'var(--surface-active)';
        el.append(sample);
        const color = getComputedStyle(sample).color;
        sample.remove();
        return color;
      });
      assert.equal(await fieldBorder(input), activeBorder);
      await clearUsingKeyboard(input, dialog.getByRole('button', { name: 'Clear search' }), activeBorder);
      await input.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      await page.waitForFunction(button => document.activeElement === button, await open.elementHandle());
    });
  }
});

test('mobile search keeps its controls clear of the status bar, scrolls results independently and restores the selected card', async t => {
  const { browser, baseUrl } = await startSearchDemo(t);
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(8_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 44, bottom: 34 } });

  await page.goto(baseUrl + '#/');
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
