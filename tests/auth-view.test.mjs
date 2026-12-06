import { requestDialogClose } from '../public/dialog-motion.js';
import { bindPasswordToggle } from '../public/field-actions.js';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { createAuthRouter, requiresAccount } from '../public/auth-routing.js';
import { showSessionSplash } from '../public/session-reload.js';

const source = (await readFile(new URL('../public/auth-view.js', import.meta.url), 'utf8'))
  .replace(/^import .*;\r?\n/gm, '').replace('export function initAuthView', 'function initAuthView');

function authPage({ savedDemo = true, signedIn = false, loginError, resumeResult, logoutResult,
  initialRoute = { type: 'home' }, starting = false } = {}) {
  let focused, onAccountChange;
  const nodes = {}, dialogs = [], writes = [], restarts = [], steps = new Map();
  class Node {
    constructor() { this.listeners = new Map(); this.attributes = new Map(); this.dataset = {}; this.open = false; this.hidden = false; this.isConnected = true; this.value = ''; }
    addEventListener(type, fn) { const list = this.listeners.get(type) || []; list.push(fn); this.listeners.set(type, list); }
    async fire(type, event = {}) { for (const fn of this.listeners.get(type) || []) await fn({ preventDefault() {}, ...event }); }
    setAttribute(name, value) { this.attributes.set(name, value); }
    removeAttribute(name) { this.attributes.delete(name); }
    getAttribute(name) { return this.attributes.get(name); }
    querySelector(selector) { return selector === '[data-auth-label]' ? this.label : nodes[selector]; }
    focus() { focused = this; }
    showModal() { this.open = true; }
    close() { this.open = false; steps.delete(this); }
    reportValidity() { return true; }
    reset() { nodes['#auth-email'].value = ''; nodes['#auth-password'].value = ''; }
  }
  for (const selector of ['#auth-dialog', '#auth-form', '#auth-email', '#auth-password', '#auth-accepted', '#auth-submit',
    '#auth-feedback', '#auth-session-status', '#auth-register-fields', '#auth-forgot', '#auth-recovery', '#auth-recovery-back', '#auth-resume-demo',
    '#auth-password-toggle', '#auth-tab-login', '#auth-tab-register', '#auth-title', '#auth-panel', '#auth-close',
    '#auth-terms-toggle', '#auth-terms', '.auth-layout', '#guest-header-actions', '#coin-wallet', '#coin-type-switch',
    '#header-profile', '#header-wallet-controls', '#header-member-actions', '#app-loader', '#app-loader-brand']) nodes[selector] = new Node();
  nodes['#app-loader'].hidden = !starting;
  nodes['#app-loader-brand'].dataset.paused = 'true';
  const opener = new Node(), otherDialog = new Node();
  const social = Object.fromEntries(['Google', 'Facebook'].map(provider => {
    const button = new Node();
    button.dataset.authSocial = provider;
    button.label = new Node();
    button.label.textContent = provider;
    return [provider, button];
  }));
  nodes['#auth-resume-demo'].textContent = 'Enter saved account';
  dialogs.push(nodes['#auth-dialog'], otherDialog);
  const document = Object.assign(new Node(), {
    body: { dataset: starting ? { appState: 'loading', appStarting: 'true' } : { appState: 'ready' } }, activeElement: opener,
    querySelector: selector => selector === 'dialog[open]' ? dialogs.find(dialog => dialog.open) : nodes[selector],
    querySelectorAll: selector => selector === 'dialog[open]' ? dialogs.filter(dialog => dialog.open)
      : selector === '[data-auth-social]' ? Object.values(social) : [],
  });
  const popupNavigation = {
    pushStep(dialog, step) { steps.set(dialog, step); },
    clearSteps(dialog) { steps.delete(dialog); },
    backStep(dialog, id) {
      const step = steps.get(dialog);
      if (!step || step.id !== id) return false;
      steps.delete(dialog);
      step.onBack();
      return true;
    },
  };
  function updateSession(next) { signedIn = next; onAccountChange(); }
  const account = {
    isSignedIn: () => signedIn, subscribe(fn) { onAccountChange = fn; }, getSnapshot: () => ({ isTest: true, identity: savedDemo ? {} : null }),
    async resumeDemo(options) {
      writes.push(options);
      const result = resumeResult ? await resumeResult : { ok: true };
      if (result.ok) { savedDemo = true; updateSession(true); }
      return result;
    },
    async login(input) {
      writes.push(input);
      if (loginError) return { ok: false, reason: loginError };
      updateSession(true);
      return { ok: true };
    },
    async register(input) {
      writes.push(input);
      savedDemo = true;
      updateSession(true);
      return { ok: true };
    },
    async logout() {
      writes.push('logout');
      const result = logoutResult ? await logoutResult : { ok: true };
      if (result.ok) updateSession(false);
      return result;
    },
  };
  let currentRoute = initialRoute;
  const navigations = [], routeListeners = [];
  const router = {
    subscribe(listener) { routeListeners.push(listener); },
    getRoute: () => currentRoute,
    navigate(route) {
      currentRoute = route;
      navigations.push(route);
      for (const listener of routeListeners) listener(route);
    },
  };
  const splashVisible = () => !nodes['#app-loader'].hidden && document.body.dataset.appState === 'loading';
  const splashAtRestart = [];
  function restartSession(destination = {}) {
    splashAtRestart.push(splashVisible());
    restarts.push(JSON.parse(JSON.stringify(destination)));
  }
  const context = { requestDialogClose, bindPasswordToggle, document, account, router, popupNavigation, restartSession,
    showSessionSplash: () => showSessionSplash(document), createAuthRouter, requiresAccount, queueMicrotask, Event };
  const api = vm.runInNewContext(`${source}\ninitAuthView({account, router, popupNavigation, restartSession});`, context);
  function finishBoot() {
    document.body.dataset.appState = 'ready';
    nodes['#app-loader'].hidden = true;
    delete document.body.dataset.appStarting;
    return document.fire('loop:app-ready');
  }
  function socialClick(provider) { return document.fire('click', { target: { closest: () => social[provider] } }); }
  return { api, nodes, popupNavigation, steps, opener, otherDialog, document, writes, restarts, navigations, social, socialClick,
    updateSession, splashVisible, splashAtRestart, finishBoot, focused: () => focused };
}

