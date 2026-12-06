import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';

test('the gallery uses real controls, searches across families and isolates saved lighting drafts', async t => {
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
  const page = await browser.newPage({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(8_000);
  const base = `http://127.0.0.1:${server.address().port}/luckyloopcasino/`;
  await page.goto(base + 'ui-elements.html#fields-title');
  const ready = page.locator('#library-content[aria-busy="false"]');
  await ready.waitFor();
  const visibleFamilies = () => page.locator('.library-section:visible').evaluateAll(sections =>
    sections.map(section => section.getAttribute('aria-labelledby')));
  assert.deepEqual(await visibleFamilies(), ['fields-title']);

  const fields = page.locator('section[aria-labelledby="fields-title"]');
  const password = fields.getByLabel('Password', { exact: true });
  await fields.getByRole('button', { name: 'Show password' }).click();
  assert.equal(await password.getAttribute('type'), 'text');
  await fields.getByRole('button', { name: 'Hide password' }).click();
  assert.equal(await password.getAttribute('type'), 'password');

  const nav = page.locator('#library-links');
  await nav.locator('a[href="#tabs-title"]').click();
  assert.deepEqual(await visibleFamilies(), ['tabs-title']);
  const search = page.locator('#library-search');
  await search.fill('password');
  assert.ok((await visibleFamilies()).includes('fields-title'), 'Search finds fields from the tabs section');
  await search.fill('unmatched-example-8376');
  assert.ok(await page.locator('#library-empty').isVisible());
  await search.fill('');
  assert.deepEqual(await visibleFamilies(), ['tabs-title']);

  await nav.locator('a[href="#all"]').click();
  for (const viewport of [{ width: 1280, height: 820 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 1, `Gallery fits the ${viewport.width}px viewport`);
  }

  await nav.locator('a[href="#lighting-title"]').click();
  const sample = page.locator('.light-editor__sample');
  const background = element => getComputedStyle(element).backgroundImage;
  const defaultLight = await sample.evaluate(background);
  await page.getByRole('button', { name: 'אדום', exact: true }).click();
  const draftLight = await sample.evaluate(background);
  assert.notEqual(draftLight, defaultLight);
  await page.reload();
  await ready.waitFor();
  assert.equal(await sample.evaluate(background), draftLight);
  assert.equal(await page.locator('#light-strength-blue').inputValue(), '0');

  await page.goto(base + '#/');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  const auth = page.getByRole('dialog', { name: 'Login', exact: true });
  assert.equal(await auth.evaluate(background), defaultLight, 'The demo uses the shared default, independent of gallery drafts');
});
