import { formatRoute } from './routes.js';

const intentKey = 'loopSessionIntent';

// Keep the same wordmark on screen while the old document hands off to the new one.
export function showSessionSplash(doc = document) {
  doc.body.dataset.appState = 'loading';
  doc.querySelector('#app-loader').hidden = false;
  const brand = doc.querySelector('#app-loader-brand');
  delete brand.dataset.paused;
  delete brand.dataset.reduced;
}

// Only UI destinations cross the document boundary. Credentials and callbacks
// stay in the document that completed the account operation.
function uiIntent(resume) {
  if (!resume || typeof resume.type !== 'string') return null;
  const intent = { type: resume.type };
  if (resume.edit === true) intent.edit = true;
  if (resume.channel === 'email' || resume.channel === 'phone') intent.channel = resume.channel;
  return intent;
}

export function restartSession({ route, resume } = {}, popupNavigation, scope = window) {
  const restart = () => {
    const { history, location } = scope;
    const state = { ...history.state };
    delete state.loopPopup;
    delete state[intentKey];
    const intent = uiIntent(resume);
    if (intent) state[intentKey] = intent;
    const hash = route ? formatRoute(route) : location.hash;
    if (hash !== location.hash && state.loopRoute) {
      state.loopRoute = { ...state.loopRoute, scroll: { x: 0, y: 0 } };
      delete state.loopRoute.catalogLimit;
    }
    history.replaceState(state, '', route ? hash : location.href);
    location.reload();
  };
  if (!popupNavigation?.beforeNavigate(restart)) restart();
}

export function takeSessionIntent(scope = window) {
  const { history } = scope;
  if (!Object.hasOwn(history.state ?? {}, intentKey)) return null;
  const state = { ...history.state };
  const intent = uiIntent(state[intentKey]);
  delete state[intentKey];
  history.replaceState(state, '');
  return intent;
}
