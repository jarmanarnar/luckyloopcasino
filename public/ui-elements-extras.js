import { getAppTemplate, createExample as example } from './ui-elements-source.js';
import { createUiIcon } from './ui-icons.js';
import { createDial, initSpinWheel } from './spin-wheel.js';
import { SPIN_PRIZES } from './spin-wheel-state.js';
import { createDemoAccount, applyAccountCommand } from './demo-account-state.js';
import { initLobbyPromotions } from './lobby-promotions.js';
import { initCoinChooser } from './coin-chooser.js';
import { openGalleryOverlay } from './ui-elements-overlays.js';
import { openGalleryStore } from './ui-elements-account.js';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}


function cloneComponent(template, selector) {
  const clone = document.importNode(template.querySelector(selector), true);
  for (const svg of clone.querySelectorAll('svg[data-ui-icon]')) {
    const icon = createUiIcon(svg.dataset.uiIcon, svg.getAttribute('class') || '');
    svg.replaceWith(icon);
  }
  return clone;
}

let wheelController;
export function openGalleryWheel(opener = document.activeElement) {
  wheelController ??= initSpinWheel({
    account: wheelPreviewAccount(),
    auth: { require: callback => callback() },
    router: { subscribe() {} },
    openHowToPlay: ({ returnFocusTo }) => openGalleryOverlay('help', returnFocusTo),
  });
  wheelController.openSpinWheel({ returnFocusTo: opener });
}

function wheelExample(root) {
  const preview = example(root, 'גלגל המזל ופרסי הסיבוב');
  const launcher = element('button', 'spin-launcher');
  launcher.type = 'button';
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.style.cssText = 'max-width:20rem;margin:0';
  const copy = element('span', 'spin-launcher__copy');
  copy.append(element('strong', '', 'Spin & Win'));
  const art = element('span', 'spin-launcher__art');
  art.setAttribute('aria-hidden', 'true');
  art.append(createDial(true).dial);
  launcher.append(copy, art);
  preview.append(launcher);
  launcher.addEventListener('click', () => openGalleryWheel(launcher));
}

// Exercise every prize with the actual wheel and wallet views, using only in-memory state.
function wheelPreviewAccount() {
  const registered = new Date();
  registered.setDate(registered.getDate() - SPIN_PRIZES.length + 1);
  const initial = createDemoAccount({}, { now: registered, playerId: 'gallery-wheel' });
  let snapshot = applyAccountCommand(initial, { type: 'resume-demo', createIfMissing: true, accepted: true }, registered).account;
  let index = 0;
  const listeners = new Set();
  return {
    getSnapshot: () => snapshot,
    getMemberState: () => snapshot.member,
    isSignedIn: () => true,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    spinWheel() {
      const outcome = applyAccountCommand(snapshot, { type: 'spin-wheel', index });
      snapshot = outcome.account;
      if (outcome.result.ok) index = (index + 1) % SPIN_PRIZES.length;
      for (const listener of listeners) listener();
      return outcome.result;
    },
  };
}

function promotionExample(root) {
  const preview = example(root, 'בונוס הצטרפות ורצף יומי');
  const previewDocument = {
    createElement: tag => document.createElement(tag),
    body: preview,
    querySelector: selector => preview.querySelector(selector),
  };
  initLobbyPromotions({
    document: previewDocument,
    account: {
      isSignedIn: () => true,
      getMemberState: () => ({ attendance: { streak: 1, bestStreak: 1 } }),
      subscribe() {},
    },
    router: {
      getRoute: () => ({ type: 'home' }),
      subscribe() {},
      navigate: () => { location.hash = 'account-title'; },
    },
  });
}

function playerExample(root, template) {
  const preview = example(root, 'בחירת מטבע ופקדי הנגן');
  const chooser = cloneComponent(template, '.game-preplay__card');
  chooser.style.cssText = 'width:min(100%,24rem);margin-inline:auto';
  const toolbar = cloneComponent(template, '.game-display-controls');
  const theatre = toolbar.querySelector('#game-theater');
  const fullscreen = toolbar.querySelector('#game-fullscreen');
  const setState = (button, pressed) => button.setAttribute('aria-pressed', String(pressed));
  theatre.addEventListener('click', () => {
    const article = preview.closest('.component-example');
    setState(theatre, article.classList.toggle('component-example--wide'));
  });
  fullscreen.disabled = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === preview) await document.exitFullscreen();
      else await preview.requestFullscreen();
    } catch {
      chooser.querySelector('[role="status"]').textContent = 'Fullscreen is unavailable in this window.';
    }
  });
  preview.addEventListener('fullscreenchange', () => setState(fullscreen, document.fullscreenElement === preview));
  const player = element('div');
  player.style.width = '100%';
  player.append(chooser, toolbar);
  preview.append(player);
  const previewDocument = {
    defaultView: window,
    get activeElement() { return document.activeElement; },
    querySelector: selector => preview.querySelector(selector),
    addEventListener: (...args) => document.addEventListener(...args),
  };
  initCoinChooser({
    document: previewDocument,
    onPlay: currency => {
      chooser.querySelector('[role="status"]').textContent = currency === 'GC' ? 'Gold Coins selected.' : 'Super Coins selected.';
    },
  });
}

function footerExample(root, template) {
  const preview = example(root, 'פוטר, אמצעי תשלום ותמיכה', true);
  const footer = cloneComponent(template, '#site-footer');
  footer.querySelector('[data-footer-year]').textContent = new Date().getFullYear();
  for (const link of footer.querySelectorAll('a[href^="#/"]')) link.href = './' + link.getAttribute('href');
  const help = footer.querySelector('[data-footer-help]');
  help.addEventListener('click', () => openGalleryOverlay('help', help));
  const store = footer.querySelector('[data-footer-store]');
  store.addEventListener('click', () => openGalleryStore(store));
  footer.querySelector('[data-footer-top]').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector('a[href]')?.focus({ preventScroll: true });
  });
  preview.append(footer);
}

export async function mountExtraComponents(root) {
  const template = await getAppTemplate();
  wheelExample(root);
  promotionExample(root);
  playerExample(root, template);
  footerExample(root, template);
}
