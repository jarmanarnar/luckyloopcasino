import { initDialogMotion, requestDialogClose } from './dialog-motion.js';
import { openGalleryStore, openGalleryRedeem } from './ui-elements-account.js';
import { bindPasswordToggle } from './field-actions.js';
import { initHowToPlay } from './how-to-play.js';
import { initNotificationsDrawer } from './notifications-drawer.js';
import { createUiIcon } from './ui-icons.js';
import { getAppTemplate, createExample as example } from './ui-elements-source.js';

const openers = new Map();

export function openGalleryOverlay(name, opener = document.activeElement) {
  const open = openers.get(name);
  if (!open) return false;
  open(opener);
  return true;
}


function button(label, onClick) {
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'feature-button';
  control.textContent = label;
  control.addEventListener('click', () => onClick(control));
  return control;
}

function importNode(source, selector) {
  const element = document.importNode(source.querySelector(selector), true);
  for (const svg of element.querySelectorAll('svg[data-ui-icon]')) {
    svg.replaceChildren(...createUiIcon(svg.dataset.uiIcon).childNodes);
  }
  return element;
}

function authPreview(dialog) {
  const form = dialog.querySelector('form');
  const tabs = [...dialog.querySelectorAll('[role="tab"]')];
  const panel = dialog.querySelector('[role="tabpanel"]');
  const title = dialog.querySelector('#auth-title');
  const extra = dialog.querySelector('#auth-register-fields');
  const checkbox = extra.querySelector('input');
  const password = dialog.querySelector('#auth-password');
  const submit = dialog.querySelector('#auth-submit');
  const forgot = dialog.querySelector('#auth-forgot');
  const recovery = dialog.querySelector('#auth-recovery');
  const terms = dialog.querySelector('#auth-terms');
  const termsToggle = dialog.querySelector('#auth-terms-toggle');
  const setPasswordVisible = bindPasswordToggle(password, dialog.querySelector('#auth-password-toggle'));
  const feedback = dialog.querySelector('#auth-feedback');
  let opener;

  // Use the production form markup with local-only submit behavior.
  form.method = 'dialog';
  function select(index) {
    const register = index === 1;
    tabs.forEach((tab, i) => {
      tab.tabIndex = i === index ? 0 : -1;
      tab.setAttribute('aria-selected', String(index === i));
    });
    panel.setAttribute('aria-labelledby', tabs[index].id);
    title.textContent = submit.textContent = tabs[index].textContent;
    form.hidden = false;
    extra.hidden = !register;
    checkbox.required = register;
    forgot.hidden = register;
    recovery.hidden = true;
    password.value = '';
    setPasswordVisible(false);
    password.autocomplete = register ? 'new-password' : 'current-password';
    feedback.textContent = '';
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index;
      select(next);
      tabs[next].focus();
    });
  });
  function finish() {
    feedback.classList.remove('visually-hidden');
    feedback.textContent = 'Preview complete.';
  }
  form.addEventListener('submit', event => { event.preventDefault(); finish(); });
  for (const social of dialog.querySelectorAll('[data-auth-social]')) social.addEventListener('click', finish);
  termsToggle.addEventListener('click', () => {
    terms.hidden = !terms.hidden;
    termsToggle.setAttribute('aria-expanded', String(!terms.hidden));
  });
  forgot.addEventListener('click', () => {
    form.hidden = true;
    recovery.hidden = false;
    dialog.querySelector('#auth-recovery-back').focus();
  });
  dialog.querySelector('#auth-recovery-back').addEventListener('click', () => {
    select(0);
    tabs[0].focus();
  });
  dialog.querySelector('#auth-close').addEventListener('click', () => requestDialogClose(dialog));
  dialog.addEventListener('close', () => {
    form.reset();
    terms.hidden = true;
    termsToggle.setAttribute('aria-expanded', 'false');
    opener?.focus({ preventScroll: true });
  });
  const observer = new IntersectionObserver(([entry]) => {
    dialog.toggleAttribute('data-promo-scrolled', dialog.open && !entry.isIntersecting);
  }, { root: dialog, rootMargin: '-48px 0px 0px' });
  observer.observe(dialog.querySelector('.auth-promo'));
  return (index, trigger) => {
    opener = trigger;
    select(index);
    dialog.scrollTop = panel.scrollTop = 0;
    if (!dialog.open) dialog.showModal();
  };
}

