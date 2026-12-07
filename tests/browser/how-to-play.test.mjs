import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';

test('the lobby guide keeps its navigation in place and returns focus to its opener', async t => {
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
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(8_000);
  await page.goto(`http://127.0.0.1:${server.address().port}/luckyloopcasino/#/`);
  const opener = page.locator('[data-footer-help]');
  const guide = page.getByRole('dialog', { name: 'How to Play' });
  const footer = guide.locator('footer');
  const next = footer.getByRole('button', { name: 'Next', exact: true });
  const back = footer.getByRole('button', { name: 'Back', exact: true });

  async function checkStep(number, title) {
    await guide.getByRole('heading', { name: title, exact: true }).waitFor();
    await footer.getByText(`${number} of 3`, { exact: true }).waitFor();
  }

  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await opener.click();
    await checkStep(1, 'Two ways to play');
    assert.equal(await guide.getByRole('listitem').count(), 2);
    assert.ok(await back.isHidden());
    const shell = await guide.boundingBox();
    assert.ok(shell.x > 0 && shell.x + shell.width < width && shell.y > 0,
      'The guide opens as an inset dialog on both desktop and mobile');
    const initial = await next.boundingBox();
    await next.click();
    await checkStep(2, 'Gold Coins');
    await back.click();
    await checkStep(1, 'Two ways to play');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await checkStep(3, 'Super Coins');
    const redemptionRate = (await page.locator('.redeem-rate strong').textContent()).trim();
    assert.equal(redemptionRate, '1 SC = $1.00');
    const lastParagraph = await guide.locator('p:visible').last().innerText();
    assert.ok(lastParagraph.length > redemptionRate.length && lastParagraph.endsWith(redemptionRate));
    const done = footer.getByRole('button', { name: 'Done', exact: true });
    const final = await done.boundingBox();
    assert.ok(Math.abs(initial.x - final.x) <= 1 && Math.abs(initial.y - final.y) <= 1,
      'The primary action stays in the same position while paging through the guide');
    await done.click();
    await guide.waitFor({ state: 'hidden' });
    await page.waitForFunction(button => document.activeElement === button, await opener.elementHandle());
  }
  await opener.click();
  await checkStep(1, 'Two ways to play');
  await page.keyboard.press('Escape');
  await guide.waitFor({ state: 'hidden' });
});
