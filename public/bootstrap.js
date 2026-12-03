import { prepareFirstScreen, waitForAppStyles } from './app-readiness.js';
import { initLogoLoader } from './logo-loader.js';

async function waitForFirstPage(router, splashVisible, doc, scope) {
  const initialRoute = router.getRoute();
  async function prepare(route) {
    await (route === initialRoute ? router.initialRender : router.whenRendered());
    if (route !== router.getRoute()) return;
    if (route === initialRoute) router.restoreInitialScroll();
    await Promise.all([splashVisible, prepareFirstScreen(router.prepareInitialArtwork, doc, scope)]);
  }

  // Browser Back can replace even a slow deep link while the splash is up.
  let onNavigate;
  const unsubscribe = router.subscribe(() => onNavigate());
  try {
    let route;
    do {
      route = router.getRoute();
      const navigation = new Promise(resolve => { onNavigate = resolve; });
      await Promise.race([navigation, prepare(route)]);
    } while (route !== router.getRoute());
  } finally {
    unsubscribe();
  }
}

export async function bootApplication({ document: doc = document, window: scope = window,
  load = () => import('./app.js'), createLogo = initLogoLoader, splashVisible } = {}) {
  const logo = createLogo({ document: doc, window: scope });
  try {
    const [application] = await Promise.all([load(), waitForAppStyles(doc)]);
    const router = await application.initApplication();
    router.prepareLayout();
    await waitForFirstPage(router, splashVisible, doc, scope);
    doc.body.dataset.appState = 'ready';
    doc.querySelector('#app-loader').hidden = true;
    delete doc.body.dataset.appStarting;
    doc.dispatchEvent(new Event('loop:app-ready'));
  } finally {
    logo.stop();
  }
}
