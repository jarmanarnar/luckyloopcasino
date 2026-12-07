import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';

async function showComponent(page, id) {
  if (new URL(page.url()).hash !== '#' + id) await page.goto(new URL('#' + id, page.url()).href);
  await page.locator(`#library-links .library-item-link[href="#${id}"][aria-current="page"]`).waitFor({ state: 'attached' });
  await page.locator('.workspace-live:visible').waitFor();
  return page.locator('.workspace-live:visible');
}

const samples = {
  auth: 'sample-auth-fields',
  catalogSearch: 'sample-catalog-search-field',
  fullSearch: 'sample-global-search-field',
  profile: 'sample-display-name-field',
  hero: 'sample-promo-carousel',
  providers: 'sample-provider-cards',
  footer: 'sample-footer',
  dialogs: 'sample-dialogs',
  lighting: 'sample-auth-lighting',
};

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
  assert.deepEqual(await visibleFamilies(), ['fields-title']);
  assert.equal(await page.locator('.component-example:visible').count(), 1);
  assert.ok(await page.locator('.workspace-live:visible #fields-auth-email').isVisible(), 'The fields family opens the real email and password fields');
  const nav = page.locator('#library-links');
  assert.equal(await nav.locator('a.library-family-link[href="#fields-title"]').getAttribute('aria-expanded'), 'true');
  assert.ok(await nav.locator('a[href="#sample-verification-fields"]').isVisible());
  assert.ok(await nav.locator('a[href="#sample-buy-control"]').isHidden());
  await checkVerificationAndSupport(page, base);

  const catalog = await showComponent(page, samples.catalogSearch);
  const scoped = catalog.getByRole('searchbox');
  await scoped.fill('Nunchucks');
  await catalog.getByText(/^[1-9]\d* matching games?$/).waitFor();
  await catalog.getByRole('button', { name: 'Clear search' }).click();
  assert.equal(await scoped.inputValue(), '');
  assert.ok(await scoped.evaluate(el => el === document.activeElement));

  const fullscreen = await showComponent(page, samples.fullSearch);
  const opener = fullscreen.getByRole('button', { name: 'Search games', exact: true });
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
  assert.equal(new URL(page.url()).hash, '#' + samples.fullSearch);

  const profile = await showComponent(page, samples.profile);
  const name = profile.getByLabel('Display name', { exact: true });
  assert.equal(await profile.locator('[data-state="focus"]').count(), 0);
  await name.click();
  assert.ok(await name.evaluate(el => el === document.activeElement));
  await name.press('Tab');
  assert.ok(await name.evaluate(el => el !== document.activeElement));

  const login = await showComponent(page, samples.auth);
  const password = login.getByLabel('Password', { exact: true });
  await login.getByRole('button', { name: 'Show password' }).click();
  assert.equal(await password.getAttribute('type'), 'text');
  await login.getByRole('button', { name: 'Hide password' }).click();
  assert.equal(await password.getAttribute('type'), 'password');

  await nav.locator('a[href="#buttons-title"]').click();
  await checkIndependentCorners(page);
  await checkContainedExamples(page);
  await nav.locator('a[href="#tabs-title"]').click();
  assert.deepEqual(await visibleFamilies(), ['tabs-title']);
  const search = page.locator('#library-search');
  await search.fill('password');
  await nav.locator(`.library-item-link[href="#${samples.auth}"]`).waitFor();
  assert.ok(await search.evaluate(el => el === document.activeElement), 'Searching preserves keyboard focus');
  await search.fill('unmatched-example-8376');
  await page.locator('#library-empty').waitFor();
  assert.equal(await nav.locator('.library-item-link:visible').count(), 0);
  assert.deepEqual(await visibleFamilies(), ['tabs-title'], 'The edited component stays available when no search results match');
  await page.locator('#library-search-clear').click();
  assert.equal(await search.inputValue(), '');
  assert.ok(await page.locator('#library-empty').isHidden());
  assert.deepEqual(await visibleFamilies(), ['tabs-title']);

  await nav.locator('a[href="#all"]').click();
  await page.locator('#library-directory').waitFor();
  assert.equal(await page.locator('.component-example:visible').count(), 0);
  const overview = page.locator('#library-directory');
  assert.ok(await overview.locator('a[href="#sample-rewards-control"]').isVisible());
  assert.ok(await overview.locator('a[href="#sample-verification-fields"]').isVisible());
  await search.fill('payout');
  assert.ok(await overview.locator('a[href="#sample-redeem-control"]').isVisible());
  assert.ok(await overview.locator('a[href="#sample-verification-fields"]').isHidden());
  await search.press('Escape');
  assert.equal(await search.inputValue(), '');
  await overview.locator('a[href="#sample-buy-control"]').click();
  await page.locator('#sample-buy-control .library-inspector[open]').waitFor();
  await nav.locator('.library-item-link[href="#sample-rewards-control"]').click();
  await page.locator('#sample-rewards-control .library-inspector[open]').waitFor();
  await page.goBack();
  await page.locator('#sample-buy-control .library-inspector[open]').waitFor();
  assert.equal(new URL(page.url()).hash, '#sample-buy-control');
  for (const viewport of [{ width: 1280, height: 820 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 1, `Gallery fits the ${viewport.width}px viewport`);
    for (const id of [samples.catalogSearch, samples.auth, samples.profile, 'sample-verification-fields', 'sample-support-fields']) {
      const preview = await showComponent(page, id);
      const sizes = await preview.locator('input:not([type="checkbox"]), select, textarea').evaluateAll(inputs => inputs.map(input => {
        const field = input.closest('.ui-field-shell') || input;
        const style = getComputedStyle(field);
        return {
          type: input.type, height: field.getBoundingClientRect().height,
          radius: style.borderRadius, inset: style.paddingInlineStart, font: getComputedStyle(input).fontSize,
        };
      }));
      assert.ok(sizes.length, `The field specimen ${id} contains actual inputs`);
      for (const field of sizes) {
        assert.equal(field.radius, '8px');
        assert.equal(field.inset, '12px');
        assert.equal(field.font, '16px');
        if (field.type === 'textarea') assert.ok(field.height > 48);
        else assert.equal(field.height, field.type === 'search' ? 44 : 48);
      }
    }
  }

  const menu = page.locator('#library-nav-toggle');
  await menu.focus();
  await page.keyboard.press('Enter');
  await search.waitFor();
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  await search.press('Escape');
  await search.waitFor({ state: 'hidden' });
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  await menu.press('Enter');
  await search.fill('lighting');
  const lightLink = nav.locator(`a[href="#${samples.lighting}"]`);
  await lightLink.focus();
  await page.keyboard.press('Enter');
  await menu.waitFor();
  await search.waitFor({ state: 'hidden' });
  const light = page.locator('.workspace-live:visible');
  const sample = light.locator('.light-editor__sample');
  const background = element => getComputedStyle(element).backgroundImage;
  const defaultLight = await sample.evaluate(background);
  await light.getByRole('button', { name: 'אדום', exact: true }).click();
  const draftLight = await sample.evaluate(background);
  assert.notEqual(draftLight, defaultLight);
  await page.reload();
  await ready.waitFor();
  assert.equal(await sample.evaluate(background), draftLight);
  assert.equal(await light.locator('#light-strength-blue').inputValue(), '0');

  await checkRewardsControl(page, base);
  await page.goto(base + '#/');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  const auth = page.getByRole('dialog', { name: 'Login', exact: true });
  assert.equal(await auth.evaluate(background), defaultLight, 'The demo uses the shared default, independent of gallery drafts');
});

