function pageKey(route) {
  if (route.type === 'category') return `category:${route.gameTypeId || ''}:${route.categoryId || ''}`;
  if (route.type === 'provider') return `provider:${route.providerId}`;
  if (route.type === 'feature') return `feature:${route.pageId}`;
  if (route.type === 'game-details' || route.type === 'game') return `${route.type}:${route.gameId}`;
  return route.type;
}

export function initPageMotion({ router, initialWork, document: doc = document, window: scope = window }) {
  const indicator = doc.querySelector('#page-loading');
  let current = pageKey(router.getRoute());
  let revision = 0, timer;

  function clear() {
    revision++;
    scope.clearTimeout(timer);
    indicator.hidden = true;
    delete indicator.dataset.complete;
  }

  function show(pending = []) {
    clear();
    if (doc.hidden) return;
    const id = revision;
    let minimumElapsed = false, contentReady = !pending.length;
    indicator.hidden = false;
    function finish() {
      if (id !== revision || !minimumElapsed || !contentReady) return;
      indicator.dataset.complete = '';
      timer = scope.setTimeout(clear, 200);
    }
    // The timing belongs to the bar. Navigation and controls remain usable throughout.
    timer = scope.setTimeout(() => { minimumElapsed = true; finish(); }, 400);
    if (!contentReady) Promise.allSettled(pending).then(() => { contentReady = true; finish(); });
  }

  const unsubscribe = router.subscribe((route, meta = {}) => {
    const next = pageKey(route);
    if (next === current) return;
    current = next;
    if (route.type === 'game' || (meta.preserveScroll && meta.focus === false)) clear();
    else show(meta.pending);
  }, { priority: 1000 });

  if (initialWork) {
    const id = revision;
    timer = scope.setTimeout(() => show([initialWork]), 250);
    Promise.allSettled([initialWork]).then(() => {
      if (revision === id) scope.clearTimeout(timer);
    });
  }
  function signedIn() {
    if (router.getRoute().type !== 'game' && (indicator.hidden || 'complete' in indicator.dataset)) show();
  }
  function visibilityChanged() { if (doc.hidden) clear(); }
  doc.addEventListener('loop:sign-in', signedIn);
  doc.addEventListener('visibilitychange', visibilityChanged);
  return { destroy() {
    clear();
    unsubscribe();
    doc.removeEventListener('loop:sign-in', signedIn);
    doc.removeEventListener('visibilitychange', visibilityChanged);
  } };
}
