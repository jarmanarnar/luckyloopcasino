import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';

function specimen(page, id) {
  // Isolated previews may include a shadow-scoped copy of an ancestor's ID.
  return page.locator(`xpath=//*[@id="${id}"]`);
}

function liveExample(card) {
  return card.locator(':scope > .workspace-stage > .workspace-live');
}

async function inspect(card) {
  const inspector = card.locator(':scope > .library-inspector[open]');
  await inspector.locator('.inspector-target select').waitFor();
  return inspector;
}

async function selectEntry(page, id) {
  await page.locator(`#library-links .library-item-link[href="#${id}"]`).click();
  await page.locator(`#${id} .library-inspector[open] .inspector-target select`).waitFor();
  assert.equal(new URL(page.url()).hash, '#' + id);
}

async function expand(details) {
  if (!(await details.evaluate(element => element.open))) await details.locator(':scope > summary').click();
}

async function propertyControl(panel, property) {
  const row = panel.locator(`.inspector-editor [data-edit-property="${property}"]`);
  await expand(row.locator('xpath=ancestor::details[1]'));
  return row;
}

async function hasStyle(locator, property, expected, pseudo = null) {
  const deadline = Date.now() + 5_000;
  let actual;
  // Preview nodes can be replaced between frames when edits change their rendering.
  do {
    actual = await locator.evaluate((el, { property, pseudo }) => getComputedStyle(el, pseudo).getPropertyValue(property),
      { property, pseudo });
    if (actual === expected) return;
    await delay(30);
  } while (Date.now() < deadline);
  assert.equal(actual, expected, `${locator} ${property}`);
}

function value(inspector, property) {
  return inspector.locator(`.inspector-values [data-property="${property}"] dd`);
}

async function checkValue(inspector, property, expected) {
  const exact = new RegExp('^' + expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$');
  await value(inspector, property).filter({ hasText: exact }).first().waitFor({ state: 'attached' });
}

async function checkSelectedPreview(inspector, expectedTag) {
  const stage = inspector.locator('..').locator(':scope > .workspace-stage');
  const toggle = stage.locator('[data-stage-mode="part"]');
  if (await toggle.getAttribute('aria-pressed') !== 'true') await toggle.click();
  const canvas = stage.locator('.inspector-preview-canvas');
  const rendered = canvas.locator('[data-preview-part]');
  await rendered.waitFor({ state: 'visible' });
  assert.equal(await rendered.evaluate(element => element.localName), expectedTag);
  return rendered;
}

async function checkRewards(page) {
  await selectEntry(page, 'sample-rewards-control');
  const url = page.url();
  const card = specimen(page, 'sample-rewards-control');
  const trigger = liveExample(card).locator('.header-rewards');
  const panel = liveExample(card).locator('#rewards-popover');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await trigger.click();
    await panel.getByRole('heading', { name: /My Rewards/ }).waitFor();
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
    const bounds = await panel.boundingBox();
    const cardBounds = await card.boundingBox();
    assert.ok(bounds.x >= cardBounds.x - 1 && bounds.x + bounds.width <= cardBounds.x + cardBounds.width + 1,
      `The Rewards panel fits its own example at ${width}px`);
    await panel.getByRole('link', { name: 'Show more' }).click();
    assert.equal(page.url(), url);
    if (!(await panel.isVisible())) await trigger.click();
    await panel.getByRole('button', { name: 'Close rewards' }).click();
    await panel.waitFor({ state: 'hidden' });
  }
  await page.setViewportSize({ width: 1280, height: 820 });
  const inspector = await inspect(card);
  const select = inspector.locator('.inspector-target select');
  await select.selectOption({ label: 'תג ספירת הפרסים' });
  const badge = trigger.locator('.header-rewards__count');
  const rendered = await checkSelectedPreview(inspector, await badge.evaluate(el => el.localName));
  assert.equal(await rendered.textContent(), await badge.textContent());
  await select.selectOption({ label: 'המשטח בתוך המסגרת' });
  const opacity = await propertyControl(inspector, 'opacity');
  const buttonOpacity = await trigger.evaluate(el => getComputedStyle(el).opacity);
  const initialOpacity = await trigger.evaluate(el => getComputedStyle(el, '::before').opacity);
  await opacity.locator('.editor-value').fill('0.37');
  await hasStyle(trigger, 'opacity', '0.37', '::before');
  await hasStyle(trigger, 'opacity', buttonOpacity);
  await opacity.locator('.editor-reset').click();
  await hasStyle(trigger, 'opacity', initialOpacity, '::before');
}

