export async function prepareFirstScreen(prepareArtwork, doc, scope) {
  if (doc.hidden || !prepareArtwork) return;
  const controller = new AbortController();
  const stop = () => { if (doc.hidden) controller.abort(); };
  doc.addEventListener('visibilitychange', stop);
  const timer = scope.setTimeout(() => controller.abort(new DOMException('Initial artwork deadline', 'TimeoutError')), 2000);
  try {
    const interrupted = new Promise(resolve => controller.signal.addEventListener('abort', resolve, { once: true }));
    await Promise.race([interrupted, prepareArtwork(controller.signal)]);
  } catch {
    // Missing artwork must not block access to the site.
  } finally {
    scope.clearTimeout(timer);
    doc.removeEventListener('visibilitychange', stop);
    controller.abort();
  }
}

export function waitForAppStyles(doc) {
  const pending = new Set(doc.querySelectorAll('link[data-app-styles]'));
  if (!pending.size) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const listeners = new Map();
    let finished = false;
    function cleanup(link) {
      const handlers = listeners.get(link);
      if (!handlers) return;
      link.removeEventListener('load', handlers.load);
      link.removeEventListener('error', handlers.error);
      listeners.delete(link);
    }
    function settle(link, failed = false) {
      if (finished || !pending.has(link)) return;
      cleanup(link);
      pending.delete(link);
      link.dataset.styleState = failed ? 'error' : 'loaded';
      if (failed) {
        finished = true;
        for (const remaining of pending) cleanup(remaining);
        reject(new Error(`Unable to load stylesheet: ${link.getAttribute('href')}`));
      } else {
        link.media = 'all';
        if (!pending.size) { finished = true; resolve(); }
      }
    }
    for (const link of pending) {
      const handlers = { load: () => settle(link), error: () => settle(link, true) };
      listeners.set(link, handlers);
      link.addEventListener('load', handlers.load);
      link.addEventListener('error', handlers.error);
    }
    // The link's inline handlers remember errors before bootstrap arrives.
    // sheet also covers a cached load whose event has already been delivered.
    for (const link of [...pending]) {
      if (link.dataset.styleState === 'error') settle(link, true);
      else if (link.dataset.styleState === 'loaded' || link.sheet) settle(link);
    }
  });
}
