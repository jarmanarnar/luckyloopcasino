import { initCoinChooser } from './coin-chooser.js';
import { initPlayerDisplay } from './player-display.js';
import { GAMES } from './catalog.js';
import { getLaunchDevice, getLaunchUrl, getFrameLayout, needsLandscapeViewport } from './game-presentation.js';
import { watchGameReady } from './game-ready.js';
import { formatRoute, parseRoute } from './routes.js';

const games = new Map(GAMES.map(game => [game.id, game]));
const COMPACT_PREPLAY_WIDTH = 576;

let initialized = false;
let gameController = null;

export function initGameView({ router, account, verifyPhone } = {}) {
  if (initialized) return gameController;

  const lobby = document.querySelector('#lobby-view');
  const view = document.querySelector('#game-view');
  const host = document.querySelector('#game-frame-host');
  const status = document.querySelector('#game-load-status');
  const loading = document.querySelector('#game-loading');
  const reveal = document.querySelector('#game-loading-reveal');
  const retry = document.querySelector('#game-loading-retry');
  const backToDetails = document.querySelector('#game-loading-back');
  const shelves = document.querySelector('#catalog-shelves');
  if (![lobby, view, host, status, loading, reveal, shelves].every(Boolean)) return;
  initialized = true;

  const preplay = document.querySelector('#game-preplay');
  const authDialog = document.querySelector('#auth-dialog');
  const connectionHint = document.querySelector('#game-provider-connection');
  let chooser;
  function setInPlay(value) {
    const next = String(value);
    if (document.body.dataset.playerActive === next) return;
    document.body.dataset.playerActive = next;
    if (document.dispatchEvent) document.dispatchEvent(new CustomEvent('player:active-change'));
  }
  let blockedTimer = 0;
  let currentGame = null;
  let hasRendered = false;
  let currentFrame = null;
  let lastLauncher = null;
  let lobbyScroll = { x: 0, y: 0 };
  let restoreFrame = 0;
  let stopReadiness = () => {};
  let slowTimer = 0;
  let timeoutTimer = 0;
  let revealFrame = 0;
  let revealPaintFrame = 0;

  function stopLoadingWatch() {
    stopReadiness();
    stopReadiness = () => {};
    window.clearTimeout(slowTimer);
    window.clearTimeout(timeoutTimer);
    window.cancelAnimationFrame(revealFrame);
    window.cancelAnimationFrame(revealPaintFrame);
    revealFrame = 0;
    revealPaintFrame = 0;
  }

  function discardSession() {
    stopLoadingWatch();
    connectionHint?.removeAttribute('href');
    currentFrame = null;
    host.replaceChildren();
    host.removeAttribute('aria-busy');
    loading.hidden = true;
    status.textContent = '';
    delete view.dataset.loadState;
    delete view.dataset.readySource;
    delete view.dataset.sessionKind;
    setInPlay(false);
  }

  function showLoadStatus(state, message) {
    view.dataset.loadState = state;
    loading.hidden = false;
    status.textContent = message;
    reveal.hidden = state !== 'slow' && state !== 'timeout';
    if (retry) retry.hidden = state === 'loading';
    if (backToDetails) backToDetails.hidden = false;
  }

  function revealGame(frame, reason) {
    if (frame !== currentFrame || !frame.inert || account?.isSignedIn?.() === false ||
        account?.getSnapshot().wallet.currency === 'SC') return;
    stopLoadingWatch();
    view.dataset.loadState = reason === 'manual' ? 'revealed'
      : ['nlc-loader', 'hacksaw-loader', 'bgaming-loader', 'gamzix-loader', 'avatarux-loader', 'relax-loader', '3-oaks-loader'].includes(reason) ? 'provider' : 'ready';
    view.dataset.readySource = reason;
    host.removeAttribute('aria-busy');
    frame.inert = false;
    frame.removeAttribute('aria-hidden');
    frame.removeAttribute('tabindex');
    if (loading.contains(document.activeElement)) view.focus({ preventScroll: true });
    loading.hidden = true;
    status.textContent = '';
    setInPlay(true);
    // The URL can stay on game-details. Only a revealed playable frame records a visit.
    const game = games.get(currentGame);
    if (game && account?.isSignedIn?.()) {
      void account.recordGameVisit?.(game).catch(() => {
        console.warn('Could not save the game in Recent Games.');
      });
    }
  }

  function gameReady(frame, reason) {
    if (frame !== currentFrame || !frame.inert || revealFrame) return;
    // Two paint frames let the provider draw before revealing it. Elapsed
    // time alone never marks a game ready.
    revealFrame = window.requestAnimationFrame(() => {
      revealPaintFrame = window.requestAnimationFrame(() => revealGame(frame, reason));
    });
  }

  function fitFrame() {
    if (!currentFrame || currentGame === null) return;
    const bounds = host.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;
    const layout = getFrameLayout(games.get(currentGame),
      currentFrame.dataset.presentationDevice, bounds.width, bounds.height,
      currentFrame.dataset.landscapeViewport === 'true');
    if (layout) {
      currentFrame.style.width = `${layout.width}px`;
      currentFrame.style.height = `${layout.height}px`;
      currentFrame.style.top = `${layout.top}px`;
      currentFrame.style.transformOrigin = '0 0';
      currentFrame.style.transform = `scale(${layout.scale})`;
      view.dataset.presentation = layout.presentation;
    } else {
      for (const property of ['width', 'height', 'top', 'transform-origin', 'transform']) {
        currentFrame.style.removeProperty(property);
      }
      view.dataset.presentation = 'native';
    }
  }

  function useCompactPreview() {
    if (view.dataset.mobile === 'true') return true;
    const detailsLane = router?.getRoute().type === 'game-details' && document.querySelector('#game-details-view');
    return (detailsLane || view).getBoundingClientRect().width < COMPACT_PREPLAY_WIDTH;
  }

  const frameResizeObserver = new ResizeObserver(() => {
    if (currentGame && preplay && !preplay.hidden && !view.hidden) {
      view.dataset.compactPreplay = String(useCompactPreview());
    }
    fitFrame();
  });
  frameResizeObserver.observe(view);
  frameResizeObserver.observe(host);

  const display = initPlayerDisplay({ view, onResize: fitFrame });

  function showPreplay() {
    discardSession();
    display.reset();
    const currency = account?.getSnapshot().wallet.currency || 'GC';
    const member = account?.isSignedIn?.() !== false;
    view.dataset.access = member ? 'member' : 'guest';
    const guestPrompt = document.querySelector('#game-preplay-guest');
    const memberPrompt = document.querySelector('#game-preplay-member');
    if (guestPrompt) guestPrompt.hidden = member;
    if (memberPrompt) memberPrompt.hidden = !member;
    view.dataset.mode = currency;
    view.dataset.compactPreplay = String(useCompactPreview());
    display.setGame();
    chooser?.reset(currency);
    if (preplay) preplay.hidden = false;
    if (member && currency === 'GC' && connectionHint) {
      // Warm only the connection. Requesting the launch URL would run the game.
      try {
        const { origin, protocol } = new URL(getLaunchUrl(games.get(currentGame), 'desktop'), document.baseURI);
        if (protocol === 'https:' && origin !== window.location.origin) connectionHint.href = origin;
      } catch { /* The launch flow handles invalid game URLs when Play is pressed. */ }
    }
  }

  function prepareFrame(key) {
    const game = games.get(key);
    const touchCapable = window.matchMedia('(any-pointer: coarse)').matches
      || navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
    const device = getLaunchDevice(window.innerWidth, touchCapable);
    let launchUrl;
    try { launchUrl = getLaunchUrl(game, device); }
    catch { return; }
    const frame = document.createElement('iframe');
    const landscapeViewport = needsLandscapeViewport(game, navigator);
    frame.dataset.device = device;
    frame.dataset.presentationDevice = touchCapable ? 'mobile' : 'desktop';
    frame.dataset.landscapeViewport = String(landscapeViewport);
    view.dataset.device = device;
    frame.title = `${game.title} demo`;
    // Keep the compatibility viewport inside our player. Native fullscreen of
    // the provider iframe would expand it to the iPad's portrait screen again.
    frame.allow = landscapeViewport ? "autoplay; fullscreen 'none'" : 'autoplay; fullscreen';
    frame.allowFullscreen = !landscapeViewport;
    frame.inert = true;
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
    if (game.providerId === 'nolimit-city' &&
        new URL(launchUrl).origin === 'https://demo.nolimitcdn.com') {
      // This direct launcher has its own full-screen loading/intro scene and
      // none of Playin's spinner/skeleton. NLC's 'ready' can wait until the
      // user presses Continue, so never keep its intro behind our mask.
      frame.addEventListener('load', () => gameReady(frame, 'nlc-loader'));
    }
    if ((game.providerId === 'bgaming' &&
         ['https://demo.bgaming-network.com', 'https://bgaming-network.com'].includes(new URL(launchUrl).origin)) ||
        (game.providerId === 'gamzix' && new URL(launchUrl).origin === 'https://link.gamzix.com') ||
        (game.providerId === 'avatarux' && ['https://cdn-demo-eu.avatarux.app', 'https://demo-eu.avatarux.app'].includes(new URL(launchUrl).origin)) ||
        (game.providerId === 'relax' && new URL(launchUrl).origin === 'https://d2drhksbtcqozo.cloudfront.net') ||
        (game.providerId === '3-oaks' && new URL(launchUrl).origin === 'https://betman-demo.head.3oaks.com')) {
      // The reviewed public demo launcher owns its loading screen and detects the
      // real device itself. Its game-loaded event stays inside its document.
      // Hand off to that loader, without claiming the game assets are ready.
      frame.addEventListener('load', () => {
        if (view.dataset.loadState !== 'error') gameReady(frame, `${game.providerId}-loader`);
      });
    }
    const failed = () => {
      if (frame !== currentFrame || !frame.inert) return;
      discardSession();
      showLoadStatus('error', 'The game could not be loaded.');
    };
    frame.addEventListener('error', failed);
    view.dataset.sessionKind = 'public-demo';
    host.setAttribute('aria-busy', 'true');
    // Device selection is fixed for this session. Orientation changes resize the
    // existing frame; they must not silently restart a round or game session.
    currentFrame = frame;
    frame.src = launchUrl;
    host.replaceChildren(frame);
    stopReadiness = watchGameReady(frame, game, reason => gameReady(frame, reason), failed);
    fitFrame();
  }

  function startGame(key) {
    if (currentFrame || !key || key !== currentGame || account?.isSignedIn?.() === false ||
        account?.getSnapshot().wallet.currency === 'SC') return;
    view.dataset.mode = 'GC';
    view.dataset.compactPreplay = 'false';
    if (preplay) preplay.hidden = true;
    display.setPlaying?.(true);
    view.focus({ preventScroll: true });
    // A provider can start its intro and audio as soon as its iframe mounts.
    // Mount only after the player confirms Play, or explicitly retries that launch.
    prepareFrame(key);
    const frame = currentFrame;
    if (!frame) {
      showLoadStatus('error', 'This game could not be opened.');
      return;
    }
    showLoadStatus('loading', 'Loading game.');
    slowTimer = window.setTimeout(() => {
      if (frame !== currentFrame || loading.hidden) return;
      showLoadStatus('slow', 'Still loading.');
    }, 10_000);
    timeoutTimer = window.setTimeout(() => {
      if (frame !== currentFrame || loading.hidden) return;
      showLoadStatus('timeout', 'The provider is taking longer than usual. You can keep waiting or try again.');
    }, 30_000);
  }

  function showFromHash({ restoreLobby = true } = {}) {
    const route = router?.getRoute();
    const requested = router ? ['game', 'game-details'].includes(route.type) ? route.gameId : null
      : new URLSearchParams(window.location.hash.slice(1)).get('game');
    const key = games.has(requested) ? requested : null;
    const member = account?.isSignedIn?.() !== false;
    if (router && route.type === 'game' && key && !member) {
      router.navigate({ ...route, type: 'game-details' }, { replace: true });
      return;
    }
    if (router && route.type === 'game' && key === null) {
      router.navigate({ type: 'home' }, { replace: true });
      return;
    }
    window.clearTimeout(blockedTimer);
    if (key !== null && member && account?.getSnapshot().wallet.currency === 'SC' && route?.type !== 'game-details') {
      discardSession();
      display.reset();
      if (preplay) preplay.hidden = true;
      currentGame = null;
      view.hidden = true;
      if (!router) lobby.hidden = false;
      document.body.dataset.view = 'lobby';
      hasRendered = false;
      // Defer until the current route notification finishes, then show the gate.
      blockedTimer = window.setTimeout(() => {
        if (router) router.navigate({ type: 'game-details', gameId: key, ...(route.from ? { from: route.from } : {}) }, { replace: true });
        else window.location.hash = '';
        verifyPhone?.();
      }, 0);
      return;
    }
    if (hasRendered && key === currentGame && (!key || view.dataset.access === (member ? 'member' : 'guest'))) return;
    hasRendered = true;
    // With a router, the catalog controls its own visibility on every destination.
    if (!router) lobby.hidden = key !== null;

    window.cancelAnimationFrame(restoreFrame);
    const wasGame = currentGame !== null;
    if (key !== null) {
      if (!wasGame) {
        lobbyScroll = { x: window.scrollX, y: window.scrollY };
        if (!lastLauncher && lobby.contains(document.activeElement)) {
          lastLauncher = document.activeElement;
        }
      }
      currentGame = key;
      document.body.dataset.view = route?.type === 'game-details' ? 'lobby' : 'game';
      view.hidden = false;
      showPreplay();
      window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
      view.focus({ preventScroll: true });
      return;
    }

    discardSession();
    display.reset();
    if (preplay) preplay.hidden = true;
    currentGame = null;
    delete view.dataset.access;
    delete view.dataset.compactPreplay;
    document.body.dataset.view = 'lobby';
    view.hidden = true;
    if (wasGame && restoreLobby && !router) {
      restoreFrame = window.requestAnimationFrame(() => {
        if (currentGame !== null) return;
        window.scrollTo({ left: lobbyScroll.x, top: lobbyScroll.y, behavior: 'instant' });
        if (lastLauncher?.isConnected) lastLauncher.focus({ preventScroll: true });
      });
    }
  }

  function returnToLobby(action = null) {
    if (router) {
      const route = router.getRoute();
      if (action) {
        router.navigate({ type: 'home' });
        action();
      } else {
        const origin = parseRoute(route.from);
        router.back(route.type === 'game' || origin.type === 'search' ? origin : { type: 'home' });
      }
      return;
    }
    // Shell destinations need the lobby visible before they render and focus
    // results. Their focus must not be overwritten by ordinary Back restoration.
    if (action) window.cancelAnimationFrame(restoreFrame);
    if (currentGame !== null || window.location.hash) {
      window.location.hash = '';
      showFromHash({ restoreLobby: !action });
    }
    if (action) action();
  }

  shelves.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('.game-launch[data-game]');
    if (!button || !shelves.contains(button)) return;
    const key = button.dataset.game;
    if (!games.has(key)) return;
    lastLauncher = button;
    if (router) {
      const route = router.getRoute();
      const from = route.type === 'game' ? route.from : formatRoute(route);
      router.navigate({ type: 'game-details', gameId: key, from });
    } else window.location.hash = `game=${key}`;
  });

  chooser = initCoinChooser({ document,
    onSelect: async currency => {
      const result = await account?.selectCurrency(currency);
      if (result?.ok === false) throw new Error('Currency change failed');
    },
    onPlay: async currency => {
      if (!currentGame || account?.isSignedIn?.() === false || (preplay && preplay.hidden)) return;
      const key = currentGame;
      if (account && account.getSnapshot().wallet.currency !== currency) {
        const result = await account.selectCurrency(currency);
        if (!result.ok) throw new Error('Currency change failed');
      }
      if (currentGame !== key || account?.isSignedIn?.() === false ||
          (account && account.getSnapshot().wallet.currency !== currency)) return;
      if (currency === 'SC') { verifyPhone?.(); return; }
      if (view.dataset.mobile === 'true') window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
      startGame(key);
    }
  });
  reveal.addEventListener('click', () => {
    if (!reveal.hidden && currentFrame) revealGame(currentFrame, 'manual');
  });
  retry?.addEventListener('click', () => {
    if (!loading.hidden && !retry.hidden) {
      discardSession();
      startGame(currentGame);
    }
  });
  backToDetails?.addEventListener('click', () => {
    if (loading.hidden || !currentGame) return;
    const route = router?.getRoute();
    if (route?.type === 'game') {
      router.navigate({ ...route, type: 'game-details' }, { replace: true });
    }
    showPreplay();
    document.querySelector('#game-play-confirm')?.focus({ preventScroll: true });
  });
  if (router) router.subscribe(() => showFromHash({ restoreLobby: false }), { priority: -100 });
  else window.addEventListener('hashchange', showFromHash);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.key !== 'Escape' || currentGame === null) return;
    if (document.querySelector('dialog[open]')) return;
    event.preventDefault();
    returnToLobby();
  });
  let observedCurrency = account?.getSnapshot().wallet.currency;
  function syncAccount() {
    const currency = account.getSnapshot().wallet.currency;
    const changed = currency !== observedCurrency;
    observedCurrency = currency;
    if (view.dataset.access !== (account.isSignedIn?.() === false ? 'guest' : 'member')) {
      // Keep the guest prompt in place until the sign-in dialog closes.
      if (view.dataset.access === 'guest' && authDialog?.open) return;
      showFromHash();
      return;
    }
    if (currentGame === null || !changed) return;
    if (currency === 'SC' && router?.getRoute().type === 'game') showFromHash();
    else showPreplay();
  }
  account?.subscribe(syncAccount);
  authDialog?.addEventListener('close', () => {
    // External sign-in closes the dialog without a reload.
    if (account?.isSignedIn?.() && view.dataset.access === 'guest' &&
        document.body.dataset.appState !== 'loading') syncAccount();
  });
  showFromHash();
  gameController = { returnToLobby };
  return gameController;
}
