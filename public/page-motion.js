import { waitForVisibleCardArtwork, revealCards } from './game-artwork-view.js';

function pageKey(route) {
  if (route.type === 'category') return `category:${route.gameTypeId || ''}:${route.categoryId || ''}`;
  if (route.type === 'provider') return `provider:${route.providerId}`;
  if (route.type === 'feature') return `feature:${route.pageId}`;
  if (route.type === 'game-details' || route.type === 'game') return `${route.type}:${route.gameId}`;
  return route.type;
}

export function initPageMotion({
  router, initialWork, document: doc = document, window: scope = window,
  prepareArtwork = waitForVisibleCardArtwork, animateCards = revealCards,
}) {
  const indicator = doc.querySelector('#page-loading');
  const overlay = doc.querySelector('#content-loading');
  overlay.querySelector('img').src = doc.querySelector('.app-loader__image').src;
  let current = pageKey(router.getRoute());
  let revision = 0, timer, frame, section, focusTarget, controller;

  function releaseSection(restoreFocus) {
    if (!section) return;
    delete doc.body.dataset.contentLoading;
    section.removeAttribute('aria-busy');
    if (restoreFocus && doc.activeElement === doc.body && focusTarget?.isConnected && section.contains(focusTarget)) {
      focusTarget.focus({ preventScroll: true });
    }
    section = focusTarget = null;
  }

  function clear() {
    revision++;
    scope.clearTimeout(timer);
    if (frame !== undefined) scope.cancelAnimationFrame(frame);
    frame = undefined;
    controller?.abort();
    controller = null;
    releaseSection(false);
    overlay.hidden = true;
    delete overlay.dataset.complete;
    indicator.hidden = true;
    delete indicator.dataset.complete;
  }

  function show(pending = [], destination = null) {
    clear();
    if (doc.hidden) return;
    const id = revision;
    let minimumElapsed = false, contentReady = !destination && !pending.length;
    let cards = [];
    indicator.hidden = false;
    if (destination) {
      section = destination;
      controller = new AbortController();
      focusTarget = doc.activeElement && destination.contains(doc.activeElement) ? doc.activeElement : null;
      destination.setAttribute('aria-busy', 'true');
      doc.body.dataset.contentLoading = '';
      overlay.hidden = false;
    }
    function finish() {
      if (id !== revision || !minimumElapsed || !contentReady) return;
      indicator.dataset.complete = '';
      timer = scope.setTimeout(clear, 200);
      if (destination) {
        releaseSection(true);
        overlay.dataset.complete = '';
        animateCards(cards);
      }
    }
    timer = scope.setTimeout(() => { minimumElapsed = true; finish(); }, 400);
    if (contentReady) return;
    Promise.allSettled(pending).then(() => {
      if (id !== revision) return;
      if (!destination) {
        contentReady = true;
        finish();
        return;
      }
      // The router restores scroll in its own frame. Measure covers at that position.
      frame = scope.requestAnimationFrame(() => {
        frame = scope.requestAnimationFrame(async () => {
          frame = undefined;
          try {
            cards = await prepareArtwork(destination, { signal: controller.signal, bounds: overlay.getBoundingClientRect() });
          } catch {
            // An unavailable cover must not keep the destination behind the loader.
            cards = [];
          }
          if (id === revision) {
            contentReady = true;
            finish();
          }
        });
      });
    });
  }

  const beforeRender = router.subscribe(() => {
    // Another route can start while the overlay is up. Let its renderer focus
    // its destination before the new content is concealed in the same turn.
    if (section) delete doc.body.dataset.contentLoading;
  }, { priority: -1000 });
  const unsubscribe = router.subscribe((route, meta = {}) => {
    const next = pageKey(route);
    if (next === current && !section) return;
    const samePage = next === current;
    current = next;
    if ('sessionLoading' in doc.body.dataset || route.type === 'game' || (!samePage && meta.preserveScroll && meta.focus === false)) clear();
    else show(meta.pending, doc.querySelector('body > main.page-content:not([hidden])'));
  }, { priority: 1000 });

  if (initialWork) {
    const id = revision;
    timer = scope.setTimeout(() => show([initialWork]), 250);
    Promise.allSettled([initialWork]).then(() => {
      if (revision === id) scope.clearTimeout(timer);
    });
  }
  function visibilityChanged() { if (doc.hidden) clear(); }
  doc.addEventListener('visibilitychange', visibilityChanged);
  return { destroy() {
    clear();
    beforeRender();
    unsubscribe();
    doc.removeEventListener('visibilitychange', visibilityChanged);
  } };
}
