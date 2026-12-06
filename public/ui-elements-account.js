import { renderAccountPage } from './account-pages.js';
import { initAchievementDialog } from './achievement-dialog.js';
import { createMemberState, claimTaskReward } from './member-state.js';
import { initProfileMenu } from './profile-menu.js';
import { renderProfileAvatar } from './profile-photo.js';
import { initRedeemView } from './redeem-view.js';
import { collectAchievements, getAchievements } from './rewards-pages.js';
import { renderAchievements } from './achievements-view.js';
import { initRewardsPopover } from './rewards-popover.js';
import { createShelfIcon } from './shelf-icons.js';
import { renderPackages } from './store-view.js';
import { createUiIcon } from './ui-icons.js';
import { openGalleryOverlay } from './ui-elements-overlays.js';
import { getAppTemplate, createExample } from './ui-elements-source.js';
import { initWalletMenu } from './wallet-menu.js';
import { createWalletState, formatBalance, selectCurrency } from './wallet-state.js';

let storeOpener;
export function openGalleryStore(opener = document.activeElement) {
  const store = document.getElementById('store-dialog');
  if (!store || document.querySelector('dialog[open]')) return false;
  storeOpener = opener;
  opener?.focus({ preventScroll: true });
  renderPackages(store.querySelector('.store-packages'), 'h3');
  store.showModal();
  return true;
}

function node(tag, css, text) {
  const element = document.createElement(tag);
  if (css) element.className = css;
  if (text !== undefined) element.textContent = text;
  return element;
}

function example(root, id, label, wide = false) {
  const preview = createExample(root, label, wide);
  preview.parentElement.id = `sample-account-${id}`;
  return preview;
}

// All preview controls share one in-memory player. No account client is initialized here.
function previewAccount() {
  const createdAt = '2026-01-10T12:00:00Z';
  let member = createMemberState({
    profile: { displayName: 'Loop Player', avatar: 'L' },
    attendance: { streak: 2, bestStreak: 2 },
    achievementStats: { playSCUnits: 2000 },
  });
  member.history.push({
    id: 'example-balance', at: createdAt, title: 'Gold Coins credited', detail: '+150,000 GC',
    type: 'reward', transactionId: 'PREVIEW-GC', currency: 'GC',
  });
  let wallet = createWalletState({ balances: { GC: 150000, SC: 500 } });
  const listeners = new Set();
  const update = () => listeners.forEach(listener => listener());
  return {
    isSignedIn: () => true,
    getMemberState: () => member,
    getSnapshot: () => ({ member, wallet, createdAt, playerId: 'component-preview', ledger: [] }),
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    selectCurrency(code) { wallet = selectCurrency(wallet, code); update(); return true; },
    saveProfile(patch) { Object.assign(member.profile, patch); update(); return { ok: true }; },
    saveSettings(patch) { Object.assign(member.settings, patch); update(); return true; },
    claimTask(id) {
      const { state, result } = claimTaskReward(member, id);
      if (result.ok) {
        member = state;
        for (const [code, amount] of Object.entries(result.rewards)) wallet.balances[code] += amount;
        update();
      }
      return result;
    },
  };
}

