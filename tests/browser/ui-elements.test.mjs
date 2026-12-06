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
  const release = 'deaf123';
  const [templateRequest] = await Promise.all([
    page.waitForRequest(request => request.resourceType() === 'fetch' && new URL(request.url()).pathname === new URL(base).pathname),
    page.evaluate(async version => {
      const { getAppTemplate } = await import(`./ui-elements-source.js?v=${version}`);
      await getAppTemplate();
    }, release),
  ]);
  assert.equal(new URL(templateRequest.url()).searchParams.get('v'), release, 'Gallery markup and styles follow the module release');
  const visibleFamilies = () => page.locator('.library-section:visible').evaluateAll(sections =>
    sections.map(section => section.getAttribute('aria-labelledby')));
  assert.deepEqual(await visibleFamilies(), ['fields-title']);

  const fields = page.locator('section[aria-labelledby="fields-title"]');
  const scoped = fields.getByRole('searchbox');
  await scoped.fill('Nunchucks');
  await fields.getByText(/^[1-9]\d* matching games?$/).waitFor();
  await fields.getByRole('button', { name: 'Clear search' }).click();
  assert.equal(await scoped.inputValue(), '');
  assert.ok(await scoped.evaluate(el => el === document.activeElement));

  const opener = fields.getByRole('button', { name: 'Search games', exact: true });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Search all games' });
  const fullSearch = dialog.getByRole('searchbox');
  await fullSearch.waitFor();
  assert.ok(await fullSearch.evaluate(el => el === document.activeElement));
  await fullSearch.fill('Nunchucks');
  await dialog.getByRole('button', { name: 'View Nunchucks by NetEnt' }).waitFor();
  await fullSearch.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await opener.evaluate(el => el === document.activeElement));
  assert.equal(new URL(page.url()).hash, '#fields-title');

  const name = fields.getByLabel('Display name', { exact: true });
  assert.equal(await fields.locator('[data-state="focus"]').count(), 0);
  await name.click();
  assert.ok(await name.evaluate(el => el === document.activeElement));
  await name.press('Tab');
  assert.ok(await name.evaluate(el => el !== document.activeElement));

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
    const sizes = await fields.locator('input:not([type="checkbox"]), select, textarea').evaluateAll(inputs =>
      inputs.map(input => {
        const field = input.closest('.ui-field-shell') || input;
        const style = getComputedStyle(field);
        return {
          type: input.type, height: field.getBoundingClientRect().height,
          radius: style.borderRadius, inset: style.paddingInlineStart, font: getComputedStyle(input).fontSize,
        };
      }));
    for (const field of sizes) {
      assert.equal(field.radius, '10px');
      assert.equal(field.inset, '12px');
      assert.equal(field.font, '16px');
      if (field.type === 'textarea') assert.ok(field.height > 48);
      else assert.equal(field.height, field.type === 'search' ? 44 : 48);
    }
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
