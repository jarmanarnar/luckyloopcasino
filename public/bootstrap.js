import { waitForAppStyles } from './app-readiness.js';
import { initLogoLoader } from './logo-loader.js';

export async function bootApplication({ document: doc = document, window: scope = window,
  load = () => import('./app.js'), createLogo = initLogoLoader } = {}) {
  const logo = createLogo({ document: doc, window: scope });
  const header = doc.querySelector('.top-bar');
  try {
    const styles = waitForAppStyles(doc).then(() => {
      // Expose the brand once styled, while account and private routes are resolved.
      if (doc.body.dataset.appState !== 'loading') return;
      header.inert = true;
      doc.body.dataset.shellReady = '';
    });
    const [application] = await Promise.all([load(), styles]);
    const router = await application.initApplication();
    router.prepareLayout();
    router.restoreInitialScroll();
    doc.body.dataset.appState = 'ready';
    doc.querySelector('#app-loader').hidden = true;
    doc.querySelector('#app-load-retry').hidden = true;
    header.inert = false;
    delete doc.body.dataset.appStarting;
  } finally {
    delete doc.body.dataset.shellReady;
    logo.stop();
  }
}
