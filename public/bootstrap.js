import { prepareFirstScreen, waitForAppStyles } from './app-readiness.js';
import { initLogoLoader } from './logo-loader.js';

export async function bootApplication({ document: doc = document, window: scope = window,
  load = () => import('./app.js'), createLogo = initLogoLoader, splashVisible } = {}) {
  const logo = createLogo({ document: doc, window: scope });
  try {
    const [application] = await Promise.all([load(), waitForAppStyles(doc)]);
    const router = await application.initApplication();
    router.prepareLayout();
    router.restoreInitialScroll();
    await Promise.all([splashVisible, prepareFirstScreen(router.prepareInitialArtwork, doc, scope)]);
    doc.body.dataset.appState = 'ready';
    doc.querySelector('#app-loader').hidden = true;
    delete doc.body.dataset.appStarting;
    doc.dispatchEvent(new Event('loop:app-ready'));
  } finally {
    logo.stop();
  }
}
