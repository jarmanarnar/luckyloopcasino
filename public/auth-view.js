import { requestDialogClose } from './dialog-motion.js';

import { createAuthRouter, requiresAccount } from './auth-routing.js';
import { showSessionSplash } from './session-reload.js';

export function initAuthView({ account, router, popupNavigation, restartSession } = {}) {
  const dialog = document.querySelector('#auth-dialog');
  const form = document.querySelector('#auth-form');
  const email = document.querySelector('#auth-email');
  const password = document.querySelector('#auth-password');
  password.setAttribute('aria-label', 'Password');
  const accepted = document.querySelector('#auth-accepted');
  const submit = document.querySelector('#auth-submit');
  const feedback = document.querySelector('#auth-feedback');
  const registerFields = document.querySelector('#auth-register-fields');
  const forgot = document.querySelector('#auth-forgot');
  const recovery = document.querySelector('#auth-recovery');
  const recoveryBack = document.querySelector('#auth-recovery-back');
  const resumeButton = document.querySelector('#auth-resume-demo');
  const socialButtons = [...document.querySelectorAll('[data-auth-social]')];
  const toggle = document.querySelector('#auth-password-toggle');
  const tabs = ['login', 'register'].map(id => document.querySelector(`#auth-tab-${id}`));
  let mode = 'login', pending = null, opener = null, completed = false;
  let dialogVersion = 0, activeVersion = null;
  let signedIn = account.isSignedIn();
  let loggingOut = false;

  function message(text = '', error = false) {
    feedback.className = error ? 'auth-feedback' : 'auth-feedback visually-hidden';
    feedback.textContent = text;
    feedback.dataset.error = String(error);
  }
  function resetScroll() {
    dialog.scrollTop = 0;
    const content = dialog.querySelector('.auth-layout');
    if (content) content.scrollTop = 0;
  }
  function syncDemoAccess() {
    const saved = account.getSnapshot();
    const busy = activeVersion !== null;
    const available = saved.isTest === true && !saved.serverManaged && Boolean(saved.identity);
    for (const button of socialButtons) {
      button.disabled = busy || saved.serverManaged === true;
      button.hidden = saved.serverManaged === true;
      button.setAttribute('aria-disabled', String(button.disabled));
    }
    resumeButton.hidden = !available;
    resumeButton.disabled = busy;
  }
  function syncControls() {
    const busy = activeVersion !== null;
    submit.disabled = busy;
    forgot.disabled = busy;
    recoveryBack.disabled = busy;
    tabs.forEach(tab => { tab.disabled = busy; });
    syncDemoAccess();
  }
  async function authenticate(button, progress, operation, failureMessage) {
    if (activeVersion !== null || !dialog.open) return;
    const version = dialogVersion;
    const label = button.querySelector('[data-auth-label]') || button;
    const originalLabel = label.textContent;
    activeVersion = version;
    syncControls();
    label.textContent = progress;
    button.setAttribute('aria-busy', 'true');
    message(progress);
    try {
      const result = await operation();
      if (result.ok && account.isSignedIn()) {
        const intent = version === dialogVersion ? pending : null;
        showSessionSplash();
        closeAfterSignIn();
        try {
          if (intent?.action && !intent.resume) await intent.action();
        } finally {
          restartSession(intent?.route ? { route: intent.route } : intent?.resume ? { resume: intent.resume } : {});
        }
      } else if (dialog.open && version === dialogVersion) message(result.reason || failureMessage, true);
    } catch {
      if (dialog.open && version === dialogVersion) message(failureMessage, true);
    } finally {
      activeVersion = null;
      button.removeAttribute('aria-busy');
      label.textContent = button === submit ? (mode === 'register' ? 'Register' : 'Login') : originalLabel;
      syncControls();
      // A different tab may have signed in while this operation was pending.
      if (dialog.open && account.isSignedIn()) finishExternalSignIn();
    }
  }
  function resumeDemo(button) {
    if (activeVersion !== null) return;
    const newDemo = Boolean(button.dataset.authSocial) && !account.getSnapshot().identity;
    if (newDemo && (mode !== 'register' || !accepted.checked)) {
      select('register');
      message('Confirm your age and the terms to create your demo account.', true);
      accepted.focus();
      return;
    }
    return authenticate(button, newDemo ? 'Creating account…' : 'Signing in…',
      () => account.resumeDemo({ createIfMissing: newDemo, accepted: accepted.checked === true }),
      'Your demo account could not be opened. Please try again.');
  }
  function select(next, focus = false) {
    popupNavigation?.clearSteps(dialog);
    resetScroll();
    mode = next;
    form.hidden = false;
    recovery.hidden = true;
    registerFields.hidden = mode !== 'register';
    accepted.required = mode === 'register';
    forgot.hidden = mode === 'register';
    password.autocomplete = mode === 'register' ? 'new-password' : 'current-password';
    password.type = 'password';
    password.value = '';
    toggle.setAttribute('aria-pressed', 'false');
    toggle.setAttribute('aria-label', 'Show password');
    submit.textContent = mode === 'register' ? 'Register' : 'Login';
    document.querySelector('#auth-title').textContent = mode === 'register' ? 'Register' : 'Login';
    document.querySelector('#auth-panel').setAttribute('aria-labelledby', `auth-tab-${mode}`);
    tabs.forEach((tab, index) => {
      const active = ['login', 'register'][index] === mode;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    message();
    if (focus) tabs[mode === 'login' ? 0 : 1].focus({ preventScroll: true });
  }
  function open(next = 'login', action = null, resume = null) {
    if (account.isSignedIn()) { action?.(); return; }
    show(next, action ? { action, resume } : null);
  }
  function show(next, intent) {
    if (!dialog.open) {
      dialogVersion++;
      opener = document.activeElement;
      completed = false;
      pending = intent;
      for (const other of document.querySelectorAll('dialog[open]')) other.close();
      select(next);
      dialog.showModal();
      document.body.dataset.authDialog = 'open';
    } else {
      if (intent) pending = intent;
      if (activeVersion === null) select(next, true);
    }
  }
  const guardedRouter = createAuthRouter(router, account, route => {
    if (!document.body.dataset.appStarting) return show('login', { route });
    // A native modal makes the rest of the document inert, including the startup logo.
    const fallback = router.getRoute();
    document.addEventListener('loop:app-ready', () => {
      if (router.getRoute() !== fallback) return;
      if (account.isSignedIn()) router.navigate(route);
      else show('login', { route });
    }, { once: true });
  });
  function closeAfterSignIn() {
    pending = null;
    completed = true;
    if (dialog.open) dialog.close();
  }
  function finishExternalSignIn() {
    if (!dialog.open || !account.isSignedIn()) return;
    const intent = pending;
    closeAfterSignIn();
    if (intent?.route) router.navigate(intent.route);
    else intent?.action?.();
  }
  function abandon() {
    // Clear intent synchronously; background tabs may receive their close event later.
    dialogVersion++;
    pending = null;
    completed = false;
  }
  function dismiss() {
    abandon();
    requestDialogClose(dialog);
  }
  function sync() {
    const next = account.isSignedIn();
    document.body.dataset.auth = next ? 'member' : 'guest';
    document.querySelector('#guest-header-actions').hidden = next;
    document.querySelector('#coin-wallet').hidden = !next;
    document.querySelector('#coin-type-switch').hidden = !next;
    document.querySelector('#header-profile').hidden = !next;
    document.querySelector('#header-wallet-controls').hidden = !next;
    document.querySelector('#header-member-actions').hidden = !next;
    // Reuse the actual Rewards control, including its badge and popover listeners.
    const rewards = document.querySelector('#header-rewards');
    const rewardsHost = document.querySelector(next ? '#header-member-actions' : '#guest-header-actions');
    if (rewards && rewards.parentElement !== rewardsHost) {
      rewardsHost.insertBefore(rewards, next ? document.querySelector('#header-notifications') : rewardsHost.firstElementChild);
    }
    if (next && !signedIn && activeVersion === null) queueMicrotask(finishExternalSignIn);
    if (!next && signedIn) {
      pending = null;
      if (!loggingOut && requiresAccount(router.getRoute())) router.navigate({ type: 'home' }, { replace: true });
    }
    signedIn = next;
    syncDemoAccess();
  }
  account.subscribe(sync);
  router.subscribe(sync);
  sync();
  document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-auth-open], [data-auth-social]');
    if (!button) return;
    if (['Google', 'Facebook'].includes(button.dataset.authSocial)) {
      if (!button.disabled) return resumeDemo(button);
    } else open(button.dataset.authOpen);
  });
  document.querySelector('#auth-close').addEventListener('click', dismiss);
  // Give the floating close button room when the tabs reach its corner.
  const promo = dialog.querySelector('.auth-promo');
  if (promo && typeof IntersectionObserver === 'function') {
    const promoObserver = new IntersectionObserver(([entry]) => {
      dialog.toggleAttribute('data-promo-scrolled', dialog.open && !entry.isIntersecting);
    }, { root: dialog, rootMargin: '-48px 0px 0px' });
    promoObserver.observe(promo);
  }
  dialog.addEventListener('cancel', abandon);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    delete document.body.dataset.authDialog;
    pending = null;
    form.reset();
    password.type = 'password';
    message();
    if (!completed && opener?.isConnected && !document.querySelector('dialog[open]')) opener.focus({ preventScroll: true });
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => { if (activeVersion === null) select(['login', 'register'][index]); });
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || activeVersion !== null) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index;
      select(['login', 'register'][next]);
      tabs[next].focus();
    });
  });
  toggle.addEventListener('click', () => {
    const visible = password.type === 'password';
    password.type = visible ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(visible));
    toggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  });
  document.querySelector('#auth-terms-toggle').addEventListener('click', event => {
    const terms = document.querySelector('#auth-terms');
    terms.hidden = !terms.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!terms.hidden));
  });
  forgot.addEventListener('click', () => {
    form.hidden = true;
    recovery.hidden = false;
    resetScroll();
    popupNavigation?.pushStep(dialog, { id: 'recovery', onBack: () => select('login', true) });
    recoveryBack.focus({ preventScroll: true });
  });
  resumeButton.addEventListener('click', () => resumeDemo(resumeButton));
  recoveryBack.addEventListener('click', () => {
    if (!popupNavigation?.backStep(dialog, 'recovery')) select('login', true);
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (activeVersion !== null || !form.reportValidity()) return;
    const registering = mode === 'register';
    return authenticate(submit, registering ? 'Creating account…' : 'Signing in…',
      () => registering
        ? account.register({ email: email.value, password: password.value, accepted: accepted.checked })
        : account.login({ email: email.value, password: password.value }),
      'Your account could not be saved. Please try again.');
  });
  async function logout() {
    if (loggingOut) return { ok: false, reason: 'Sign-out is already in progress.' };
    loggingOut = true;
    try {
      const result = await account.logout();
      if (result.ok) {
        showSessionSplash();
        restartSession({ route: { type: 'home' } });
      }
      return result;
    } finally {
      loggingOut = false;
    }
  }
  return { router: guardedRouter, open, logout,
    require(action, resume) { if (account.isSignedIn()) return action(); open('login', action, resume); return false; },
  };
}