for (const provider of ['Google', 'Facebook']) {
  test(`${provider} asks new visitors for consent and lets returning visitors log in directly`, async () => {
    const socialClick = page => page.socialClick(provider);
    const fresh = authPage({ savedDemo: false });
    fresh.api.open('login');
    await socialClick(fresh);
    assert.equal(fresh.nodes['#auth-register-fields'].hidden, false);
    assert.equal(fresh.focused(), fresh.nodes['#auth-accepted']);
    await socialClick(fresh);
    assert.deepEqual(fresh.writes, []);
    assert.deepEqual(fresh.restarts, []);
    fresh.nodes['#auth-accepted'].checked = true;
    await socialClick(fresh);
    assert.equal(fresh.writes[0].createIfMissing, true);
    assert.equal(fresh.writes[0].accepted, true);
    assert.equal(fresh.nodes['#auth-dialog'].open, false);
    assert.deepEqual(fresh.restarts, [{}]);

    const returning = authPage();
    returning.api.open('login');
    await socialClick(returning);
    assert.equal(returning.writes[0].createIfMissing, false);
    assert.equal(returning.writes[0].accepted, false);
    assert.equal(returning.nodes['#auth-dialog'].open, false);
    assert.deepEqual(returning.restarts, [{}]);
  });
}

test('a pending demo login labels only the chosen provider, announces it and prevents a second submission', async () => {
  const deferred = Promise.withResolvers();
  const page = authPage({ resumeResult: deferred.promise });
  page.api.open();
  const login = page.socialClick('Facebook');
  const button = page.social.Facebook;
  const feedback = page.nodes['#auth-feedback'];
  assert.equal(button.label.textContent, 'Signing in…');
  assert.equal(button.getAttribute('aria-busy'), 'true');
  assert.equal(feedback.textContent, button.label.textContent);
  assert.equal(page.social.Google.label.textContent, 'Google');
  assert.equal(page.nodes['#auth-resume-demo'].textContent, 'Enter saved account');
  await page.socialClick('Google');
  await page.nodes['#auth-form'].fire('submit');
  assert.equal(page.writes.length, 1);
  deferred.resolve({ ok: false, reason: 'Storage unavailable.' });
  await login;
  assert.equal(button.label.textContent, 'Facebook');
  assert.equal(button.getAttribute('aria-busy'), undefined);
  assert.equal(page.social.Google.disabled, false);
  assert.equal(feedback.textContent, 'Storage unavailable.');
  assert.equal(feedback.className, 'auth-feedback');
  assert.deepEqual(page.restarts, []);
});