function mountDialogs(root, source) {
  // One instance per dialog keeps mobile ID selectors, labels and header controls intact.
  const [auth, help, phone, notices] = ['#auth-dialog', '#how-to-play-dialog',
    '#phone-verification-dialog', '#notifications-drawer'].map(selector => importNode(source, selector));
  document.body.append(auth, help, phone, notices);
  const launchers = example(root, 'חלונות ודיאלוגים');
  const modes = [
    ['Login', 'login', auth], ['Register', 'register', auth],
    ['How to Play', 'help', help], ['Phone Verification', 'verification', phone],
  ];
  for (const [label, name, dialog] of modes) {
    const trigger = button(label, opener => openGalleryOverlay(name, opener));
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
    launchers.append(trigger);
  }
  for (const [label, id, open] of [['Coin Store', 'store-dialog', openGalleryStore], ['Redeem', 'redeem-dialog', openGalleryRedeem]]) {
    const trigger = button(label, open);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', id);
    launchers.append(trigger);
  }
  const notificationsButton = importNode(source, '#header-notifications');
  launchers.append(notificationsButton);
  const openAuth = authPreview(auth);
  openers.set('login', opener => openAuth(0, opener));
  openers.set('register', opener => openAuth(1, opener));
  const helpController = initHowToPlay();
  openers.set('help', opener => helpController.openHowToPlay({ returnFocusTo: opener }));
  openers.set('verification', () => { if (!phone.open) phone.showModal(); });

  // The production drawer can also run entirely against this in-memory read list.
  const read = new Set();
  const account = {
    isSignedIn: () => true, getMemberState: () => ({ history: [] }), subscribe() {},
    getNotificationReadIds: () => [...read],
    markNotificationsRead(ids) { ids.forEach(id => read.add(id)); return { ok: true }; },
  };
  const context = { account, auth: { require: action => action() }, router: {
    subscribe() {}, navigate() {},
  } };
  const drawer = initNotificationsDrawer(context);
  openers.set('notifications', () => drawer.open());
  initDialogMotion();
}

function mountFeedback(root, source) {
  const logoPreview = example(root, 'טעינת האפליקציה');
  const logo = importNode(source, '#app-loader-brand');
  logoPreview.append(logo);

  const loading = example(root, 'טעינת משחק ומעבר בין עמודים');
  const spinner = importNode(source, '.game-loading__content');
  const status = spinner.querySelector('[role="status"]');
  // Retry and reveal controls belong to the game's error/timeout states.
  spinner.querySelectorAll('button').forEach(control => control.remove());
  const bar = importNode(source, '#page-loading');
  bar.style.position = 'relative';
  bar.style.inset = 'auto';
  bar.style.width = '100%';
  let timer;
  const replay = button('Replay loading', () => {
    clearTimeout(timer);
    spinner.hidden = false;
    bar.hidden = false;
    bar.removeAttribute('data-complete');
    for (const animation of bar.getAnimations({ subtree: true })) animation.currentTime = 0;
    status.textContent = 'Loading game.';
    timer = setTimeout(() => {
      bar.dataset.complete = '';
      spinner.hidden = true;
      timer = setTimeout(() => { bar.hidden = true; }, 200);
    }, 1600);
  });
  loading.append(spinner, bar, replay);

  const states = example(root, 'מצב ריק ומשוב לפעולה');
  const empty = importNode(source, '#catalog-empty');
  empty.removeAttribute('id');
  empty.hidden = false;
  const notice = importNode(source, '#feature-status');
  notice.removeAttribute('id');
  const show = button('Show feedback', () => { notice.textContent = 'Preferences saved.'; });
  states.append(empty, show, notice);
}

export async function mountOverlayComponents(root) {
  const source = await getAppTemplate();
  mountDialogs(root, source);
  mountFeedback(root, source);
}
