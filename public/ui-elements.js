import { loadAppStyles } from './ui-elements-source.js';
import { mountActions, mountTabs, mountFoundations, mountIcons } from './ui-elements-controls.js';
import { mountLightingComponents } from './ui-elements-lighting.js';
import { mountFieldComponents } from './ui-elements-fields.js';
import { mountCatalogComponents } from './ui-elements-catalog.js';
import { mountAccountComponents } from './ui-elements-account.js';
import { mountOverlayComponents } from './ui-elements-overlays.js';
import { mountExtraComponents } from './ui-elements-extras.js';
import { initUiIcons } from './ui-icons.js';
import { mountInspectors } from './ui-elements-inspector.js';
import { buildDirectory } from './ui-elements-directory.js';
import { startWorkspace } from './ui-elements-workspace.js';

const groups = [
  ['רכיבי בסיס', [
    ['buttons-title', 'כפתורים ופעולות', 'כפתור button actions', mountActions],
    ['fields-title', 'שדות וטפסים', 'שדה אינפוט input fields form', mountFieldComponents],
    ['tabs-title', 'טאבים ובחירה', 'טאב tabs segmented', mountTabs],
  ]],
  ['יסודות העיצוב', [
    ['foundations-title', 'צבע, מותג וטיפוגרפיה', 'עריכה יסודות מותג foundations palette typography branding', mountFoundations],
    ['lighting-title', 'תאורה ומשטחים', 'גלואו glow רקע background lights', mountLightingComponents],
    ['icons-title', 'אייקונים', 'icons סמלים', mountIcons],
  ]],
  ['רכיבים מורכבים', [
    ['catalog-title', 'לובי, ניווט וקטלוג', 'navigation lobby catalog משחקים', mountCatalogComponents],
    ['account-title', 'חשבון וארנק', 'account wallet חבר', mountAccountComponents],
    ['overlays-title', 'חלונות ומשוב', 'פופאפים דיאלוג dialogs overlays drawer', mountOverlayComponents],
    ['extras-title', 'משחק, מבצעים ופוטר', 'game player promotions footer', mountExtraComponents],
  ]],
];
const content = document.getElementById('library-content');
const familyRoot = document.getElementById('library-families');
const loading = document.getElementById('library-loading');
const sections = new Map();

for (const [, families] of groups) {
  for (const [id, title, keywords, mount] of families) {
    const element = document.createElement('section');
    element.className = 'library-section';
    element.setAttribute('aria-labelledby', id);
    const heading = document.createElement('h2');
    heading.className = 'library-sr';
    heading.id = id;
    heading.textContent = title;
    const grid = document.createElement('div');
    grid.className = 'component-grid';
    element.append(heading, grid);
    familyRoot.append(element);
    sections.set(id, { element, grid, mount, title, keywords });
  }
}

function containExampleLinks() {
  const previews = '.component-preview, dialog, [popover]';
  function keepInExample(link) {
    if (!link?.closest(previews) || link.closest('.library-inspector')) return;
    link.removeAttribute('href');
    link.removeAttribute('target');
    if (!link.hasAttribute('role')) link.setAttribute('role', 'link');
    link.tabIndex = 0;
  }
  // Keep link styling and keyboard inspection without exposing a real destination.
  // Production controllers can also render fresh links after opening an overlay.
  for (const link of document.querySelectorAll('a[href]')) keepInExample(link);
  for (const type of ['focusin', 'pointerdown', 'click', 'auxclick', 'contextmenu']) {
    document.addEventListener(type, event => keepInExample(event.target.closest?.('a[href]')), true);
  }
}

async function start() {
  await loadAppStyles();
  // Some screen controllers find their host by id and dialogs can open other dialogs.
  // Mount in a stable order before exposing the interactive gallery.
  for (const section of sections.values()) {
    await section.mount(section.grid);
  }
  initUiIcons();
  containExampleLinks();
  const entries = buildDirectory(sections);
  mountInspectors(familyRoot);
  startWorkspace(groups, sections, entries);
  loading.hidden = true;
  content.setAttribute('aria-busy','false');
}
start().catch(error => {
  console.error('Component gallery could not start', error);
  loading.textContent = 'טעינת הרכיבים נכשלה. ';
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'טעינה מחדש';
  retry.addEventListener('click', () => location.reload());
  loading.append(retry);
  content.setAttribute('aria-busy','false');
});
