import assert from 'node:assert/strict';
import { GAMES } from '../../public/catalog.js';
import { getCatalogAddedAt } from '../../public/catalog-arrivals.js';
import { GAME_FAMILIES, getGamesForCategory } from '../../public/collections.js';

const gameType = page => page.getByRole('combobox', { name: /^Game type\b/ });
const provider = page => page.getByRole('combobox', { name: /^Provider\b/ });
const collection = page => page.getByRole('combobox', { name: /^Collection\b/ });
const sort = scope => scope.getByRole('combobox', { name: /^Sort by\b/ });
const value = control => control.locator('.catalog-select-value').innerText();
const heading = (page, name) => page.getByRole('heading', { level: 1, name, exact: true });
const results = (page, name) => page.getByRole('list', { name, exact: true });
const browse = page => page.getByRole('region', { name: 'Browse games' });
const globalSearch = page => page.getByRole('dialog', { name: 'Search all games', exact: true });
const cardIds = cards => cards.evaluateAll(items => items.map(item => item.dataset.game));

async function selectFilter(page, trigger, listName, option) {
  await trigger.click();
  await page.getByRole('listbox', { name: listName, exact: true })
    .getByRole('option', { name: option, exact: true }).click();
}

async function filterOptions(page, trigger, listName) {
  await trigger.click();
  const menu = page.getByRole('listbox', { name: listName, exact: true });
  await menu.waitFor();
  const labels = await menu.getByRole('option').allTextContents();
  await trigger.press('Escape');
  await menu.waitFor({ state: 'hidden' });
  return labels;
}

async function checkPage(page, hash, title) {
  await page.waitForURL(url => url.hash === hash);
  await heading(page, title).waitFor();
}

async function checkFullScreenSearch(page) {
  const dialog = globalSearch(page);
  await dialog.waitFor();
  await page.waitForURL(url => url.hash.split('?')[0] === '#/search');
  const bounds = await dialog.boundingBox();
  const { width, height } = page.viewportSize();
  assert.ok(bounds && bounds.x <= 1 && bounds.y <= 1 && bounds.width >= width - 2 && bounds.height >= height - 2,
    'The global search dialog fills the viewport');
  const typesBox = await dialog.getByRole('group', { name: 'Game type' }).boundingBox();
  const providerBox = await provider(dialog).boundingBox();
  const sortBox = await sort(dialog).boundingBox();
  assert.ok(Math.abs(providerBox.y - sortBox.y) <= 1 && providerBox.x < sortBox.x);
  if (width >= 1024) assert.ok(Math.abs(typesBox.y - providerBox.y) <= 1, 'Desktop search filters share one row');
  if (width <= 599) assert.ok(providerBox.y >= typesBox.y + typesBox.height, 'Phone selects sit below the game types');
  assert.equal(await dialog.getByRole('searchbox').inputValue(), '');
  return dialog;
}

