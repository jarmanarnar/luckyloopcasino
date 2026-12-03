function pageKey(route) {
  if (route.type === 'category') return `category:${route.gameTypeId || ''}:${route.categoryId || ''}`;
  if (route.type === 'provider') return `provider:${route.providerId}`;
  if (route.type === 'feature') return `feature:${route.pageId}`;
  if (route.type === 'game-details' || route.type === 'game') return `${route.type}:${route.gameId}`;
  return route.type;
}

export function initPageMotion({ router, document: doc = document, window: scope = window }) {
  const reduced = scope.matchMedia('(prefers-reduced-motion: reduce)');
  const indicator = doc.querySelector('#page-loading');
  let timer;
  let current = pageKey(router.getRoute()), animation = null;
  function cancel() {
    scope.clearTimeout(timer);
    indicator.hidden = true;
    delete indicator.dataset.complete;
    const previous = animation;
    animation = null;
    previous?.cancel();
  }
  function showLoading(content) {
    indicator.hidden = false;
    const deadline = scope.performance.now() + 1600;
    // The router restores the scroll position on the next frame. Only artwork
    // visible at the destination should extend its loading indication.
    timer = scope.setTimeout(() => {
      const pending = Array.from(content.querySelectorAll('img')).filter(image => {
        if (image.complete) return false;
        const rect = image.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < scope.innerHeight
          && rect.right > 0 && rect.left < scope.innerWidth;
      });
      function finishWhenReady() {
        if (pending.some(image => image.isConnected && !image.complete) && scope.performance.now() < deadline) {
          timer = scope.setTimeout(finishWhenReady, 100);
          return;
        }
        indicator.dataset.complete = '';
        timer = scope.setTimeout(() => { indicator.hidden = true; }, 200);
      }
      finishWhenReady();
    }, 400);
  }
  function revealPage(route) {
    if (route.type === 'game' || doc.hidden || reduced.matches
      || doc.body.dataset.reduceMotion === 'true' || doc.body.dataset.appState !== 'ready'
      || doc.body.dataset.appStarting) return;
    const selector = route.type === 'feature' ? '#feature-view'
      : route.type === 'store' ? '#store-view'
        : route.type === 'game-details' ? '#game-details-view' : '#lobby-view';
    const content = doc.querySelector(selector);
    if (!content || content.hidden) return;
    showLoading(content);
    if (typeof content.animate !== 'function') return;
    try {
      const reveal = content.animate([{ opacity: .35 }, { opacity: 1 }], {
        duration: 180, easing: 'cubic-bezier(.4, 0, .2, 1)'
      });
      animation = reveal;
      const finish = () => { if (animation === reveal) animation = null; };
      reveal.finished?.then(finish, finish);
    } catch { /* Content stays usable on a host without animation support. */ }
  }
  const unsubscribe = router.subscribe((route, meta = {}) => {
    const next = pageKey(route), changed = next !== current;
    current = next;
    cancel();
    if (changed && !(meta.preserveScroll && meta.focus === false)) revealPage(route);
  }, { priority: 1000 });
  function revealAfterSignIn() {
    cancel();
    revealPage(router.getRoute());
  }
  const settle = () => {
    if (reduced.matches || doc.hidden || doc.body.dataset.reduceMotion === 'true') cancel();
  };
  reduced.addEventListener('change', settle);
  doc.addEventListener('loop:sign-in', revealAfterSignIn);
  doc.addEventListener('visibilitychange', settle);
  doc.addEventListener('loop:preferences-change', settle);
  return { destroy() {
    cancel();
    unsubscribe();
    doc.removeEventListener('loop:sign-in', revealAfterSignIn);
    reduced.removeEventListener('change', settle);
    doc.removeEventListener('visibilitychange', settle);
    doc.removeEventListener('loop:preferences-change', settle);
  } };
}
