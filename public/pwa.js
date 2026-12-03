// Resolve from the module so the same app works at the local and Pages subpath.
export async function registerPwa(win = window) {
  if (!win.isSecureContext || !win.navigator?.serviceWorker) return null;
  const base = new URL('./', import.meta.url);
  try {
    return await win.navigator.serviceWorker.register(new URL('sw.js', base).href, {
      scope: base.href,
      updateViaCache: 'none',
    });
  } catch (error) {
    // An unavailable worker must never prevent the normal online app from opening.
    win.console?.warn('COP COIN offline support is unavailable.', error);
    return null;
  }
}

export function schedulePwa(win = window) {
  const doc = win.document;
  function afterLoad() {
    const appState = doc.body?.dataset.appState;
    // Installing the offline cache downloads icons. Give the visible app first use of the connection.
    if (appState && appState !== 'ready') {
      doc.addEventListener('loop:app-ready', () => { void registerPwa(win); }, { once: true });
    } else {
      void registerPwa(win);
    }
  }
  if (doc.readyState === 'complete') afterLoad();
  else win.addEventListener('load', afterLoad, { once: true });
}

if (typeof window !== 'undefined') schedulePwa(window);