async function checkCatalogMenu(page, baseUrl, mobile = false) {
  await page.goto(new URL('#/', baseUrl).href);
  const menu = page.locator(mobile ? '#site-menu' : '#site-sidebar');
  const drawerTrigger = page.locator('#mobile-nav-menu');
  if (mobile) await drawerTrigger.click();
  const games = menu.getByRole('button', { name: 'Top Categories', exact: true });
  const allGames = menu.locator('[data-menu-category="games"]');
  const slots = menu.locator('[data-menu-category="slots"]');
  await games.waitFor();
  const order = await menu.locator('[data-menu-feature="support"], [data-menu-category="providers"], [data-menu-group]')
    .evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-label')));
  assert.deepEqual(order, ['Providers', 'Live Support', 'Top Categories']);
  assert.equal(await games.evaluate(button => getComputedStyle(button.parentElement).borderTopStyle), 'solid');
  if (!mobile) assert.equal(await menu.getAttribute('data-expanded'), 'false');
  // The member drawer may remember the group used for the preceding Scratchcards visit.
  if (mobile && await games.getAttribute('aria-expanded') === 'true') await games.click();
  await games.click();
  await allGames.waitFor();
  const destinations = menu.getByRole('group', { name: 'Top Categories', exact: true }).getByRole('button');
  assert.deepEqual(await destinations.allTextContents(), [
    'All games', 'Top Picks', 'Christmas Special', 'New Arrivals', ...GAME_FAMILIES.map(family => family.title),
  ]);
  assert.equal(await games.getAttribute('aria-expanded'), 'true');
  if (!mobile) assert.equal(await menu.getAttribute('data-expanded'), 'true');
  assert.equal(new URL(page.url()).hash, '#/');
  await games.click();
  await allGames.waitFor({ state: 'hidden' });
  assert.equal(new URL(page.url()).hash, '#/');
  await games.click();
  const iconDrawing = locator => locator.evaluate(svg => svg.innerHTML);
  const allGamesDrawing = await iconDrawing(allGames.locator('svg'));
  await allGames.click();
  await checkPage(page, '#/games', 'All Games');
  const titleIcon = page.locator('#catalog-page-title > svg[aria-hidden="true"]');
  assert.equal(await iconDrawing(titleIcon), allGamesDrawing);
  assert.equal(await page.locator('#catalog-page-header button').count(), 0);
  if (mobile) await menu.waitFor({ state: 'hidden' });
  await selectFilter(page, gameType(page), 'Game type', 'Slots');
  await checkPage(page, '#/games?type=slots', 'All Games');
  if (mobile) await drawerTrigger.click();
  assert.equal(await allGames.getAttribute('aria-current'), 'page');
  assert.equal(await slots.getAttribute('aria-current'), null);
  await slots.click();
  await checkPage(page, '#/slots', 'Slots');
  if (mobile) await drawerTrigger.click();
  assert.equal(await slots.getAttribute('aria-current'), 'page');
  const christmas = menu.getByRole('button', { name: 'Christmas Special', exact: true });
  const christmasDrawing = await iconDrawing(christmas.locator('svg'));
  await christmas.click();
  await checkPage(page, '#/collections/christmas-special', 'Christmas Special');
  assert.equal(await iconDrawing(titleIcon), christmasDrawing);
  if (mobile) await menu.waitFor({ state: 'hidden' });
  else assert.equal(await christmas.getAttribute('aria-current'), 'page');
  await page.goBack();
  await checkPage(page, '#/slots', 'Slots');
  if (mobile) await drawerTrigger.click();
  await slots.waitFor();
  assert.equal(await slots.getAttribute('aria-current'), 'page');
  assert.equal(await games.getAttribute('aria-expanded'), 'true');
}

