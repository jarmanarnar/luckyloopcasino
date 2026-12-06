import { formatRoute, parseRoute } from './routes.js';
import { requiresAccount } from './auth-routing.js';
import { initGlobalSearch } from './global-search.js';

// Search has a history entry of its own. Page components stay mounted beneath it.
export function initSiteSearch({ router, account, beforeOpen, createOverlay = initGlobalSearch }) {
  let trigger;
  const pageFor = route => {
    if (route.type !== 'search') return route;
    const origin = parseRoute(route.from);
    return !account.isSignedIn() && requiresAccount(origin) ? { type: 'home' } : origin;
  };
  const pageRouter = {
    ...router,
    getRoute: () => pageFor(router.getRoute()),
    subscribe(listener, options) {
      return router.subscribe((route, meta) => {
        if (route.type !== 'search' && meta.previous.type !== 'search') return listener(route, meta);
        if (route.type === 'search' && meta.previous.type === 'search' && route.from === meta.previous.from) return;
        const page = pageFor(route), previous = pageFor(meta.previous);
        if (formatRoute(page) === formatRoute(previous)) return;
        // The origin page can render behind search without taking focus or showing a page loader.
        const background = route.type === 'search' ? { focus: false, preserveScroll: true } : {};
        return listener(page, { ...meta, previous, ...background });
      }, options);
    },
  };
  const overlay = createOverlay({
    onClose() { router.back(pageRouter.getRoute()); },
    onGame(gameId) {
      router.navigate({ type: 'game-details', gameId, from: formatRoute(router.getRoute()) });
    },
    onChange({ query, gameTypeId, providerId, sort }) {
      const route = router.getRoute();
      if (route.type === 'search') router.navigate({ type: 'search', from: route.from, query, gameTypeId, providerId, sort }, {
        replace: true, preserveScroll: true, focus: false,
      });
    },
  });

  router.subscribe((route, { previous }) => {
    if (previous.type === 'search' && route.type !== 'search') {
      overlay.close({ restoreFocus: formatRoute(pageFor(previous)) === formatRoute(route) });
    }
  }, { priority: -100 });

  function sync(route) {
    if (route.type !== 'search') return;
    overlay.open({ query: route.query, gameTypeId: route.gameTypeId, providerId: route.providerId, sort: route.sort, trigger });
    trigger = undefined;
  }
  router.subscribe(sync, { priority: 1100 });
  if (router.getRoute().type === 'search') {
    document.addEventListener('loop:app-ready', () => sync(router.getRoute()), { once: true });
  }
  function openSearch({ query = '', returnFocusTo = document.activeElement } = {}) {
    beforeOpen?.();
    trigger = returnFocusTo;
    router.navigate({ type: 'search', query, from: formatRoute(pageRouter.getRoute()) }, {
      preserveScroll: true, focus: false,
    });
  }
  return { pageRouter, openSearch };
}
