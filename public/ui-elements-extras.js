import { getAppTemplate, createExample as example } from './ui-elements-source.js';
import { createUiIcon } from './ui-icons.js';
import { createDial, initSpinWheel } from './spin-wheel.js';
import { SPIN_PRIZES } from './spin-wheel-state.js';
import { createDemoAccount, applyAccountCommand } from './demo-account-state.js';
import { initLobbyPromotions } from './lobby-promotions.js';
import { initCoinChooser } from './coin-chooser.js';
import { openGalleryOverlay } from './ui-elements-overlays.js';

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
function openGalleryWheel(opener) {
  wheelController ??= initSpinWheel({
    rewardsHost: null,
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
      navigate() {},
    },
  });
}

function playerExample(root, template) {
  const preview = example(root, 'בחירת מטבע ופקדי הנגן');
  const player = document.importNode(template.querySelector('#game-view'), false);
  player.hidden = false;
  const stage = cloneComponent(template, '.game-stage');
  stage.querySelector('#game-loading').remove();
  stage.querySelector('#game-preplay').hidden = false;
  const guest = stage.querySelector('#game-preplay-guest');
  const member = stage.querySelector('#game-preplay-member');
  const viewLabel = element('label', 'library-player-access');
  viewLabel.lang = 'he';
  viewLabel.dir = 'rtl';
  viewLabel.append('מצב חשבון');
  const access = element('select');
  access.append(new Option('מחובר', 'member'), new Option('אורח', 'guest'));
  viewLabel.append(access);
  function showAccess() {
    player.dataset.access = access.value;
    guest.hidden = access.value !== 'guest';
    member.hidden = !guest.hidden;
  }
  showAccess();
  access.addEventListener('change', showAccess);
  for (const trigger of guest.querySelectorAll('[data-auth-open]')) {
    trigger.addEventListener('click', () => openGalleryOverlay(trigger.dataset.authOpen, trigger));
  }
  const toolbar = cloneComponent(template, '.game-display-controls');
  const theatre = toolbar.querySelector('#game-theater');
  const fullscreen = toolbar.querySelector('#game-fullscreen');
  const setState = (button, pressed) => button.setAttribute('aria-pressed', String(pressed));
  theatre.addEventListener('click', () => {
    const wide = player.dataset.theater !== 'true';
    player.dataset.theater = String(wide);
    setState(theatre, wide);
  });
  fullscreen.disabled = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === preview) await document.exitFullscreen();
      else await preview.requestFullscreen();
    } catch {
      member.querySelector('[role="status"]').textContent = 'Fullscreen is unavailable in this window.';
    }
  });
  preview.addEventListener('fullscreenchange', () => setState(fullscreen, document.fullscreenElement === preview));
  player.append(stage, toolbar);
  preview.append(viewLabel, player);
  const previewDocument = {
    defaultView: window,
    get activeElement() { return document.activeElement; },
    querySelector: selector => preview.querySelector(selector),
    addEventListener: (...args) => document.addEventListener(...args),
  };
  initCoinChooser({
    document: previewDocument,
    onPlay: currency => {
      member.querySelector('[role="status"]').textContent = currency === 'GC' ? 'Gold Coins selected.' : 'Super Coins selected.';
    },
  });
}

export function revealPlayerPart(part) {
  const group = part.closest('#game-preplay-member, #game-preplay-guest');
  if (!group?.hidden) return;
  const access = group.closest('.component-preview')?.querySelector('.library-player-access select');
  if (!access) return;
  access.value = group.id === 'game-preplay-guest' ? 'guest' : 'member';
  access.dispatchEvent(new Event('change'));
}

function footerExample(root, template) {
  const preview = example(root, 'פוטר, אמצעי תשלום ותמיכה', true);
  const footer = cloneComponent(template, '#site-footer');
  footer.querySelector('[data-footer-year]').textContent = new Date().getFullYear();
  for (const button of footer.querySelectorAll('button')) {
    button.removeAttribute('aria-controls');
    button.removeAttribute('aria-haspopup');
  }
  preview.append(footer);
}

export async function mountExtraComponents(root) {
  const template = await getAppTemplate();
  wheelExample(root);
  promotionExample(root);
  playerExample(root, template);
  footerExample(root, template);
}
