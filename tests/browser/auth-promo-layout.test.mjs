import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';

test('registration reflows its bonus and floats the close control independently of the tabs', async t => {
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
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(8_000);
  await page.goto(`http://127.0.0.1:${server.address().port}/luckyloopcasino/#/`);
  const opener = page.getByRole('button', { name: 'Register', exact: true });
  await opener.click();

  const dialog = page.getByRole('dialog', { name: 'Register' });
  const promo = dialog.locator('.auth-promo');
  const tabs = dialog.getByRole('tablist');
  const close = dialog.getByRole('button', { name: 'Close login and registration' });
  const panel = dialog.getByRole('tabpanel');
  for (const copy of ['COP COIN', '150K GC', '+ 1 SC', /for free/i]) {
    await promo.getByText(copy, { exact: true }).waitFor();
  }
  const foreground = promo.locator('img');
  await foreground.waitFor();
  await page.waitForFunction(() => document.querySelector('.auth-promo img')?.naturalWidth > 0);
  await foreground.evaluate(image => image.decode());

  const shell = await dialog.boundingBox();
  assert.ok(Math.abs(shell.width - 390) <= 1 && Math.abs(shell.height - 844) <= 1, 'Mobile dialog fills the viewport');
  const banner = await promo.boundingBox();
  const mobileClose = await close.boundingBox();
  const mobileTabs = await tabs.boundingBox();
  assert.ok(Math.abs(banner.y - shell.y) <= 1, 'Artwork starts at the top of the mobile dialog');
  assert.ok(mobileClose.x > banner.x + banner.width * .75 && mobileClose.y >= banner.y - 1 &&
    mobileClose.y + mobileClose.height / 2 < banner.y + banner.height / 3, 'Close overlays the upper right of the artwork');
  assert.equal(await tabs.getByRole('button', { name: 'Close login and registration' }).count(), 0);
  assert.ok(banner.width > banner.height && banner.y + banner.height <= mobileTabs.y + 1, 'Wide banner sits above the tabs');
  await dialog.getByRole('textbox', { name: 'Email' }).fill('player@example.test');
  await panel.getByRole('button', { name: 'Register', exact: true }).click({ trial: true });

  await page.setViewportSize({ width: 390, height: 420 });
  await panel.getByRole('button', { name: 'Facebook' }).scrollIntoViewIfNeeded();
  const scrolledBanner = await promo.boundingBox();
  assert.ok(scrolledBanner.y < shell.y, 'The artwork scrolls away on a short mobile screen');
  const scrolledClose = await close.boundingBox();
  const scrolledTabs = await tabs.boundingBox();
  assert.ok(scrolledClose.y >= shell.y - 1 && scrolledClose.y + scrolledClose.height <= 420, 'Close stays on screen while scrolling');
  assert.ok(scrolledClose.x >= scrolledTabs.x + scrolledTabs.width - 1 ||
    scrolledClose.y + scrolledClose.height <= scrolledTabs.y + 1, 'Sticky controls leave room for both tabs and the close button');
  await close.click({ trial: true });

  await page.setViewportSize({ width: 1440, height: 900 });
  const poster = await promo.boundingBox();
  const form = await panel.boundingBox();
  const desktopClose = await close.boundingBox();
  const desktopTabs = await tabs.boundingBox();
  assert.ok(poster.height > poster.width && poster.x + poster.width <= form.x + 1, 'Portrait promo sits left of the form');
  assert.ok(desktopClose.y < desktopTabs.y + desktopTabs.height &&
    desktopClose.y + desktopClose.height > desktopTabs.y, 'Desktop close shares the top band with the tabs');
  assert.ok(desktopClose.x >= desktopTabs.x + desktopTabs.width && desktopClose.x > form.x + form.width * .75,
    'Desktop close sits independently to the right of the tabs');

  await close.click();
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await opener.evaluate(button => button === document.activeElement), 'Focus returns to the registration opener');
});
