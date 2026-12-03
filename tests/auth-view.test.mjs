import { requestDialogClose } from '../public/dialog-motion.js';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { createAuthRouter, requiresAccount } from '../public/auth-routing.js';

const source = (await readFile(new URL('../public/auth-view.js', import.meta.url), 'utf8'))
  .replace(/^import .*;\r?\n/gm, '').replace('export function initAuthView', 'function initAuthView');

function authPage({ savedDemo = true, signedIn = false, loginError, resumeResult, runSessionChange } = {}) {
  let focused, onAccountChange;
  const nodes = {}, dialogs = [], writes = [], events = [], steps = new Map();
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
    '#header-profile', '#header-wallet-controls', '#header-member-actions']) nodes[selector] = new Node();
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
    body: { dataset: {} }, activeElement: opener,
    dispatchEvent(event) { events.push(event.type); return true; },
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
      updateSession(false);
      return { ok: true };
    },
  };
  const navigations = [];
  const router = { subscribe() {}, getRoute: () => ({ type: 'home' }), navigate(route) { navigations.push(route); } };
  const context = { requestDialogClose, document, account, router, popupNavigation, runSessionChange, createAuthRouter, requiresAccount, queueMicrotask, Event };
  const api = vm.runInNewContext(`${source}\ninitAuthView({account, router, popupNavigation, runSessionChange});`, context);
  function socialClick(provider) { return document.fire('click', { target: { closest: () => social[provider] } }); }
  return { api, nodes, popupNavigation, steps, opener, otherDialog, document, writes, events, navigations, social, socialClick, updateSession, focused: () => focused };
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
    assert.deepEqual(fresh.events, []);
    fresh.nodes['#auth-accepted'].checked = true;
    await socialClick(fresh);
    assert.equal(fresh.writes[0].createIfMissing, true);
    assert.equal(fresh.writes[0].accepted, true);
    assert.equal(fresh.nodes['#auth-dialog'].open, false);
    assert.deepEqual(fresh.events, ['loop:sign-in']);

    const returning = authPage();
    returning.api.open('login');
    await socialClick(returning);
    assert.equal(returning.writes[0].createIfMissing, false);
    assert.equal(returning.writes[0].accepted, false);
    assert.equal(returning.nodes['#auth-dialog'].open, false);
    assert.deepEqual(returning.events, ['loop:sign-in']);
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
    assert.deepEqual(page.events, []);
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
});

test('successful email login emits one sign-in event after the dialog closes', async () => {
  const page = authPage();
  page.api.open();
  await page.nodes['#auth-form'].fire('submit');
  assert.equal(page.nodes['#auth-dialog'].open, false);
  assert.equal(page.nodes['#auth-session-status'].textContent, 'Signed in.');
  assert.deepEqual(page.events, ['loop:sign-in']);
});

test('account transitions wrap the selected operation and resume the intended action only after the loader finishes', async () => {
  const modes = [
    ['login', 'Signing in…'], ['register', 'Creating account…'], ['resume', 'Signing in…'],
    ['create-demo', 'Creating account…'],
  ];
  for (const [mode, label] of modes) {
    const committed = Promise.withResolvers(), revealed = Promise.withResolvers();
    const labels = [];
    const page = authPage({ savedDemo: mode !== 'create-demo', runSessionChange: async (value, operation) => {
      labels.push(value);
      const result = await operation();
      committed.resolve();
      await revealed.promise;
      return result;
    } });
    let resumed = 0;
    page.api.open(['register', 'create-demo'].includes(mode) ? 'register' : 'login', () => { resumed++; });
    page.nodes['#auth-accepted'].checked = true;
    if (mode === 'resume') await page.nodes['#auth-forgot'].fire('click');
    const action = mode === 'create-demo' ? page.socialClick('Google')
      : mode === 'resume' ? page.nodes['#auth-resume-demo'].fire('click') : page.nodes['#auth-form'].fire('submit');
    await committed.promise;
    assert.deepEqual(labels, [label]);
    assert.equal(page.document.body.dataset.auth, 'member');
    assert.equal(page.nodes['#auth-dialog'].open, true);
    assert.equal(resumed, 0);
    revealed.resolve();
    await action;
    assert.equal(page.nodes['#auth-dialog'].open, false);
    assert.equal(resumed, 1);
  }
});

test('a successful gated login mounts its destination once while the session loader is still showing', async () => {
  const mounted = Promise.withResolvers(), reveal = Promise.withResolvers();
  const page = authPage({ runSessionChange: async (_label, operation) => {
    const result = await operation();
    mounted.resolve();
    await reveal.promise;
    return result;
  } });
  const route = { type: 'favorites' };
  page.api.router.navigate(route);
  assert.deepEqual(page.navigations, []);
  assert.equal(page.nodes['#auth-dialog'].open, true);
  const login = page.nodes['#auth-form'].fire('submit');
  await mounted.promise;
  assert.equal(page.nodes['#auth-dialog'].open, false);
  assert.deepEqual(page.navigations, [route]);
  reveal.resolve();
  await login;
  assert.deepEqual(page.navigations, [route]);
  assert.deepEqual(page.events, []);
});

test('failed and canceled gated login attempts cannot open the earlier private destination', async () => {
  const route = { type: 'favorites' };
  const failed = authPage({ loginError: 'Incorrect password' });
  failed.api.router.navigate(route);
  await failed.nodes['#auth-form'].fire('submit');
  assert.deepEqual(failed.navigations, []);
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
  assert.deepEqual(canceled.events, []);
});

test('explicit logout runs its account mutation inside the sign-out transition', async () => {
  const start = Promise.withResolvers();
  const page = authPage({ signedIn: true, runSessionChange: async (label, operation) => {
    assert.equal(label, 'Signing out…');
    await start.promise;
    return operation();
  } });
  const action = page.api.logout();
  assert.deepEqual(page.writes, []);
  assert.equal(page.document.body.dataset.auth, 'member');
  start.resolve();
  assert.equal((await action).ok, true);
  assert.deepEqual(page.writes, ['logout']);
  assert.equal(page.document.body.dataset.auth, 'guest');
});

test('failed and canceled logins do not emit a sign-in event', async () => {
  const page = authPage({ loginError: 'Incorrect password' });
  page.api.open();
  await page.nodes['#auth-form'].fire('submit');
  assert.equal(page.nodes['#auth-dialog'].open, true);
  assert.equal(page.nodes['#auth-feedback'].textContent, 'Incorrect password');
  await page.nodes['#auth-close'].fire('click');
  await page.nodes['#auth-dialog'].fire('close');
  assert.equal(page.nodes['#auth-dialog'].open, false);
  assert.deepEqual(page.events, []);
});

test('restored accounts and cross-tab session updates do not play local login feedback', async () => {
  const page = authPage({ signedIn: true });
  page.updateSession(true);
  page.updateSession(false);
  page.api.open();
  page.updateSession(true);
  await Promise.resolve();
  assert.equal(page.nodes['#auth-dialog'].open, false);
  assert.deepEqual(page.events, []);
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
  assert.deepEqual(page.events, [], 'the resumed action handles its own transition');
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