test('a late failure cannot reopen a dismissed dialog or overwrite a fresh registration form', async () => {
  for (const reopen of [false, true]) {
    const deferred = Promise.withResolvers();
    const page = authPage({ resumeResult: deferred.promise });
    page.api.open();
    const login = page.socialClick('Google');
    await page.nodes['#auth-close'].fire('click');
    await page.nodes['#auth-dialog'].fire('close');
    if (reopen) page.api.open('register');
    deferred.reject(new Error('Delayed storage error'));
    await login;
    assert.equal(page.nodes['#auth-dialog'].open, reopen);
    assert.equal(page.nodes['#auth-feedback'].textContent, '');
    assert.equal(page.nodes['#auth-submit'].textContent, reopen ? 'Register' : 'Login');
    assert.equal(page.social.Google.label.textContent, 'Google');
    assert.deepEqual(page.restarts, []);
  }
});

test('recovery failure stays in the same panel with an available retry', async () => {
  const deferred = Promise.withResolvers();
  const page = authPage({ resumeResult: deferred.promise });
  page.api.open();
  await page.nodes['#auth-forgot'].fire('click');
  const button = page.nodes['#auth-resume-demo'];
  const login = button.fire('click');
  assert.equal(button.textContent, 'Signing in…');
  deferred.resolve({ ok: false, reason: 'Account unavailable.' });
  await login;
  assert.equal(page.nodes['#auth-recovery'].hidden, false);
  assert.equal(page.nodes['#auth-feedback'].textContent, 'Account unavailable.');
  assert.equal(button.disabled, false);
  assert.equal(button.textContent, 'Enter saved account');
  assert.deepEqual(page.restarts, []);
});

test('email login, registration and saved-account recovery restart on the current page', async () => {
  for (const mode of ['login', 'register', 'resume']) {
    const page = authPage();
    const dialog = page.nodes['#auth-dialog'];
    const originalClose = dialog.close.bind(dialog);
    let splashAtClose;
    dialog.close = () => { splashAtClose = page.splashVisible(); originalClose(); };
    page.api.open(mode === 'register' ? 'register' : 'login');
    page.nodes['#auth-accepted'].checked = true;
    if (mode === 'resume') {
      await page.nodes['#auth-forgot'].fire('click');
      await page.nodes['#auth-resume-demo'].fire('click');
    } else {
      await page.nodes['#auth-form'].fire('submit');
    }
    assert.equal(page.writes.length, 1);
    assert.equal(page.nodes['#auth-dialog'].open, false);
    assert.equal(splashAtClose, true, 'the underlying lobby is covered before the dialog closes');
    assert.deepEqual(page.splashAtRestart, [true]);
    assert.deepEqual(page.restarts, [{}]);
  }
});

test('login forwards the protected destination to the new document', async () => {
  const page = authPage();
  const route = { type: 'favorites' };
  page.api.router.navigate(route);
  assert.deepEqual(page.navigations, []);
  assert.equal(page.nodes['#auth-dialog'].open, true);
  await page.nodes['#auth-form'].fire('submit');
  assert.equal(page.nodes['#auth-dialog'].open, false);
  assert.deepEqual(page.navigations, []);
  assert.deepEqual(page.restarts, [{ route }]);
});

test('a private deep link leaves the startup splash unobstructed, then opens login for the requested route', async () => {
  const initialRoute = { type: 'favorites', query: 'space' };
  const page = authPage({ initialRoute, starting: true });
  assert.deepEqual(page.api.router.getRoute(), { type: 'home' });
  assert.equal(page.splashVisible(), true);
  assert.equal(page.nodes['#auth-dialog'].open, false);
  await page.finishBoot();
  assert.equal(page.nodes['#auth-dialog'].open, true);
  await page.nodes['#auth-form'].fire('submit');
  assert.deepEqual(page.restarts, [{ route: initialRoute }]);
});

