import assert from 'node:assert/strict';
import test from 'node:test';
import { IDBFactory } from 'fake-indexeddb';
import { openDemoAccount } from '../public/demo-account.js';
import { initWalletMenu } from '../public/wallet-menu.js';

async function menuPage() {
  const account = await openDemoAccount({ indexedDB: new IDBFactory(), scope: undefined });
  await account.register({ email: 'wallet-menu@example.test', password: 'WalletMenu37!', accepted: true });
  const ids = ['header-wallet-controls', 'wallet-currency-menu', 'coin-type-switch', 'currency-coin',
    'wallet-how-it-works', 'wallet-menu-status', 'header-avatar',
    ...['GC', 'SC'].flatMap(code => [`wallet-row-${code}`, `wallet-select-${code}`, `wallet-name-${code}`, `wallet-amount-${code}`])];
  const nodes = Object.fromEntries(ids.map(id => [id, {
    hidden: id === 'wallet-currency-menu', attributes: {}, dataset: {}, listeners: {}, textContent: '',
    setAttribute(key, value) { this.attributes[key] = value; },
    removeAttribute(key) { delete this.attributes[key]; },
    addEventListener(key, callback) { this.listeners[key] = callback; },
    focus() { this.focused = true; },
    click() { return this.listeners.click?.(); },
  }]));
  nodes['header-wallet-controls'].contains = target => Object.values(nodes).includes(target);
  const events = {}, routes = [], helpRequests = [], body = { dataset: {} };
  const menu = initWalletMenu({ account,
    document: { body, querySelector: selector => nodes[selector.slice(1)], addEventListener: (key, callback) => { events[key] = callback; } },
    router: { getRoute: () => ({ type: 'game-details' }), subscribe: callback => routes.push(callback) },
    selectCurrency: code => account.selectCurrency(code),
    openHowToPlay({ returnFocusTo }) {
      assert.equal(nodes['wallet-currency-menu'].hidden, true);
      assert.equal(nodes['coin-type-switch'].attributes['aria-expanded'], 'false');
      helpRequests.push(returnFocusTo);
    },
  });
  return { account, nodes, events, body, menu, helpRequests, route: () => routes.forEach(callback => callback()) };
}

test('currency menu names the balance on game details until the provider is shown', async () => {
  const { account, nodes, body, menu } = await menuPage();
  try {
    const trigger = nodes['coin-type-switch'];
    assert.equal(trigger.attributes['aria-label'], 'Gold Coins balance: 0. Choose currency');
    body.dataset.playerActive = 'true';
    menu.render();
    assert.equal(trigger.attributes['aria-label'], 'Gold Coins In Play. Choose currency');
    body.dataset.playerActive = 'false';
    menu.render();
    assert.equal(trigger.attributes['aria-label'], 'Gold Coins balance: 0. Choose currency');
  } finally { account.close(); }
});

test('currency menu uses real balances and honors the balance visibility saved in Settings', async () => {
  const page = await menuPage();
  try {
    const { account, nodes, menu } = page;
    const ledger = account.getSnapshot().ledger;
    const balances = account.getSnapshot().wallet.balances;
    assert.equal(nodes['wallet-amount-GC'].textContent, '0');
    assert.equal(nodes['wallet-name-GC'].textContent, 'Gold Coins');
    assert.equal(nodes['wallet-name-SC'].textContent, 'Super Coins');
    assert.equal(nodes['wallet-amount-SC'].textContent, '0.00');
    menu.toggle();
    await nodes['wallet-select-SC'].click();
    assert.equal(account.getSnapshot().wallet.currency, 'SC');
    assert.equal(nodes['wallet-select-SC'].attributes['aria-pressed'], 'true');
    assert.equal(nodes['wallet-currency-menu'].hidden, true);
    assert.equal(nodes['currency-coin'].src, 'assets/coins/super-coin-front.webp');
    await account.saveSettings({ hideBalance: true, reducedMotion: true });
    menu.toggle();
    assert.equal(account.getMemberState().settings.hideBalance, true);
    assert.equal(account.getMemberState().settings.reducedMotion, true);
    assert.equal(nodes['wallet-amount-GC'].textContent, '••••••');
    assert.equal(nodes['wallet-amount-SC'].textContent, '••••••');
    assert.equal(nodes['coin-type-switch'].attributes['aria-label'], 'Super Coins balance hidden. Choose currency');
    assert.doesNotMatch(nodes['wallet-select-SC'].attributes['aria-label'], /0\.00/);
    assert.equal(account.getSnapshot().wallet.currency, 'SC');
    assert.deepEqual(account.getSnapshot().wallet.balances, balances);
    assert.deepEqual(account.getSnapshot().ledger, ledger);
    assert.equal(nodes['wallet-currency-menu'].hidden, false);
  } finally { page.account.close(); }
});

test('How it works closes the currency menu and supplies its trigger for focus restoration', async () => {
  const { account, nodes, helpRequests } = await menuPage();
  try {
    const trigger = nodes['coin-type-switch'];
    trigger.listeners.keydown({ key: 'ArrowDown', preventDefault() {} });
    assert.equal(nodes['wallet-currency-menu'].hidden, false);
    const before = account.getSnapshot();
    const settings = account.getMemberState().settings;
    await nodes['wallet-how-it-works'].click();
    assert.deepEqual(helpRequests, [trigger]);
    assert.deepEqual(account.getSnapshot().wallet, before.wallet);
    assert.deepEqual(account.getSnapshot().ledger, before.ledger);
    assert.deepEqual(account.getMemberState().settings, settings);
  } finally { account.close(); }
});

test('wallet menu supports keyboard entry, Escape, outside dismissal, routing and logout', async () => {
  const page = await menuPage();
  try {
    const { nodes, menu, events } = page;
    nodes['coin-type-switch'].listeners.keydown({ key: 'ArrowDown', preventDefault() {} });
    assert.equal(nodes['wallet-currency-menu'].hidden, false);
    assert.equal(nodes['wallet-select-GC'].focused, true);
    events.keydown({ key: 'Escape', preventDefault() {} });
    assert.equal(nodes['wallet-currency-menu'].hidden, true);
    assert.equal(nodes['coin-type-switch'].focused, true);
    menu.toggle();
    events.pointerdown({ target: nodes['wallet-how-it-works'] });
    assert.equal(nodes['wallet-currency-menu'].hidden, false);
    events.pointerdown({ target: {} });
    assert.equal(nodes['wallet-currency-menu'].hidden, true);
    menu.toggle();
    page.route();
    assert.equal(nodes['wallet-currency-menu'].hidden, true);
    menu.toggle();
    await page.account.logout();
    assert.equal(nodes['wallet-currency-menu'].hidden, true);
    menu.toggle();
    assert.equal(nodes['wallet-currency-menu'].hidden, true);
  } finally { page.account.close(); }
});
