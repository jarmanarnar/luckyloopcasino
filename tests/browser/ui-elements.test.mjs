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
  const context = await browser.newContext({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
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
  const baseFamilies = ['buttons-title', 'fields-title', 'tabs-title'];
  assert.deepEqual(await visibleFamilies(), baseFamilies);
  await checkVerificationAndSupport(page, base);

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
  await nav.locator('a[href="#buttons-title"]').click();
  await checkSharedCorners(page, base);
  await nav.locator('a[href="#tabs-title"]').click();
  assert.deepEqual(await visibleFamilies(), baseFamilies);
  const search = page.locator('#library-search');
  await search.fill('password');
  assert.ok((await visibleFamilies()).includes('fields-title'), 'Search finds fields from the tabs section');
  await search.fill('unmatched-example-8376');
  assert.ok(await page.locator('#library-empty').isVisible());
  await search.fill('');
  assert.deepEqual(await visibleFamilies(), baseFamilies);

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
      assert.equal(field.radius, '6px');
      assert.equal(field.inset, '12px');
      assert.equal(field.font, '16px');
      if (field.type === 'textarea') assert.ok(field.height > 48);
      else assert.equal(field.height, field.type === 'search' ? 44 : 48);
    }
  }

  await page.locator('.library-mobile-picker').selectOption('lighting-title');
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

  await checkRewardsControl(page, base);
  await page.goto(base + '#/');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  const auth = page.getByRole('dialog', { name: 'Login', exact: true });
  assert.equal(await auth.evaluate(background), defaultLight, 'The demo uses the shared default, independent of gallery drafts');
});

async function checkVerificationAndSupport(gallery, base) {
  const verification = gallery.locator('#sample-verification-fields');
  const gallerySupport = gallery.locator('#sample-support-fields');
  const phone = verification.locator('input[type="tel"]:enabled');
  const code = verification.locator('input[autocomplete="one-time-code"]:enabled');
  const email = gallery.locator('#fields-auth-email');
  const site = await gallery.context().newPage();
  const initialSize = gallery.viewportSize();
  const fieldStyle = control => {
    const frame = getComputedStyle(control.closest('.ui-field-shell') || control);
    const text = getComputedStyle(control);
    return [frame.backgroundColor, frame.backgroundImage, frame.boxShadow, frame.borderTop,
      frame.borderRadius, text.fontFamily, text.fontSize, text.fontWeight];
  };
  try {
    await site.goto(base + '#/support');
    const form = site.locator('.support-page form');
    const topic = form.getByRole('combobox');
    const message = form.getByRole('textbox');
    await message.waitFor();
    for (const width of [1280, 390]) {
      await Promise.all([gallery, site].map(page => page.setViewportSize({ width, height: 844 })));
      const reference = await email.evaluate(fieldStyle);
      await email.focus();
      const focused = await email.evaluate(fieldStyle);
      await email.blur();
      for (const field of [phone, code, gallerySupport.getByRole('combobox'), gallerySupport.getByRole('textbox'), topic, message]) {
        assert.deepEqual(await field.evaluate(fieldStyle), reference, `Field treatment at ${width}px: ${field}`);
        await field.focus();
        assert.deepEqual(await field.evaluate(fieldStyle), focused, `Focused field treatment at ${width}px: ${field}`);
        await field.blur();
      }
      assert.ok((await message.boundingBox()).height > (await topic.boundingBox()).height);
    }
    const writes = [];
    const recordWrite = request => { if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) writes.push(request.url()); };
    gallery.on('request', recordWrite);
    site.on('request', recordWrite);
    try {
      await phone.fill('+12025550123');
      await code.fill('012345');
      await code.press('Enter');
      assert.equal(await code.inputValue(), '012345');
      const disabled = verification.getByRole('checkbox');
      await disabled.check();
      assert.equal(await verification.locator('input[type="tel"]:disabled').count(), 1);
      assert.equal(await verification.locator('input[inputmode="numeric"]:disabled').count(), 1);
      await disabled.uncheck();
      assert.equal(await phone.inputValue(), '+12025550123');
      await topic.selectOption({ label: 'Profile' });
      await message.fill('Please help with my profile.\nMore information on a second line.');
      await form.getByRole('button', { name: 'Preview message' }).click();
      await form.getByRole('heading', { name: 'Profile · Draft' }).waitFor();
      assert.equal(await form.locator('.feature-message').textContent(), await message.inputValue());
      assert.deepEqual(writes, [], 'Interactive examples and support drafts stay local');
    } finally {
      gallery.off('request', recordWrite);
      site.off('request', recordWrite);
    }
  } finally {
    await site.close();
    await gallery.setViewportSize(initialSize);
  }
}

