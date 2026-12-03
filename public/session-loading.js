import { prepareFirstScreen } from './app-readiness.js';
import { initLogoLoader } from './logo-loader.js';

export function initSessionLoading({ document: doc = document, window: scope = window, prepareArtwork, getRoute } = {}) {
  const dialog = doc.querySelector('#session-loading');
  const loader = doc.querySelector('#app-loader');
  const status = doc.querySelector('#app-load-status');
  const startupLabel = status.textContent;
  dialog.addEventListener('cancel', event => event.preventDefault());

  return async function runSessionChange(label, operation) {
    if (dialog.open) return { ok: false, reason: 'An account change is already in progress.' };
    const previousRoute = getRoute?.();
    const started = scope.performance.now();
    let motion;
    try {
      doc.body.dataset.sessionLoading = '';
      dialog.append(loader);
      status.textContent = label;
      loader.hidden = false;
      dialog.showModal();
      motion = initLogoLoader({ document: doc, window: scope });
      const result = await operation();
      if (result.ok && !doc.hidden) {
        const remaining = 400 - (scope.performance.now() - started);
        await Promise.all([
          prepareFirstScreen(prepareArtwork, doc, scope),
          remaining > 0 ? new Promise(resolve => scope.setTimeout(resolve, remaining)) : undefined,
        ]);
      }
      return result;
    } finally {
      motion?.stop();
      loader.hidden = true;
      if (dialog.open) dialog.close();
      dialog.before(loader);
      status.textContent = startupLabel;
      delete doc.body.dataset.sessionLoading;
      // Route renderers cannot focus their heading while the browser's modal is open.
      if (previousRoute && getRoute() !== previousRoute) {
        const destination = getRoute();
        scope.requestAnimationFrame(() => {
          const focus = doc.activeElement;
          if (getRoute() === destination && (focus === doc.body || focus === dialog) && !doc.querySelector('dialog[open]')) {
            doc.querySelector('main.page-content:not([hidden]) h1[tabindex="-1"]')?.focus({ preventScroll: true });
          }
        });
      }
    }
  };
}