async function checkVerificationAndSupport(gallery, base) {
  const verification = gallery.locator('#sample-verification-fields .workspace-live');
  const gallerySupport = gallery.locator('#sample-support-fields .workspace-live');
  const phone = verification.locator('input[type="tel"]:enabled');
  const code = verification.locator('input[autocomplete="one-time-code"]:enabled');
  const email = gallery.locator('.workspace-live #fields-auth-email');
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
      await showComponent(gallery, samples.auth);
      const reference = await email.evaluate(fieldStyle);
      await email.focus();
      const focused = await email.evaluate(fieldStyle);
      await email.blur();
      for (const [id, controls] of [
        ['sample-verification-fields', [phone, code]],
        ['sample-support-fields', [gallerySupport.getByRole('combobox'), gallerySupport.getByRole('textbox'), topic, message]],
      ]) {
        await showComponent(gallery, id);
        for (const field of controls) {
          assert.deepEqual(await field.evaluate(fieldStyle), reference, `Field treatment at ${width}px: ${field}`);
          await field.focus();
          assert.deepEqual(await field.evaluate(fieldStyle), focused, `Focused field treatment at ${width}px: ${field}`);
          await field.blur();
        }
      }
      assert.ok((await message.boundingBox()).height > (await topic.boundingBox()).height);
    }
    const writes = [];
    const recordWrite = request => { if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method())) writes.push(request.url()); };
    gallery.on('request', recordWrite);
    site.on('request', recordWrite);
    try {
      await showComponent(gallery, 'sample-verification-fields');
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

async function checkIndependentCorners(page) {
  // A draft from the former shared slider cannot change new component defaults.
  await page.evaluate(() => localStorage.setItem('copcoin-gallery-control-radius-v1', '0'));
  await page.reload();
  await page.locator('#library-content[aria-busy="false"]').waitFor();
  const card = page.locator('#sample-corner-radii');
  assert.equal(await card.locator('#library-control-radius').count(), 0);
  const controls = [
    ['sample-buy-control', '.site-menu__shortcut', '12px'],
    ['sample-rewards-control', '.header-rewards', '9px'],
    ['sample-primary-button', 'button.auth-button', '14px'],
    ['sample-redeem-control', '.site-menu__shortcut'],
    ['sample-secondary-button', 'button.auth-button'],
    ['sample-menu-control', '.site-menu__item'],
    ['sample-field-control', '.ui-field-shell'],
  ];
  async function checkCorners(useCustom) {
    for (const [id, selector, custom = '8px'] of controls) {
      const stage = await showComponent(page, id);
      const radius = await stage.locator(selector).first().evaluate(element => getComputedStyle(element).borderRadius);
      assert.equal(radius, useCustom ? custom : '8px', id);
    }
  }
  await checkCorners(false);

  await card.evaluate(element => {
    element.style.setProperty('--buy-button-radius', '12px');
    element.style.setProperty('--rewards-radius', '9px');
    element.style.setProperty('--primary-button-radius', '14px');
  });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await checkCorners(true);
  }
  await card.evaluate(element => {
    for (const name of ['--buy-button-radius', '--rewards-radius', '--primary-button-radius']) element.style.removeProperty(name);
  });
  await checkCorners(false);
  const email = card.locator('#sample-field-control .workspace-live').getByRole('textbox', { name: 'Email', exact: true });
  await email.fill('preview@example.test');
  assert.equal(await email.inputValue(), 'preview@example.test');
  await page.setViewportSize({ width: 1280, height: 820 });
}

