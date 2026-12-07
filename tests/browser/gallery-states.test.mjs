import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';

let browser, server, base;
before(async () => {
  server = createAppServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}/luckyloopcasino/`;
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
});
after(async () => {
  await browser?.close();
  if (server) {
    const closed = once(server, 'close');
    server.close();
    server.closeAllConnections();
    await closed;
  }
});

async function openGallery(t, id, mobile = false) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 820 },
    hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce',
  });
  t.after(() => context.close());
  const page = await context.newPage();
  page.setDefaultTimeout(8_000);
  const workspace = page.locator('.workspace-component');
  const inspector = workspace.locator(':scope > .library-inspector[open]');
  const stage = workspace.locator(':scope > .workspace-stage');
  const gallery = {
    page, stage, inspector, live: stage.locator(':scope > .workspace-live'),
    parts: inspector.locator('.inspector-target select'), state: inspector.locator('.inspector-interaction-select'),
    async open(id) {
      await page.goto(base + 'ui-elements.html#' + id);
      await page.locator(`#library-links a[href="#${id}"][aria-current="page"]`).waitFor({ state: 'attached' });
      await this.parts.waitFor();
    },
    async pin(value) {
      await this.state.selectOption(value);
      assert.equal(await this.state.inputValue(), value);
    },
    async pick(control) {
      await inspector.locator('.inspector-pick').click();
      await control.click();
    },
    async property(name) {
      const row = inspector.locator(`.editor-property[data-edit-property="${name}"]`);
      const group = row.locator('xpath=ancestor::details[1]');
      if (!await group.evaluate(el => el.open)) await group.locator(':scope > summary').click();
      return row;
    },
  };
  await gallery.open(id);
  return gallery;
}

function style(element, property, pseudo) {
  return element.evaluate((el, [name, pseudo]) => getComputedStyle(el, pseudo).getPropertyValue(name), [property, pseudo]);
}

async function expectStyle(element, property, expected, pseudo) {
  const deadline = Date.now() + 3000;
  let actual;
  do {
    actual = await style(element, property, pseudo);
    if (actual === expected) return;
    await delay(25);
  } while (Date.now() < deadline);
  assert.equal(actual, expected, `${element} ${pseudo || ''} ${property}`);
}

test('pinned button and field states use the same styles as real interactions in the demo', async t => {
  const gallery = await openGallery(t, 'sample-primary-button');
  const { live, page } = gallery;
  const button = live.getByRole('button', { name: 'Register' });
  const demo = await page.context().newPage();
  await demo.goto(base);
  const register = demo.locator('#guest-header-actions [data-auth-open="register"]');
  const resting = await style(register, 'background-position');
  await register.hover();
  const hovering = await style(register, 'background-position');
  assert.notEqual(hovering, resting);
  await gallery.pin('hover');
  await expectStyle(button, 'background-position', hovering);
  assert.ok(!await button.evaluate(el => el.matches(':hover')));
  const releasedShadow = await style(register, 'box-shadow');
  await demo.mouse.down();
  const pressedShadow = await style(register, 'box-shadow');
  assert.notEqual(pressedShadow, releasedShadow);
  await demo.mouse.move(0, 0);
  await demo.mouse.up();
  await gallery.pin('active');
  await expectStyle(button, 'box-shadow', pressedShadow);
  await gallery.pin('default');
  await expectStyle(button, 'background-position', resting);

  await gallery.open('sample-field-control');
  const shell = live.locator('.ui-field-shell');
  const field = shell.getByRole('textbox');
  const idleBorder = await style(shell, 'border-top-color');
  await demo.locator('#guest-header-actions [data-auth-open="login"]').click();
  const authEmail = demo.locator('#auth-email');
  await authEmail.focus();
  const realFocus = await style(authEmail.locator('..'), 'border-top-color');
  assert.notEqual(realFocus, idleBorder);
  await gallery.pin('focus');
  await expectStyle(shell, 'border-top-color', realFocus);
  assert.ok(!await field.evaluate(el => el === document.activeElement), 'Editing focus leaves the keyboard in the inspector');
  await gallery.pin('default');
  await expectStyle(shell, 'border-top-color', idleBorder);
  const idleOpacity = await style(shell, 'opacity');
  await gallery.open('sample-verification-fields');
  const phone = live.locator('input[type="tel"]');
  await live.getByRole('checkbox').check();
  const disabledOpacity = await style(phone.locator('xpath=ancestor::*[contains(@class,"ui-field-shell")][1]'), 'opacity');
  assert.notEqual(disabledOpacity, idleOpacity);
  await gallery.open('sample-field-control');
  await gallery.pin('disabled');
  await expectStyle(shell, 'opacity', disabledOpacity);
  assert.ok(await field.isEnabled(), 'A simulated state does not disable the original field');
  await gallery.pin('default');
  await expectStyle(shell, 'opacity', idleOpacity);
  await gallery.open('sample-display-name-field');
  const displayName = live.getByRole('textbox', { name: 'Display name', exact: true });
  const invalidBorder = await style(live.locator('input[aria-invalid="true"]'), 'border-top-color');
  const normalBorder = await style(displayName, 'border-top-color');
  assert.notEqual(invalidBorder, normalBorder);
  await gallery.pin('invalid');
  await expectStyle(displayName, 'border-top-color', invalidBorder);
  assert.notEqual(await displayName.getAttribute('aria-invalid'), 'true');
  await gallery.pin('default');
  await expectStyle(displayName, 'border-top-color', normalBorder);
});

