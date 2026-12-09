import { FEATURE_PAGES, isFeaturePage } from './feature-pages.js';
import { createMemberState } from './member-state.js';
import { createShelfIcon } from './shelf-icons.js';
import { GAMES } from './catalog.js';
import { formatRoute } from './routes.js';

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function loadFeatureRenderer(group) {
  return group === 'rewards'
    ? import('./rewards-pages.js').then(module => module.renderRewardsPage)
    : import('./account-pages.js').then(module => module.renderAccountPage);
}

export function initFeatureView({ router, wallet, account, auth, openRedeem, openNotifications, openProfile, openAchievement, loadRenderer = loadFeatureRenderer } = {}) {
  const root = document.querySelector('#feature-view');
  const content = document.querySelector('#feature-content');
  const header = document.querySelector('#feature-header');
  const title = document.querySelector('#feature-title');
  const notice = document.querySelector('#feature-status');
  if (!router || !root || !content || !title || !header) return;
  const readState = () => account.isSignedIn() ? account.getMemberState() : createMemberState();
  let state = readState();
  let signedIn = account.isSignedIn();
  let currentPage = null;
  let renderVersion = 0;
  const renderers = new Map();
  const groupFor = pageId => pageId === 'achievements' ? 'rewards' : 'account';
  const memberListeners = new Set();
  const games = new Map(GAMES.map(game => [game.id, game]));

  function applyPreferences() {
    document.body.dataset.hideBalance = String(state.settings.hideBalance);
    wallet?.setPreferences(state.settings);
    document.dispatchEvent(new CustomEvent('loop:preferences-change'));
  }
  const notify = text => { notice.textContent = text; };
  function renderContent() {
    const renderer = renderers.get(groupFor(currentPage));
    if (renderer) content.replaceChildren(renderer(currentPage, ctx)
      || node('p', 'feature-muted', 'This page is unavailable.'));
  }
  function prepareContent(page, version) {
    const group = groupFor(page.id);
    if (renderers.has(group)) {
      renderContent();
      return;
    }
    header.className = 'feature-header visually-hidden';
    content.replaceChildren();
    content.setAttribute('aria-busy', 'true');
    return loadRenderer(group).then(renderer => {
      renderers.set(group, renderer);
      if (version !== renderVersion) return;
      header.className = page.showHeader ? 'feature-header' : 'feature-header visually-hidden';
      renderContent();
    }).catch(() => {
      if (version !== renderVersion) return;
      header.className = 'feature-header';
      const retry = node('button', 'feature-button', 'Reload page');
      retry.type = 'button';
      retry.addEventListener('click', () => window.location.reload());
      notify('This page could not be loaded. Please try again.');
      content.replaceChildren(retry);
    }).finally(() => {
      if (version === renderVersion) content.removeAttribute('aria-busy');
    });
  }
  async function save(action) {
    try { return await action(); }
    catch {
      const reason = 'Your changes could not be saved. Please try again.';
      notify(reason);
      return { ok: false, amount: 0, reason };
    }
  }
  const ctx = {
    node, icon: createShelfIcon, router, games: GAMES, state: () => state, ui: { historyFilter: 'all' },
    notify, openAchievement,
    isSignedIn: () => account.isSignedIn(),
    openRegistration: () => auth?.open('register'),
    refresh(pageId, focusId) {
      if (currentPage !== pageId) return false;
      renderContent();
      if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
      return true;
    },
    claimTask: id => save(() => account.claimTask(id)),
    link(pageId, text, className = 'feature-button') {
      const a = node('a', className, text);
      const route = isFeaturePage(pageId) ? { type: 'feature', pageId }
        : pageId === 'favorites' ? { type: 'favorites' }
        : pageId === 'store' ? { type: 'store' } : pageId === 'providers' ? { type: 'providers' }
          : pageId === 'all' || pageId === 'home' ? { type: 'home' } : { type: 'category', categoryId: pageId };
      a.href = formatRoute(route);
      a.addEventListener('click', event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (pageId === 'profile') openProfile?.({ edit: true });
        else router.navigate(route);
      });
      return a;
    },
    async saveSettings(settings) {
      const playerId = state.playerId;
      notify('');
      try {
        const result = await account.saveSettings(settings);
        if (result.ok) return true;
      } catch { /* The account has restored the saved preference. */ }
      if (currentPage === 'settings' && state.playerId === playerId) notify('Could not save this preference. Please try again.');
      return false;
    },
    async deleteDemoAccount(playerId) {
      let result;
      try { result = await account.deleteAccount(playerId); }
      catch { return { ok: false, reason: 'Your demo account could not be deleted. Please try again.' }; }
      if (result.ok) {
        router.navigate({ type: 'home' }, { replace: true });
        auth?.open('register');
      }
      return result;
    },
    async toggleFavorite(id) {
      if (!games.has(id)) return;
      if (!account.isSignedIn()) return auth?.require(() => ctx.toggleFavorite(id));
      const exists = state.favorites.includes(id);
      const result = await save(() => account.toggleFavorite(id));
      if (result.ok) notify(exists ? 'Removed from favorites.' : 'Saved to favorites.');
    },
    openGame(id) {
      if (games.has(id)) router.navigate({ type: 'game-details', gameId: id, from: formatRoute(router.getRoute()) });
    },
  };

  function render(route, meta = {}) {
    const version = ++renderVersion;
    content.removeAttribute('aria-busy');
    // Old profile links open the shared dialog over the lobby, never a second account page.
    if (route.type === 'feature' && route.pageId === 'profile') {
      currentPage = null;
      root.hidden = true;
      router.navigate({ type: 'home' }, { replace: true, focus: false });
      openProfile?.();
      return;
    }
    const isFeature = route.type === 'feature' && isFeaturePage(route.pageId);
    root.hidden = !isFeature;
    currentPage = isFeature ? route.pageId : null;
    if (!isFeature) return;
    const page = FEATURE_PAGES[currentPage];
    header.className = page.showHeader ? 'feature-header' : 'feature-header visually-hidden';
    document.body.dataset.page = 'feature';
    document.querySelector('#catalog-categories').dataset.activeMenu = currentPage;
    title.replaceChildren(createShelfIcon(page.id), page.title);
    document.title = `${page.title} · COP COIN`;
    notice.textContent = '';
    if (currentPage === 'history' && meta.historyFilter === 'transaction') ctx.ui.historyFilter = 'transaction';
    if (account.isSignedIn()) void save(() => account.recordPageVisit(currentPage));
    const pending = prepareContent(page, version);
    if (meta.source === 'navigate' && meta.focus !== false) title.focus({ preventScroll: true });
    return pending;
  }
  account.subscribe(() => {
    const next = readState();
    const authChanged = signedIn !== account.isSignedIn();
    signedIn = account.isSignedIn();
    if (!authChanged && JSON.stringify(next) === JSON.stringify(state)) return;
    const preferencesChanged = JSON.stringify(next.settings) !== JSON.stringify(state.settings);
    const playerChanged = state.playerId !== next.playerId;
    state = next;
    if (authChanged) notice.textContent = '';
    if (preferencesChanged) applyPreferences();
    // An update in another tab must not erase an unfinished form.
    const editing = content.contains?.(document.activeElement) && document.activeElement?.matches('input, textarea, select');
    if (currentPage === 'settings' && !authChanged && !playerChanged) {
      for (const input of content.querySelectorAll('.settings-panel input')) {
        input.checked = state.settings[input.name] === true;
      }
    } else if (currentPage && (authChanged || !editing || playerChanged)) renderContent();
    for (const listener of memberListeners) listener();
  });
  router.subscribe(render);
  applyPreferences();
  const initialRender = render(router.getRoute());
  return {
    initialRender,
    openFeature(pageId) {
      if (pageId === 'profile') return openProfile?.();
      if (pageId === 'redeem' && openRedeem) return openRedeem();
      if (pageId === 'notifications' && openNotifications) return openNotifications();
      if (isFeaturePage(pageId)) router.navigate({ type: 'feature', pageId });
    },
    member: {
      getState: () => structuredClone(state),
      isSignedIn: () => account.isSignedIn(),
      toggleFavorite: id => ctx.toggleFavorite(id),
      subscribe(listener) {
        memberListeners.add(listener);
        return () => memberListeners.delete(listener);
      },
    },
  };
}