test('design properties follow each gallery component and preview edits stay on the selected part', async t => {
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
  const gallery = `http://127.0.0.1:${server.address().port}/luckyloopcasino/ui-elements.html`;
  await page.goto(gallery + '#all');
  await page.locator('#library-content[aria-busy="false"]').waitFor();

  const missing = await page.locator('.component-example, .library-control-cell').evaluateAll(cards =>
    cards.filter(card => !card.querySelector('.library-inspector')).map(card => card.querySelector('h3,h4')?.textContent));
  assert.deepEqual(missing, [], 'Every gallery example and workbench cell exposes its own properties');
  assert.equal(await page.locator('#library-control-radius').count(), 0);
  const buyCell = specimen(page, 'sample-buy-control');
  const redeemCell = specimen(page, 'sample-redeem-control');
  const buy = liveExample(buyCell).locator('.site-menu__shortcut').filter({ hasText: 'BUY' });
  const redeem = liveExample(redeemCell).getByRole('button', { name: 'REDEEM', exact: true });
  await page.locator('#library-directory a[href="#sample-buy-control"]').click();
  const styleOf = (element, property) => getComputedStyle(element).getPropertyValue(property);
  let redeemColor;
  for (const [id, button] of [
    ['sample-buy-control', buy], ['sample-redeem-control', redeem],
    ['sample-secondary-button', page.locator('#sample-secondary-button').getByRole('button', { name: 'Login' })],
  ]) {
    await selectEntry(page, id);
    const url = page.url();
    await button.click();
    assert.equal(page.url(), url);
    assert.equal(await page.locator('dialog[open]').count(), 0, 'Plain button examples stay in place');
    if (id === 'sample-redeem-control') redeemColor = await redeem.evaluate(styleOf, 'color');
  }
  await selectEntry(page, 'sample-buy-control');
  const url = page.url();
  const buyPanel = await inspect(buyCell);
  const radius = el => getComputedStyle(el).borderRadius;
  const defaultCorners = await buy.evaluate(radius);
  await expand(buyPanel.locator('.inspector-advanced'));
  const rulesPanel = buyPanel.locator('.inspector-rules').locator('..');
  await expand(rulesPanel);
  await rulesPanel.getByText('.site-menu__shortcut', { exact: true }).first().waitFor();
  await rulesPanel.getByText(/var\(--buy-button-radius\b/).first().waitFor();
  await rulesPanel.locator(':scope > summary').click();

  const all = buyPanel.locator('.inspector-all');
  await all.locator(':scope > summary').click();
  await all.locator('input').fill('border-top-left-radius');
  await all.getByText('border-top-left-radius', { exact: true }).waitFor({ state: 'visible' });
  await all.getByText('font-family', { exact: true }).waitFor({ state: 'detached' });
  await buyPanel.locator('.inspector-advanced > summary').click();

  const defaultColor = await buy.evaluate(styleOf, 'color');
  const originalPadding = await buy.evaluate(styleOf, 'padding');
  const corner = await propertyControl(buyPanel, 'border-radius');
  await corner.locator('.editor-value').fill('13px');
  await hasStyle(buy, 'border-radius', '13px');
  const color = await propertyControl(buyPanel, 'color');
  await color.locator('.editor-value').fill('#a123ef');
  await hasStyle(buy, 'color', 'rgb(161, 35, 239)');
  const renderedBuy = await checkSelectedPreview(buyPanel, 'button');
  await hasStyle(renderedBuy, 'color', 'rgb(161, 35, 239)');
  const padding = await propertyControl(buyPanel, 'padding');
  await padding.locator('.editor-value').fill('10px 15px');
  await hasStyle(buy, 'padding', '10px 15px');
  await hasStyle(renderedBuy, 'padding', '10px 15px');
  await selectEntry(page, 'sample-redeem-control');
  assert.ok(await buyCell.isHidden(), 'Switching components removes the previous specimen from view');
  await hasStyle(redeem, 'border-radius', defaultCorners);
  await hasStyle(redeem, 'color', redeemColor);
  await selectEntry(page, 'sample-buy-control');
  await hasStyle(buy, 'border-radius', '13px');
  await hasStyle(buy, 'padding', '10px 15px');
  await hasStyle(await checkSelectedPreview(buyPanel, 'button'), 'color', 'rgb(161, 35, 239)');
  await (await propertyControl(buyPanel, 'border-radius')).locator('.editor-reset').click();
  await hasStyle(buy, 'border-radius', defaultCorners);
  await hasStyle(buy, 'color', 'rgb(161, 35, 239)');
  await buyPanel.locator('.inspector-editor [data-reset]').click();
  await hasStyle(buy, 'color', defaultColor);
  await hasStyle(buy, 'padding', originalPadding);
  const extra = buyPanel.locator('.editor-advanced');
  await expand(extra);
  await extra.locator('.editor-property-name').fill('text-indent');
  await extra.locator('.editor-value').fill('3px');
  await hasStyle(buy, 'text-indent', '3px');
  await hasStyle(renderedBuy, 'text-indent', '3px');
  await extra.locator('.editor-reset').click();

  const buyIcon = buy.locator(':scope > svg');
  await buyCell.locator('.workspace-stage [data-stage-mode="whole"]').click();
  assert.ok(await buyIcon.isHidden(), 'The desktop shortcut normally hides its icon');
  const part = buyPanel.locator('.inspector-target select');
  await part.selectOption({ label: (await part.locator('option').filter({hasText:/אייקון/}).textContent()).trim() });
  await buyCell.locator('.workspace-stage [data-stage-mode="part"][aria-pressed="true"]').waitFor();
  await checkSelectedPreview(buyPanel, 'svg');
  assert.ok(await buyIcon.isHidden(), 'Resolving a hidden part leaves the original desktop variant intact');
  await buyPanel.locator('.inspector-pick').click();
  await buy.locator('.site-menu__shortcut-label').click();
  assert.match(await part.locator('option:checked').textContent(), /טקסט/);
  assert.equal(page.url(), url);

  await checkRewards(page);

  // This link pre-dates the component directory and points to a child of a tab specimen.
  await page.goto(gallery + '#library-mode-login');
  const tabs = specimen(page, 'library-mode-login').locator('xpath=ancestor::*[contains(@class,"workspace-component")][1]');
  const tabPanel = await inspect(tabs);
  const tabSelect = tabPanel.locator('.inspector-target select');
  const loginChoice = tabSelect.locator('option').filter({ hasText: /Login/i });
  await tabSelect.selectOption(await loginChoice.first().getAttribute('value'));
  const login = tabs.getByRole('tab', { name: 'Login' });
  const selectedColor = await login.evaluate(el => getComputedStyle(el).color);
  await expand(tabPanel.locator('.inspector-advanced'));
  await expand(tabPanel.locator('.inspector-all'));
  await tabPanel.locator('.inspector-all input').fill('color');
  await tabPanel.locator('.inspector-state').filter({ hasText: 'aria-selected=true' }).waitFor();
  await tabs.getByRole('tab', { name: 'Register' }).click();
  const inactiveColor = await login.evaluate(el => getComputedStyle(el).color);
  assert.notEqual(inactiveColor, selectedColor);
  await checkValue(tabPanel, 'color', inactiveColor);
  await tabPanel.locator('.inspector-state').filter({ hasText: 'aria-selected=false' }).waitFor();

  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'The open inspector and its property values fit a phone screen');
});