test('edits to a nested label follow its parent state and survive navigation and reload independently', async t => {
  const gallery = await openGallery(t, 'sample-buy-control');
  const { live, page, stage } = gallery;
  const button = live.locator('.site-menu__shortcut');
  const label = button.locator('.site-menu__shortcut-label');
  const baseColor = await style(label, 'color');
  const buttonColor = await style(button, 'color');
  await gallery.pick(label);
  const color = await gallery.property('color');
  const baseDraft = 'rgb(30, 176, 208)';
  const hoverDraft = 'rgb(117, 209, 48)';
  const focusDraft = 'rgb(213, 56, 101)';
  await color.locator('.editor-value').fill(baseDraft);
  await expectStyle(label, 'color', baseDraft);
  await gallery.pin('hover');
  await color.locator('.editor-value').fill(hoverDraft);
  await expectStyle(label, 'color', hoverDraft);
  await expectStyle(button, 'color', buttonColor);
  await stage.locator('[data-stage-mode="part"]').click();
  await expectStyle(stage.locator('[data-preview-part]'), 'color', hoverDraft);
  await stage.locator('[data-stage-mode="whole"]').click();
  await gallery.pin('focus');
  await color.locator('.editor-value').fill(focusDraft);
  await expectStyle(label, 'color', focusDraft);
  await gallery.pin('default');
  await expectStyle(label, 'color', baseDraft);
  await button.hover();
  await expectStyle(label, 'color', hoverDraft);
  await page.locator('#workspace-title').hover();
  await expectStyle(label, 'color', baseDraft);
  await gallery.open('sample-redeem-control');
  await gallery.pin('hover');
  assert.notEqual(await style(label, 'color'), hoverDraft);
  await gallery.open('sample-buy-control');
  await page.reload();
  await page.locator('#workspace-title').hover();
  await expectStyle(label, 'color', baseDraft);
  await button.hover();
  await expectStyle(label, 'color', hoverDraft);
  await gallery.pick(label);
  await gallery.pin('focus');
  await expectStyle(label, 'color', focusDraft);
  await gallery.pin('hover');
  await expectStyle(label, 'color', hoverDraft);
  await (await gallery.property('color')).locator('.editor-reset').click();
  await expectStyle(label, 'color', baseDraft);
  await gallery.pin('focus');
  await expectStyle(label, 'color', focusDraft);
  await gallery.inspector.locator('.inspector-editor [data-reset]').click();
  await expectStyle(label, 'color', baseDraft);

  const demo = await page.context().newPage();
  await demo.goto(base);
  await demo.locator('#guest-header-actions [data-auth-open="register"]').click();
  await demo.locator('#auth-email').fill('gallery-interactions@example.test');
  await demo.locator('#auth-password').fill('preview-demo-test');
  await demo.locator('#auth-accepted').check();
  await demo.locator('#auth-submit').click();
  await demo.locator('body[data-auth="member"][data-app-state="ready"]').waitFor();
  const productLabel = demo.locator('#menu-buy .site-menu__shortcut-label');
  await expectStyle(productLabel, 'color', baseColor);
  await demo.locator('#menu-buy').hover();
  await expectStyle(productLabel, 'color', baseColor);
  await gallery.pin('default');
  await color.locator('.editor-reset').click();
  await expectStyle(label, 'color', baseColor);
});

test('checked and selected previews leave the original choices intact', async t => {
  const gallery = await openGallery(t, 'sample-terms-checkbox');
  const { live, parts } = gallery;
  const checkbox = live.getByRole('checkbox');
  const resting = await style(checkbox, 'background-color');
  await checkbox.check();
  const checked = await style(checkbox, 'background-color');
  const tick = await style(checkbox, 'content', '::after');
  assert.notEqual(checked, resting);
  await checkbox.uncheck();
  await gallery.pick(checkbox);
  await gallery.pin('checked');
  await expectStyle(checkbox, 'background-color', checked);
  await expectStyle(checkbox, 'content', tick, '::after');
  assert.equal(await checkbox.isChecked(), false);
  await gallery.pin('default');
  await expectStyle(checkbox, 'background-color', resting);
  await checkbox.check();
  await gallery.pin('unchecked');
  await expectStyle(checkbox, 'background-color', resting);
  assert.equal(await checkbox.isChecked(), true);
  await gallery.pin('default');
  await expectStyle(checkbox, 'background-color', checked);

  await gallery.open('sample-auth-tabs');
  const login = live.getByRole('tab', { name: 'Login' });
  const register = live.getByRole('tab', { name: 'Register' });
  const selected = await style(login, 'background-image');
  const unselected = await style(register, 'background-image');
  assert.notEqual(selected, unselected);
  await parts.selectOption({ label: 'Register' });
  await gallery.pin('selected');
  await expectStyle(register, 'background-image', selected);
  await expectStyle(login, 'background-image', unselected);
  assert.equal(await register.getAttribute('aria-selected'), 'false');
  assert.equal(await login.getAttribute('aria-selected'), 'true');
  await gallery.pin('default');
  await expectStyle(register, 'background-image', unselected);
  await expectStyle(login, 'background-image', selected);
});

test('touch users can pin and release hover on the live preview', async t => {
  const gallery = await openGallery(t, 'sample-primary-button', true);
  const { live, page, state } = gallery;
  assert.equal(await page.evaluate(() => matchMedia('(hover: hover)').matches), false);
  const button = live.getByRole('button', { name: 'Register' });
  const resting = await style(button, 'background-position');
  await state.tap();
  await gallery.pin('hover');
  await expectStyle(button, 'background-position', '100% 50%');
  assert.ok(!await button.evaluate(el => el.matches(':hover')));
  await gallery.pin('default');
  await expectStyle(button, 'background-position', resting);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
});