test('a different public route reached during boot cancels the deferred login', async () => {
  const page = authPage({ initialRoute: { type: 'favorites' }, starting: true });
  page.api.router.navigate({ type: 'providers' });
  await page.finishBoot();
  assert.equal(page.nodes['#auth-dialog'].open, false);
  assert.deepEqual(page.api.router.getRoute(), { type: 'providers' });
});

test('the latest private destination requested before readiness is resumed after login', async () => {
  const page = authPage({ initialRoute: { type: 'favorites' }, starting: true });
  const route = { type: 'store' };
  page.api.router.navigate(route);
  assert.equal(page.nodes['#auth-dialog'].open, false);
  await page.finishBoot();
  await page.nodes['#auth-form'].fire('submit');
  assert.deepEqual(page.restarts, [{ route }]);
});

test('login forwards a modal intent without opening the modal in the old document', async () => {
  const page = authPage();
  const resume = { type: 'profile', edit: true };
  let opens = 0;
  page.api.require(() => { opens++; }, resume);
  await page.nodes['#auth-form'].fire('submit');
  assert.equal(opens, 0);
  assert.deepEqual(page.restarts, [{ resume }]);
});

test('the full splash covers an asynchronous favorite action through the sign-in restart', async () => {
  const page = authPage();
  const started = Promise.withResolvers(), saved = Promise.withResolvers();
  let writes = 0;
  page.api.require(async () => { writes++; started.resolve(page.splashVisible()); await saved.promise; });
  const login = page.nodes['#auth-form'].fire('submit');
  assert.equal(await started.promise, true);
  assert.deepEqual(page.restarts, []);
  saved.resolve();
  await login;
  assert.equal(writes, 1);
  assert.deepEqual(page.restarts, [{}]);
  assert.deepEqual(page.splashAtRestart, [true]);
});

test('failed and canceled gated login attempts cannot open the earlier private destination', async () => {
  const route = { type: 'favorites' };
  const failed = authPage({ loginError: 'Incorrect password' });
  failed.api.router.navigate(route);
  await failed.nodes['#auth-form'].fire('submit');
  assert.deepEqual(failed.navigations, []);
  assert.deepEqual(failed.restarts, []);
  assert.equal(failed.nodes['#auth-dialog'].open, true);
  const pending = Promise.withResolvers();
  const canceled = authPage({ resumeResult: pending.promise });
  canceled.api.router.navigate(route);
  const login = canceled.socialClick('Google');
  await canceled.nodes['#auth-close'].fire('click');
  await canceled.nodes['#auth-dialog'].fire('close');
  canceled.api.open('login');
  pending.resolve({ ok: true });
  await login;
  assert.deepEqual(canceled.navigations, []);
  assert.deepEqual(canceled.restarts, [{}], 'the committed account change restarts without the canceled destination');
});

test('logout commits once before restarting at the guest lobby', async () => {
  const commit = Promise.withResolvers();
  const page = authPage({ signedIn: true, logoutResult: commit.promise });
  const action = page.api.logout();
  const duplicate = page.api.logout();
  assert.deepEqual(page.restarts, []);
  assert.equal(page.splashVisible(), false);
  assert.equal(page.document.body.dataset.auth, 'member');
  commit.resolve({ ok: true });
  assert.equal((await action).ok, true);
  await duplicate;
  assert.deepEqual(page.writes, ['logout']);
  assert.deepEqual(page.splashAtRestart, [true]);
  assert.deepEqual(page.restarts, [{ route: { type: 'home' } }]);
});

test('a failed logout keeps the signed-in session and does not restart', async () => {
  const page = authPage({ signedIn: true, logoutResult: { ok: false, reason: 'Unable to log out.' } });
  const result = await page.api.logout();
  assert.equal(result.ok, false);
  assert.equal(page.document.body.dataset.auth, 'member');
  assert.deepEqual(page.restarts, []);
  assert.equal(page.splashVisible(), false);
});