async function checkAllGamesFilters(page, baseUrl) {
  const menu = page.locator('#site-sidebar');
  await page.goto(new URL('#/', baseUrl).href);
  await browse(page).getByRole('button', { name: 'All Games', exact: true }).click();
  await checkPage(page, '#/games', 'All Games');
  assert.equal(await gameType(page).innerText(), 'All game types');
  assert.equal(await sort(page).innerText(), 'Recommended');
  const orderings = await filterOptions(page, sort(page), 'Sort games');
  assert.ok(orderings.includes('Most popular') && orderings.includes('Recently added'));
  assert.ok(!orderings.includes('Featured') && !orderings.includes('Newest release first'));
  const activeMenu = menu.locator('[aria-current="page"]');
  const activeBeforeFiltering = await activeMenu.allTextContents();
  await selectFilter(page, gameType(page), 'Game type', 'Slots');
  await checkPage(page, '#/games?type=slots', 'All Games');
  assert.deepEqual(await activeMenu.allTextContents(), activeBeforeFiltering);
  await selectFilter(page, gameType(page), 'Game type', 'Table Games');
  await checkPage(page, '#/games?type=table', 'All Games');
  assert.deepEqual(await activeMenu.allTextContents(), activeBeforeFiltering);
  assert.equal(await menu.getByRole('button', { name: 'Search games' }).getAttribute('aria-current'), null);
  await selectFilter(page, gameType(page), 'Game type', 'Slots');
  await selectFilter(page, provider(page), 'Game provider', 'Relax Gaming');
  const input = page.getByRole('searchbox');
  await input.fill('gold');
  await page.waitForURL(url => {
    const [path, query] = url.hash.split('?');
    const filters = new URLSearchParams(query);
    return path === '#/games' && filters.get('q') === 'gold'
      && filters.get('type') === 'slots' && filters.get('provider') === 'relax';
  });
  const filteredUrl = page.url();
  const grid = results(page, 'All Games');
  const matches = grid.getByRole('button', { name: /^View .+ by Relax Gaming$/ });
  await matches.first().waitFor();
  assert.equal(await matches.count(), await grid.getByRole('button').count());
  const label = await matches.first().getAttribute('aria-label');
  const [, title] = /^View (.+) by Relax Gaming$/.exec(label);
  await matches.first().click();
  await heading(page, title).waitFor();
  assert.match(new URL(page.url()).hash, /^#\/games\//);
  await page.goBack();
  await page.waitForURL(filteredUrl);
  await grid.getByRole('button', { name: label, exact: true }).waitFor();
  await page.reload();
  await heading(page, 'All Games').waitFor();
  assert.equal(page.url(), filteredUrl);
  assert.equal(await input.inputValue(), 'gold');
  assert.equal(await value(gameType(page)), 'Slots');
  assert.equal(await value(provider(page)), 'Relax Gaming');
}

async function checkDependentFilters(page, baseUrl) {
  await page.goto(new URL('#/games', baseUrl).href);
  await selectFilter(page, collection(page), 'Collection', 'Christmas Special');
  assert.deepEqual(await filterOptions(page, gameType(page), 'Game type'), ['All game types', 'Slots']);
  await selectFilter(page, gameType(page), 'Game type', 'Slots');
  await selectFilter(page, provider(page), 'Game provider', 'Relax Gaming');
  const grid = results(page, 'All Games');
  const allowed = new Set(getGamesForCategory('christmas-special').filter(game => game.providerId === 'relax').map(game => game.id));
  assert.ok(allowed.size > 0);
  assert.deepEqual(new Set(await cardIds(grid.locator('[data-game]'))), allowed);

  await page.goto(new URL('#/games', baseUrl).href);
  await selectFilter(page, gameType(page), 'Game type', 'Table Games');
  if (await collection(page).isVisible() && await collection(page).isEnabled()) {
    assert.ok(!(await filterOptions(page, collection(page), 'Collection')).includes('Christmas Special'));
  }
  await selectFilter(page, gameType(page), 'Game type', 'All game types');
  await page.getByRole('searchbox').fill('Nunchucks');
  await checkPage(page, '#/games?q=Nunchucks', 'All Games');
  assert.equal(await grid.getByRole('button').count(), 1);
  assert.deepEqual(await filterOptions(page, provider(page), 'Game provider'), ['All providers', 'NetEnt']);
  assert.equal(await value(sort(page)), 'Best match');

  await page.goto(new URL('#/games?sort=newest', baseUrl).href);
  await checkPage(page, '#/games?sort=added', 'All Games');
  assert.equal(await value(sort(page)), 'Recently added');
  const gameById = new Map(GAMES.map(game => [game.id, game]));
  const dates = (await cardIds(grid.locator('[data-game]'))).map(id => getCatalogAddedAt(gameById.get(id)));
  assert.ok(dates.length > 0 && dates.every(Number.isFinite));
  assert.deepEqual(dates, dates.toSorted((a, b) => b - a));
}

async function checkLobbyDestinations(page, baseUrl) {
  await page.goto(new URL('#/', baseUrl).href);
  for (const { id, title } of GAME_FAMILIES) {
    const shelf = page.getByRole('region', { name: title, exact: true });
    await shelf.scrollIntoViewIfNeeded();
    await shelf.getByRole('button', { name: /^View all / }).click();
    await checkPage(page, '#/' + id, title);
    assert.equal(await gameType(page).count(), 0);
    await results(page, title).getByRole('button').first().waitFor();
    await page.goBack();
    await page.waitForURL(url => url.hash === '#/');
  }

  for (const [id, title] of [['top-picks', 'Top Picks'], ['christmas-special', 'Christmas Special'], ['new-arrivals', 'New Arrivals']]) {
    const shelf = page.getByRole('region', { name: title, exact: true });
    await shelf.scrollIntoViewIfNeeded();
    const first = await shelf.locator('[data-game]').first().getAttribute('data-game');
    await shelf.getByRole('button', { name: /^See all / }).click();
    const path = '#/collections/' + id;
    await checkPage(page, path, title);
    const cards = results(page, title).locator('[data-game]');
    assert.equal(await cards.first().getAttribute('data-game'), first);
    if (id === 'top-picks') {
      await selectFilter(page, gameType(page), 'Game type', 'Slots');
      await checkPage(page, path + '?type=slots', title);
      await page.reload();
      await checkPage(page, path + '?type=slots', title);
      assert.equal(await value(gameType(page)), 'Slots');
      const allowed = new Set(getGamesForCategory(id).map(game => game.id));
      const slots = new Set(getGamesForCategory('slots').map(game => game.id));
      assert.ok((await cardIds(cards)).every(id => allowed.has(id) && slots.has(id)));
      await selectFilter(page, gameType(page), 'Game type', 'All game types');
      await checkPage(page, path, title);
    }
    if (id === 'new-arrivals') assert.equal(await value(sort(page)), 'Recently added');
    await page.goto(new URL('#/', baseUrl).href);
  }

  const popular = page.getByRole('region', { name: 'Popular', exact: true });
  await popular.scrollIntoViewIfNeeded();
  const popularCards = popular.locator('[data-game]');
  await popularCards.first().waitFor();
  const shelfIds = await cardIds(popularCards);
  assert.equal(new Set(shelfIds).size, 24);
  await popular.getByRole('button', { name: /^See all / }).click();
  await checkPage(page, '#/games?sort=popular', 'All Games');
  const resultIds = await cardIds(results(page, 'All Games').locator('[data-game]'));
  assert.deepEqual(resultIds.slice(0, shelfIds.length), shelfIds);
}

async function checkGlobalFromSlots(page, baseUrl) {
  await page.goto(new URL('#/slots?provider=relax', baseUrl).href);
  await checkPage(page, '#/slots?provider=relax', 'Slots');
  await results(page, 'Slots').getByRole('button').first().waitFor();
  const before = await page.evaluate(() => {
    window.scrollTo({ top: 380, behavior: 'instant' });
    return window.scrollY;
  });
  assert.ok(before > 0);
  const search = page.locator('#site-sidebar').getByRole('button', { name: 'Search games' });
  await search.click();
  const dialog = await checkFullScreenSearch(page);
  const slots = new Set(getGamesForCategory('slots').map(game => game.id));
  const game = getGamesForCategory('table').find(game => !slots.has(game.id) && game.providerId !== 'relax');
  await dialog.getByRole('searchbox').fill(game.title);
  const fromAnotherScope = dialog.getByRole('button', { name: 'View ' + game.title + ' by ' + game.providerName, exact: true });
  await fromAnotherScope.waitFor();
  await page.keyboard.press('Escape');
  await checkPage(page, '#/slots?provider=relax', 'Slots');
  await dialog.waitFor({ state: 'hidden' });
  await page.waitForFunction(y => Math.abs(window.scrollY - y) <= 1, before);
  assert.equal(await value(provider(page)), 'Relax Gaming');

  await search.click();
  await checkFullScreenSearch(page);
  const types = dialog.getByRole('group', { name: 'Game type' });
  assert.equal(await types.getByRole('button', { name: 'All games', exact: true }).getAttribute('aria-pressed'), 'true');
  assert.equal(await provider(dialog).innerText(), 'All providers');
  assert.equal(await sort(dialog).innerText(), 'Recommended');
  assert.equal(await dialog.locator('#global-search-provider').inputValue(), '');
  await types.getByRole('button', { name: 'Table Games', exact: true }).click();
  await selectFilter(page, provider(dialog), 'Game provider', game.providerName);
  await dialog.getByRole('searchbox').fill(game.title);
  await selectFilter(page, sort(dialog), 'Sort games', 'Recently added');
  const filteredSearchUrl = page.url();
  const criteria = new URLSearchParams(new URL(filteredSearchUrl).hash.split('?')[1]);
  assert.equal(criteria.get('type'), 'table');
  assert.equal(criteria.get('provider'), game.providerId);
  assert.equal(criteria.get('q'), game.title);
  assert.equal(criteria.get('sort'), 'added');
  await page.reload();
  await dialog.waitFor();
  assert.equal(page.url(), filteredSearchUrl);
  assert.equal(await types.getByRole('button', { name: 'Table Games', exact: true }).getAttribute('aria-pressed'), 'true');
  assert.equal(await dialog.locator('#global-search-provider').inputValue(), game.providerId);
  assert.equal(await value(sort(dialog)), 'Recently added');
  await fromAnotherScope.click();
  await heading(page, game.title).waitFor();
  await page.getByRole('button', { name: 'Back to search results', exact: true }).click();
  await dialog.waitFor();
  await fromAnotherScope.waitFor();
  assert.equal(await dialog.getByRole('searchbox').inputValue(), game.title);
  assert.equal(page.url(), filteredSearchUrl);
  assert.equal(await dialog.locator('#global-search-provider').inputValue(), game.providerId);
  await page.goBack();
  await checkPage(page, '#/slots?provider=relax', 'Slots');
}

export async function checkCatalogJourney(page, baseUrl) {
  await checkCatalogMenu(page, baseUrl);
  await checkAllGamesFilters(page, baseUrl);
  await checkDependentFilters(page, baseUrl);
  await checkLobbyDestinations(page, baseUrl);
  await checkGlobalFromSlots(page, baseUrl);
}

export async function checkMobileCatalogJourney(page, baseUrl) {
  await page.goto(new URL('#/', baseUrl).href);
  assert.equal(await page.locator('.top-bar').getByRole('button', { name: /search/i, includeHidden: true }).count(), 0);
  const open = browse(page).getByRole('button', { name: 'Search games' });
  await open.click();
  const dialog = await checkFullScreenSearch(page);
  await dialog.getByRole('searchbox').fill('roulette');
  await dialog.getByRole('button', { name: /^View .*roulette.* by /i }).first().waitFor();
  await dialog.getByRole('button', { name: 'Close search', exact: true }).click();
  await page.waitForURL(url => url.hash === '#/');
  await open.waitFor();
  const shelf = page.getByRole('region', { name: 'Scratchcards', exact: true });
  await shelf.scrollIntoViewIfNeeded();
  await shelf.getByRole('button', { name: /^View all / }).click();
  await checkPage(page, '#/scratchcards', 'Scratchcards');
  assert.equal(await gameType(page).count(), 0);
  await page.goBack();
  await open.click();
  await checkFullScreenSearch(page);
  await dialog.getByRole('searchbox').fill('Nunchucks');
  await dialog.getByRole('button', { name: 'View Nunchucks by NetEnt', exact: true }).waitFor();
  assert.deepEqual(await filterOptions(page, provider(dialog), 'Game provider'), ['All providers', 'NetEnt']);
  await selectFilter(page, provider(dialog), 'Game provider', 'NetEnt');
  const types = dialog.getByRole('group', { name: 'Game type' });
  await types.getByRole('button', { name: 'Slots', exact: true }).click();
  assert.equal(await types.getByRole('button', { name: 'Slots', exact: true }).getAttribute('aria-pressed'), 'true');
  assert.equal(await dialog.getByRole('list').getByRole('button').count(), 1);
  assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth), 'All filters fit inside the mobile dialog');
  await page.goBack();
  await page.waitForURL(url => url.hash === '#/');
  await open.waitFor();
  await dialog.waitFor({ state: 'hidden' });

  // The mobile sidebar is available to signed-in players.
  await page.getByRole('button', { name: 'Register', exact: true }).click();
  await page.locator('#auth-email').fill('catalog-navigation@example.test');
  await page.locator('#auth-password').fill('catalog-menu-test');
  await page.locator('#auth-accepted').check();
  await page.locator('#auth-submit').click();
  await page.locator('body[data-auth="member"][data-app-state="ready"]').waitFor();
  await checkCatalogMenu(page, baseUrl, true);
}
