import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { createAppServer } from '../../server.mjs';

test('the game stage keeps access controls above the poster and preloaded game', { timeout: 90_000 }, async t => {
  const server = createAppServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    const closed = once(server, 'close');
    server.close();
    server.closeAllConnections();
    return closed;
  });
  const gameUrl = `http://127.0.0.1:${server.address().port}/luckyloopcasino/#/games/hacksaw-1233`;
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  t.after(() => browser.close());

  for (const [name, device] of [
    ['desktop', { viewport: { width: 1440, height: 900 } }],
    ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
  ]) {
    await t.test(name, async deviceTest => {
      const page = await browser.newPage({ ...device, reducedMotion: 'reduce' });
      deviceTest.after(() => page.close());
      page.setDefaultTimeout(8_000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      let launches = 0;
      await page.route('**/hacksaw-demo.html?*', route => {
        launches++;
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html lang="en"><title>Test game</title><button>Start round</button></html>',
        });
      });

      await page.goto(gameUrl);
      const stage = page.locator('#game-view');
      const guest = stage.locator('#game-preplay-guest');
      const member = stage.locator('#game-preplay-member');
      const poster = stage.locator('.game-stage__poster');
      const frameHost = stage.locator('#game-frame-host');
      const iframe = frameHost.locator('iframe');
      await guest.waitFor();
      assert.equal(await iframe.count(), 0);
      assert.equal(launches, 0);
      assert.ok(await member.isHidden());
      const posterStyle = await poster.evaluate(element => getComputedStyle(element).backgroundImage);
      const posterUrl = /url\("([^"]+)"\)/.exec(posterStyle)?.[1];
      const posterFile = device.isMobile ? 'player-backdrop-square.webp' : 'player-backdrop.webp';
      assert.equal(posterUrl, new URL('assets/games/' + posterFile, gameUrl).href);
      const bitmap = await page.evaluate(async src => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return { width: image.naturalWidth, height: image.naturalHeight };
      }, posterUrl);
      if (device.isMobile) assert.equal(bitmap.width, bitmap.height, 'Compact stages use the square poster');
      else assert.ok(bitmap.width > bitmap.height, 'Wide stages use the landscape poster');
      const dimensions = await poster.boundingBox();
      assert.ok(dimensions.width > 280 && dimensions.height > 200);
      const dialog = page.locator('#auth-dialog');
      await guest.locator('[data-auth-open="login"]').click();
      await dialog.waitFor();
      await dialog.locator('#auth-close').click();
      await dialog.waitFor({ state: 'hidden' });
      await guest.locator('[data-auth-open="register"]').click();
      await dialog.locator('#auth-accepted').check();
      await dialog.locator('[data-auth-social="Google"]').click();

      await member.waitFor();
      assert.equal(new URL(page.url()).hash, '#/games/hacksaw-1233');
      assert.ok(await guest.isHidden());
      const providerButton = iframe.contentFrame().getByRole('button', { name: 'Start round' });
      await providerButton.waitFor({ state: 'attached' });
      assert.equal(launches, 1);
      assert.equal(await frameHost.evaluate(host => getComputedStyle(host).opacity), '0',
        'The poster stays visible until the provider signals readiness');
      await providerButton.evaluate(button => {
        button.ownerDocument.defaultView.parent.postMessage({
          event: 'LOOP:HACKSAW_DOCUMENT_LOADED', gameId: 'hacksaw-1233',
        }, location.origin);
      });
      await page.locator('#game-view[data-preview-ready="true"]').waitFor();
      assert.ok(await member.isVisible());
      assert.equal(await frameHost.evaluate(host => getComputedStyle(host).opacity), '1',
        'The provider scene shows through the chooser overlay');
      assert.ok(await iframe.evaluate(frame => frame.closest('[inert]') !== null));
      assert.notEqual(await page.locator('body').getAttribute('data-player-active'), 'true');
      const loadedGame = await iframe.elementHandle();
      if (device.isMobile) {
        const feedback = member.locator('#game-coin-feedback');
        await feedback.evaluate(el => {
          el.textContent = 'Could not change currency. Gold Coins is still selected. Please try again.';
        });
        for (const [width, height, fontSize] of [[621, 1194, '100%'], [320, 844, '125%']]) {
          await page.setViewportSize({ width, height });
          await page.evaluate(size => { document.documentElement.style.fontSize = size; }, fontSize);
          const metrics = await stage.locator('#game-preplay').evaluate(overlay => {
            const root = document.documentElement;
            const player = overlay.getBoundingClientRect();
            const play = overlay.querySelector('#game-play-confirm').getBoundingClientRect();
            return {
              scrollX: overlay.scrollWidth - overlay.clientWidth,
              scrollY: overlay.scrollHeight - overlay.clientHeight,
              pageOverflow: root.scrollWidth - root.clientWidth,
              playVisible: play.top >= player.top && play.bottom <= player.bottom &&
                play.left >= player.left && play.right <= player.right,
            };
          });
          assert.deepEqual(metrics, { scrollX: 0, scrollY: 0, pageOverflow: 0, playVisible: true },
            `The full chooser fits at ${width}px with ${fontSize} text and currency feedback`);
        }
        await feedback.evaluate(el => { el.textContent = ''; });
        await page.evaluate(() => document.documentElement.style.removeProperty('font-size'));
        await page.setViewportSize(device.viewport);
      }
      await member.locator('#game-play-confirm').click();
      await page.locator('body[data-player-active="true"]').waitFor();
      await member.waitFor({ state: 'hidden' });
      assert.ok(await loadedGame.evaluate(frame => frame.isConnected && !frame.closest('[inert]')));
      await providerButton.click({ trial: true });
      assert.equal(launches, 1, 'Choosing to play uses the already loaded game');
      await page.goto(gameUrl.replace('#/games/hacksaw-1233', '#/'));
      await stage.waitFor({ state: 'hidden' });
      assert.equal(await iframe.count(), 0);
      assert.notEqual(await page.locator('body').getAttribute('data-player-active'), 'true');
      assert.deepEqual(errors, []);
    });
  }
});