async function checkContainedExamples(page) {
  const pageCount = page.context().pages().length;
  for (const [id, selector] of [
    ['sample-primary-button', 'button.auth-button'], ['sample-secondary-button', 'button.auth-button'],
    ['sample-buy-control', 'button.site-menu__shortcut'], ['sample-redeem-control', 'button.site-menu__shortcut'],
    ['sample-account-shortcuts', '#menu-buy'], ['sample-account-shortcuts', '#menu-redeem'],
    ['sample-social-actions', '.auth-social'], ['sample-text-action', '.auth-text-button'],
    [samples.hero, '.hero-banner__button'], [samples.providers, '.provider-launch'],
    [samples.footer, '.site-footer__support'], [samples.footer, '[data-footer-top]'],
  ]) {
    const preview = await showComponent(page, id);
    const url = page.url();
    const trigger = preview.locator(selector).first();
    await trigger.click();
    assert.equal(page.url(), url, selector);
    assert.equal(await page.locator('dialog[open]').count(), 0, selector);
    assert.equal(page.context().pages().length, pageCount, selector);
  }
  const footer = page.locator('.workspace-live:visible .site-footer');
  assert.equal(await footer.locator('a[href]').count(), 0, 'Footer specimens have no real destinations');
  assert.ok(await page.locator('.library-back').getAttribute('href'), 'Open demo remains a real link');
  const dialogs = await showComponent(page, samples.dialogs);
  const url = page.url();
  for (const id of ['store-dialog', 'redeem-dialog']) {
    await dialogs.locator(`button[aria-controls="${id}"]`).click();
    await page.locator(`#${id}[open]`).waitFor();
    await page.keyboard.press('Escape');
    await page.locator(`#${id}`).waitFor({ state: 'hidden' });
    assert.equal(page.url(), url);
  }
}

async function checkRewardsControl(page, base) {
  await page.goto(base + 'ui-elements.html#sample-rewards-control');
  await page.locator('#library-content[aria-busy="false"]').waitFor();
  const card = page.locator('#sample-rewards-control .workspace-live');
  const trigger = card.getByRole('button', { name: /^Rewards/ });
  const label = trigger.locator('.header-rewards__label');
  const layout = card.getByRole('combobox');
  const panel = card.locator('#rewards-popover');
  assert.equal(await layout.inputValue(), page.viewportSize().width <= 760 ? 'none' : 'block');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await layout.selectOption('block');
    assert.ok(await label.isVisible(), 'The complete Rewards control is available at either gallery width');
    const fullWidth = (await trigger.boundingBox()).width;
    assert.match(await trigger.locator('.header-rewards__count').innerText(), /^[1-9]\d*$/);
    await layout.selectOption('none');
    assert.ok(await label.isHidden());
    assert.ok((await trigger.boundingBox()).width < fullWidth);
    await trigger.click();
    await panel.getByRole('heading', { name: /My Rewards/ }).waitFor();
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    await panel.getByText('Show more', { exact: true }).last().click();
    await panel.getByRole('button', { name: /^Claim / }).first().click();
    assert.equal(new URL(page.url()).hash, '#sample-rewards-control');
    assert.equal(await page.locator('dialog[open]').count(), 0);
    assert.ok(await panel.isVisible());
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    await layout.selectOption('block');
  }
}