test('failed and canceled logins do not restart the app', async () => {
  const page = authPage({ loginError: 'Incorrect password' });
  page.api.open();
  await page.nodes['#auth-form'].fire('submit');
  assert.equal(page.nodes['#auth-dialog'].open, true);
  assert.equal(page.nodes['#auth-feedback'].textContent, 'Incorrect password');
  assert.equal(page.splashVisible(), false);
  await page.nodes['#auth-close'].fire('click');
  await page.nodes['#auth-dialog'].fire('close');
  assert.equal(page.nodes['#auth-dialog'].open, false);
  assert.deepEqual(page.restarts, []);
  assert.equal(page.splashVisible(), false);
});

test('a cross-tab sign-in during a locally failing attempt never shows the departure splash', async () => {
  const result = Promise.withResolvers();
  const page = authPage({ resumeResult: result.promise });
  page.api.open();
  const login = page.socialClick('Google');
  page.updateSession(true);
  assert.equal(page.splashVisible(), false);
  result.resolve({ ok: false, reason: 'Unable to sign in.' });
  await login;
  assert.equal(page.nodes['#auth-dialog'].open, false);
  assert.equal(page.splashVisible(), false);
  assert.deepEqual(page.restarts, []);
});

test('restored accounts and cross-tab session updates do not restart the current tab', async () => {
  const page = authPage({ signedIn: true });
  page.updateSession(true);
  page.updateSession(false);
  page.api.open();
  page.updateSession(true);
  await Promise.resolve();
  assert.equal(page.nodes['#auth-dialog'].open, false);
  assert.deepEqual(page.restarts, []);
  assert.equal(page.splashVisible(), false);
});

test('Back from account recovery restores login in place and preserves the requested action', async () => {
  const page = authPage(), n = page.nodes, dialog = n['#auth-dialog'];
  let resumed = 0;
  page.api.require(() => { resumed++; });
  n['#auth-email'].value = 'member@example.com';
  await n['#auth-forgot'].fire('click');
  assert.equal(n['#auth-form'].hidden, true);
  assert.equal(n['#auth-recovery'].hidden, false);
  assert.equal(page.focused(), n['#auth-recovery-back']);
  dialog.scrollTop = 180;
  n['.auth-layout'].scrollTop = 180;
  assert.equal(page.popupNavigation.backStep(dialog, 'recovery'), true);
  assert.equal(dialog.open, true);
  assert.equal(n['#auth-form'].hidden, false);
  assert.equal(n['#auth-recovery'].hidden, true);
  assert.equal(n['#auth-email'].value, 'member@example.com');
  assert.equal(page.focused(), n['#auth-tab-login']);
  assert.equal(dialog.scrollTop, 0);
  assert.equal(n['.auth-layout'].scrollTop, 0);
  assert.equal(resumed, 0);
  assert.deepEqual(page.writes, []);
  n['#auth-password'].value = 'safe-password';
  await n['#auth-form'].fire('submit');
  assert.equal(dialog.open, false);
  assert.equal(resumed, 1);
  assert.deepEqual(page.restarts, [{}]);
});

test('Back to Login consumes its step and closing recovery cancels the pending action', async () => {
  const page = authPage(), n = page.nodes, dialog = n['#auth-dialog'];
  let resumed = 0;
  page.api.require(() => { resumed++; });
  await n['#auth-forgot'].fire('click');
  await n['#auth-recovery-back'].fire('click');
  assert.equal(page.steps.size, 0);
  assert.equal(dialog.open, true);
  await n['#auth-forgot'].fire('click');
  await n['#auth-close'].fire('click');
  await dialog.fire('close');
  assert.equal(dialog.open, false);
  assert.equal(page.focused(), page.opener);
  page.api.open();
  await n['#auth-form'].fire('submit');
  assert.equal(resumed, 0);
});

test('a late auth close event neither steals another popup focus nor resets reopened login', async () => {
  const page = authPage(), n = page.nodes, dialog = n['#auth-dialog'];
  page.api.open();
  await n['#auth-close'].fire('click');
  page.otherDialog.showModal();
  page.otherDialog.focus();
  await dialog.fire('close');
  assert.equal(page.focused(), page.otherDialog);
  page.otherDialog.close();
  page.api.open();
  n['#auth-email'].value = 'draft@example.com';
  await dialog.fire('close');
  assert.equal(n['#auth-email'].value, 'draft@example.com');
  assert.equal(page.document.body.dataset.authDialog, 'open');
});