async function expectRadius(controls, value) {
  for (const control of controls) {
    await control.waitFor({ state: 'visible' });
    const radius = await control.evaluate(element => getComputedStyle(element).borderRadius);
    assert.equal(radius, value, control.toString());
  }
}

async function checkSharedCorners(page, base) {
  // Previous versions persisted independent menu, header, reward and field drafts.
  await page.evaluate(() => {
    localStorage.setItem('copcoin-component-library-foundations-v1', JSON.stringify({ radius: 9 }));
    localStorage.setItem('copcoin-component-library-radii-v1', JSON.stringify({
      '--header-action-radius': 20, '--menu-group-radius': 7, '--rewards-radius': 16,
    }));
  });
  await page.reload();
  await page.locator('#library-content[aria-busy="false"]').waitFor();
  const card = page.locator('#sample-corner-radii');
  const slider = card.getByRole('slider', { name: 'רדיוס משותף' });
  const reset = card.getByRole('button', { name: 'איפוס', exact: true });
  const register = card.getByRole('button', { name: 'Register', exact: true });
  const login = card.getByRole('button', { name: 'Login', exact: true });
  const rewards = card.getByRole('button', { name: /^Rewards/ });
  const lobby = card.getByRole('button', { name: 'Lobby', exact: true });
  const email = card.getByRole('textbox', { name: 'Email', exact: true });
  const controls = [register, login, rewards, lobby, card.locator('#sample-field-control .ui-field-shell')];
  await expectRadius(controls, '6px');
  for (const opener of [register, login]) {
    await opener.click();
    await page.locator('#auth-dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('#auth-dialog').waitFor({ state: 'hidden' });
  }
  await email.fill('preview@example.test');
  assert.equal(await email.inputValue(), 'preview@example.test');
  const providers = card.getByRole('button', { name: 'Providers', exact: true });
  await providers.click();
  assert.equal(await providers.getAttribute('aria-current'), 'page');
  await lobby.click();
  assert.equal(await lobby.getAttribute('aria-current'), 'page');

  await slider.press('Home');
  await expectRadius(controls, '0px');
  await page.reload();
  await page.locator('#library-content[aria-busy="false"]').waitFor();
  assert.equal(await slider.inputValue(), '0');
  await expectRadius(controls, '0px');

  // Open the real application in the same browser context, with the preview draft still saved.
  const site = await page.context().newPage();
  try {
    await site.goto(base + '#/games');
    const header = site.locator('#guest-header-actions');
    await expectRadius([
      header.getByRole('button', { name: 'Register' }), header.getByRole('button', { name: 'Login' }),
      site.locator('#header-rewards'), site.locator('#site-sidebar .site-menu__item').first(),
      site.locator('#catalog-page-search-form'),
    ], '6px');
    await header.getByRole('button', { name: 'Login' }).click();
    const auth = site.locator('#auth-dialog');
    await expectRadius([auth.locator('#auth-submit'), auth.locator('.auth-input-wrap').first()], '6px');
  } finally {
    await site.close();
  }

  await reset.click();
  await expectRadius(controls, '6px');
  await page.reload();
  await page.locator('#library-content[aria-busy="false"]').waitFor();
  assert.equal(await slider.inputValue(), '6');
  await page.setViewportSize({ width: 390, height: 844 });
  await expectRadius(controls, '6px');
  await page.setViewportSize({ width: 1280, height: 820 });
}

async function checkRewardsControl(page, base) {
  await page.goto(base + 'ui-elements.html#sample-rewards-control');
  await page.locator('#library-content[aria-busy="false"]').waitFor();
  const card = page.locator('#sample-rewards-control');
  const trigger = card.getByRole('button', { name: /^Rewards/ });
  const label = trigger.locator('.header-rewards__label');
  const layout = card.getByRole('combobox');
  const panel = page.locator('#rewards-popover');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    assert.ok(await label.isVisible(), 'The complete Rewards control is available at either gallery width');
    const fullWidth = (await trigger.boundingBox()).width;
    assert.match(await trigger.locator('.header-rewards__count').innerText(), /^[1-9]\d*$/);
    await layout.selectOption('none');
    assert.ok(await label.isHidden());
    assert.ok((await trigger.boundingBox()).width < fullWidth);
    await trigger.click();
    await panel.getByRole('heading', { name: /My Rewards/ }).waitFor();
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    await layout.selectOption('block');
  }
  await trigger.click();
  await panel.getByRole('link', { name: 'Show more' }).click();
  await page.locator('#sample-account-achievements').waitFor();
  assert.equal(new URL(page.url()).hash, '#sample-account-achievements');
}
