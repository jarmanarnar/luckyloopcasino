import { loadAppStyles } from './ui-elements-source.js';
import { mountActions, mountTabs, mountFoundations, mountIcons } from './ui-elements-controls.js';
import { mountLightingComponents } from './ui-elements-lighting.js';
import { mountFieldComponents } from './ui-elements-fields.js';
import { mountCatalogComponents } from './ui-elements-catalog.js';
import { mountAccountComponents } from './ui-elements-account.js';
import { mountOverlayComponents } from './ui-elements-overlays.js';
import { mountExtraComponents } from './ui-elements-extras.js';
import { initUiIcons } from './ui-icons.js';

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
const search = document.getElementById('library-search');
const links = document.getElementById('library-links');
const content = document.getElementById('library-content');
const familyRoot = document.getElementById('library-families');
const loading = document.getElementById('library-loading');
const sections = new Map();
const basics = new Set(groups[0][1].map(([id]) => id));
const legacy = { 'close-title': 'buttons-title', 'context-title': 'account-title', 'lab-title': 'all' };

const picker = document.createElement('select');
picker.className = 'library-mobile-picker';
picker.setAttribute('aria-label', 'בחירת משפחת רכיבים');
links.before(picker);

function addLink(id, title, group, options) {
  const link = document.createElement('a');
  link.href = '#' + id;
  link.dataset.section = id;
  link.textContent = title;
  group.append(link);
  options.append(new Option(title, id));
}
addLink('all', 'כל הרכיבים', links, picker);

function makeSection([id, title, keywords, mount], group, options) {
  const element = document.createElement('section');
  element.className = 'library-section';
  element.setAttribute('aria-labelledby',id);
  const bar = document.createElement('header');
  bar.className = 'library-section-heading';
  const heading = document.createElement('h2');
  heading.id = id;
  heading.textContent = title;
  const grid = document.createElement('div');
  grid.className = 'component-grid';
  bar.append(heading);
  element.append(bar,grid);
  familyRoot.append(element);
  addLink(id, title, group, options);
  sections.set(id, { element, grid, mount, keywords: title + ' ' + keywords, cards: [] });
}
for (const [label, families] of groups) {
  const group = document.createElement('div');
  group.className = 'library-nav-group';
  const heading = document.createElement('h2');
  heading.textContent = label;
  const options = document.createElement('optgroup');
  options.label = label;
  group.append(heading);
  links.append(group);
  picker.append(options);
  for (const family of families) makeSection(family, group, options);
}

function currentFamily() {
  const hash = location.hash.slice(1);
  if (!hash) return 'buttons-title';
  if (sections.has(hash)) return hash;
  if (legacy[hash]) return legacy[hash];
  return document.getElementById(hash)?.closest('.library-section')?.getAttribute('aria-labelledby') || 'all';
}

function searchWords(text) {
  return text.toLowerCase().normalize('NFKC').replace(/[-_־]/g,' ').replace(/\s+/g,' ').trim();
}
function indexSections() {
  for (const section of sections.values()) {
    section.cards = [...section.grid.querySelectorAll(':scope > .component-example')].map(card => {
      const attributes = [...card.querySelectorAll('[aria-label],[placeholder],img[alt],input[type]')].map(el =>
        [el.getAttribute('aria-label'),el.getAttribute('placeholder'),el.getAttribute('alt'),el.getAttribute('type')].filter(Boolean).join(' '));
      const text = searchWords([section.keywords,card.textContent,...attributes].join(' '));
      return { card, text };
    });
  }
}
function updateView() {
  const terms = searchWords(search.value).split(' ').filter(Boolean);
  const active = terms.length ? 'all' : currentFamily();
  let visible = 0;
  for (const [id, section] of sections) {
    const show = active === 'all' || id === active || (basics.has(active) && basics.has(id));
    let matches = 0;
    for (const {card, text} of section.cards) {
      card.hidden = !terms.every(word => text.includes(word));
      if (!card.hidden) matches++;
    }
    section.element.hidden = !show || (terms.length > 0 && matches === 0);
    if (show) visible += matches;
  }
  for (const link of links.querySelectorAll('a')) {
    if (link.dataset.section === active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  picker.value = active;
  document.getElementById('library-empty').hidden = !terms.length || !!visible;
  document.getElementById('library-results').textContent = terms.length ? 'רכיבים שנמצאו: ' + visible : '';
}
function switchCategory(event) {
  const link = event.target.closest('a');
  if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  selectFamily(link.hash);
}
function selectFamily(hash) {
  search.value = '';
  if (location.hash !== hash) history.pushState(null, '', hash);
  updateView();
  scrollToLocation(hash);
}
links.addEventListener('click', switchCategory);
picker.addEventListener('change', () => selectFamily('#' + picker.value));
function scrollToLocation(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target?.closest('.component-example') || basics.has(target?.id)) {
    target.scrollIntoView({ block: 'start' });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}
function showLocation() {
  search.value = '';
  updateView();
  if (location.hash) scrollToLocation(location.hash);
}
window.addEventListener('hashchange', showLocation);
search.addEventListener('input', updateView);

async function start() {
  await loadAppStyles();
  // Some screen controllers find their host by id and dialogs can open other dialogs.
  // Mount in a stable order before exposing the interactive gallery.
  for (const section of sections.values()) {
    await section.mount(section.grid);
  }
  initUiIcons();
  indexSections();
  showLocation();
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