export async function mountAccountComponents(root) {
  const source = await getAppTemplate();
  const clone = selector => {
    const element = document.importNode(source.querySelector(selector), true);
    for (const svg of element.querySelectorAll('svg[data-ui-icon]')) {
      const icon = createUiIcon(svg.dataset.uiIcon);
      svg.replaceChildren(...icon.childNodes);
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'currentColor');
    }
    return element;
  };
  const account = previewAccount();
  const router = {
    getRoute: () => ({}),
    subscribe: () => {},
    navigate(route) {
      const id = route.pageId || (route.type === 'home' ? 'achievements' : route.type);
      const target = document.getElementById(`sample-account-${id}`);
      if (!target) return;
      if (target.closest('[hidden]')) location.hash = target.id;
      else target.scrollIntoView({ block: 'start' });
    },
  };
  const auth = { require: callback => callback() };
  const walletSample = example(root, 'wallet', 'ארנק ובחירת מטבע');
  const walletControls = clone('#header-wallet-controls');
  const walletButton = walletControls.querySelector('#coin-type-switch');
  walletControls.hidden = walletButton.hidden = false;
  walletControls.style.justifyContent = 'center';
  walletSample.append(walletControls);

  const shortcutsSample = example(root, 'shortcuts', 'קנייה ופדיון');
  const shortcuts = clone('#menu-shortcuts');
  shortcuts.style.setProperty('--menu-control-size', 'var(--touch-target)');
  shortcuts.querySelector('#menu-redeem').disabled = false;
  shortcutsSample.append(shortcuts);

  const profileSample = example(root, 'profile', 'פרופיל ותפריט החשבון');
  const memberButtons = node('div', 'header-member-actions');
  const profileButton = clone('#header-profile');
  profileButton.hidden = false;
  memberButtons.append(profileButton);
  profileSample.append(memberButtons);

  const packagesSample = example(root, 'store', 'חבילות מטבעות ותגי מבצע', true);
  const packages = node('ul', 'store-packages');
  packages.setAttribute('aria-label', 'Gold Coins packages');
  renderPackages(packages, 'h4');
  // The full catalog is available from Buy. Show the three offers and one standard price here.
  [...packages.children].slice(4).forEach(item => item.remove());
  packagesSample.append(packages);

  const achievementsSample = example(root, 'achievements', 'הישגים, מדליות והתקדמות', true);
  const historySample = example(root, 'history', 'היסטוריה ופירוט עסקה', true);
  const settingsSample = example(root, 'settings', 'העדפות ותיבות סימון');
  const confirmationSample = example(root, 'confirmation', 'אישור מחיקת חשבון');
  const helpSample = example(root, 'support', 'שאלות נפתחות וטופס תמיכה', true);
  const achievementsStatus = node('p', 'feature-status');
  const settingsStatus = node('p', 'feature-status');
  for (const status of [achievementsStatus, settingsStatus]) status.setAttribute('role', 'status');

  // Keep the overlays available when a launcher belongs to a different filtered section.
  const storeDialog = clone('#store-dialog');
  const profileMenu = clone('#profile-menu');
  document.body.append(storeDialog, clone('#redeem-dialog'), profileMenu, clone('#profile-summary'), clone('#rewards-popover'));
  const redeem = initRedeemView({ account, router, auth });
  const achievement = initAchievementDialog({ account, router, auth, openVerification: () => openGalleryOverlay('verification') });
  initRewardsPopover({ account, router, openAchievement: id => achievement.open(id) });
  initProfileMenu({
    account, router, auth: { ...auth, logout() {
      profileMenu.hidePopover();
      openGalleryOverlay('login', profileButton);
      return { ok: true };
    } },
    openNotifications: () => openGalleryOverlay('notifications'),
    openRedeem: () => redeem.open(),
  });
  const walletMenu = initWalletMenu({
    account, router, selectCurrency: code => account.selectCurrency(code),
    openHowToPlay: () => openGalleryOverlay('help', walletButton),
  });
  walletButton.addEventListener('click', () => walletMenu.toggle());
  const showBalance = () => {
    const { member, wallet } = account.getSnapshot();
    walletButton.querySelector('#wallet-balance-value').textContent = member.settings.hideBalance
      ? '••••' : formatBalance(wallet.currency, wallet.balances[wallet.currency]);
    renderProfileAvatar(profileButton.querySelector('.header-avatar'), member.profile);
  };
  account.subscribe(showBalance);
  showBalance();
  shortcuts.querySelector('#menu-redeem').addEventListener('click', () => redeem.open());
  shortcuts.querySelector('#menu-buy').addEventListener('click', event => openGalleryStore(event.currentTarget));
  function openPackage(event) {
    const price = event.target.closest('[data-package]');
    if (!price) return;
    const opener = storeDialog.open ? storeOpener : price;
    if (storeDialog.open) storeDialog.close();
    opener?.focus({ preventScroll: true });
    openGalleryOverlay('verification', opener);
  }
  packages.addEventListener('click', openPackage);
  storeDialog.addEventListener('click', openPackage);

  const entriesToShow = new Set(['welcome-member', 'limit-breaker-1', 'login-streak-2', 'welcome-streak-3']);
  const ctx = {
    node, icon: createShelfIcon, state: account.getMemberState, isSignedIn: account.isSignedIn, games: [],
    ui: {}, claimTask: account.claimTask, saveSettings: account.saveSettings,
    openAchievement: id => achievement.open(id),
    notify(text) { achievementsStatus.textContent = text; },
    link(id, label) {
      const link = node('a', 'feature-button', label);
      link.href = `#sample-account-${id}`;
      return link;
    },
    refresh(_page, focusId) {
      const entries = getAchievements(account.getMemberState()).filter(entry => entriesToShow.has(entry.id));
      achievementsSample.replaceChildren(renderAchievements(ctx, entries, ids => collectAchievements(ctx, ids)), achievementsStatus);
      if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
      return true;
    },
  };
  ctx.refresh();
  const renderHistory = () => historySample.replaceChildren(renderAccountPage('history', ctx));
  renderHistory();
  account.subscribe(() => { ctx.refresh(); renderHistory(); });
  const confirmationStatus = node('p', 'feature-status');
  confirmationStatus.setAttribute('role', 'status');
  const settings = renderAccountPage('settings', {
    ...ctx, notify(text) { settingsStatus.textContent = text; },
    deleteDemoAccount() {
      confirmationSample.querySelector('.settings-account__confirmation').hidden = true;
      const remove = confirmationSample.querySelector('#delete-demo-account');
      remove.hidden = false;
      remove.focus();
      confirmationStatus.textContent = 'Account deletion confirmed in preview.';
      return { ok: true };
    },
  });
  settingsSample.append(settings.querySelector('.settings-panel'), settingsStatus);
  confirmationSample.append(settings.querySelector('.settings-account'), confirmationStatus);
  helpSample.append(renderAccountPage('support', ctx));
}
