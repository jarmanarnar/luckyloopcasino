import { createUiIcon, uiIconNames } from './ui-icons.js';
import { createShelfIcon } from './shelf-icons.js';
import { getAppTemplate, createExample as example } from './ui-elements-source.js';


function specimen(template, selector) {
  const element = template.querySelector(selector).cloneNode(true);
  for (const node of [element, ...element.querySelectorAll('[id]')]) node.removeAttribute('id');
  element.removeAttribute('aria-controls');
  element.removeAttribute('autofocus');
  element.hidden = false;
  element.type = 'button';
  return element;
}

export async function mountActions(root) {
  const template = await getAppTemplate();
  const states = example(root, 'מצבי הכפתור הראשי', true);
  const primaryStates = document.createElement('div');
  primaryStates.className = 'auth-dialog library-auth-context';
  const stateRow = document.createElement('div');
  stateRow.className = 'library-states';
  primaryStates.append(stateRow);
  states.append(primaryStates);
  for (const [state, caption] of [['default','רגיל'], ['hover','ריחוף'], ['pressed','לחיצה'], ['focus','פוקוס'], ['disabled','מושבת']]) {
    const item = document.createElement('div');
    item.className = 'library-state';
    const label = document.createElement('small');
    label.lang = 'he';
    label.textContent = caption;
    const button = specimen(template, '#auth-submit');
    button.classList.remove('auth-submit');
    button.dataset.state = state;
    button.disabled = state === 'disabled';
    if (state === 'focus') button.classList.add('library-focus-sample');
    item.append(label, button);
    stateRow.append(item);
  }
  tunePixels(states, { label: 'עומק בלחיצה', key: 'press', token: '--primary-button-press-offset', min: 0, max: 3, initial: 0 });
  function authControls(preview) {
    const context = document.createElement('div');
    context.className = 'auth-dialog library-auth-context';
    preview.append(context);
    return context;
  }
  const buttons = example(root, 'פעולה משנית וקישור טקסט');
  buttons.classList.add('library-flex');
  authControls(buttons).append(specimen(template, '#auth-recovery-back'), specimen(template, '#auth-forgot'));
  const social = example(root, 'כניסה דרך Google ו־Facebook');
  const row = document.createElement('div');
  row.className = 'auth-social-row';
  for (const btn of template.querySelectorAll('.auth-social-row button')) row.append(specimen(template, '[data-auth-social="' + btn.dataset.authSocial + '"]'));
  authControls(social).append(row);
  const close = example(root, 'סגירת חלון וכפתורי אייקון');
  close.classList.add('library-flex');
  close.append(specimen(template, '#auth-close'), specimen(template, '.dialog-close'), specimen(template, '#catalog-page-back'));
  const photo = example(root, 'פעולות תמונת פרופיל');
  photo.classList.add('library-flex');
  const remove = specimen(template, '#profile-photo-remove');
  photo.append(remove);
  const profileActions = document.createElement('div');
  profileActions.className = 'profile-editor__actions';
  profileActions.append(specimen(template, '#profile-editor-cancel'), specimen(template, '#profile-editor-save'));
  photo.append(profileActions);
}

export function mountTabs(root) {
  const panel = example(root, 'סינון הישגים');
  panel.innerHTML = '<div id="sample-achievement-filters" class="ui-tabs" role="group" aria-label="Filter achievements"><button type="button" value="in-progress" aria-pressed="true">In progress</button><button type="button" value="completed" aria-pressed="false">Completed</button><button type="button" value="all" aria-pressed="false">All</button></div><ul id="sample-achievements"><li data-status="in-progress">7-Day Welcome Reward</li><li data-status="completed" hidden>3-Day Welcome Reward</li></ul>';
  const buttons = panel.querySelectorAll('button');
  for (const button of buttons) {
    button.setAttribute('aria-controls','sample-achievements');
    button.addEventListener('click', () => {
      buttons.forEach(tab => tab.setAttribute('aria-pressed', String(button === tab)));
      panel.querySelectorAll('li').forEach(item => { item.hidden = button.value !== 'all' && button.value !== item.dataset.status; });
    });
  }
  const auth = example(root, 'טאבים ברוחב מלא');
  auth.innerHTML = '<div class="ui-tabs ui-tabs--stretch" role="tablist" aria-label="Account access"><button id="library-mode-login" type="button" role="tab" aria-controls="library-mode-panel">Login</button><button id="library-mode-register" type="button" role="tab" aria-controls="library-mode-panel">Register</button></div><div class="library-note" dir="ltr" id="library-mode-panel" role="tabpanel"></div>';
  const modes = [...auth.querySelectorAll('[role="tab"]')];
  const content = auth.querySelector('[role="tabpanel"]');
  function select(index) {
    modes.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    content.setAttribute('aria-labelledby', modes[index].id);
    content.textContent = index === 0 ? 'Login' : 'Register';
  }
  modes.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      if (!['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - i;
      select(next);
      modes[next].focus();
    });
  });
  select(0);
}

const palette = [
  ['--surface-page','Page'], ['--text-primary','Text'], ['--button-accent','Silver'],
  ['--buy-button-gradient-bottom','Buy'], ['--redeem-button-gradient-bottom','Redeem'],
  ['--coin-gold','Gold Coins'], ['--text-error','Error']
];
const draftKey = 'copcoin-component-library-foundations-v1';
let draft = {};
try { draft = JSON.parse(localStorage.getItem(draftKey)) || {}; } catch { /* Private browsing. */ }
function saveDraft() {
  try { localStorage.setItem(draftKey, JSON.stringify(draft)); } catch { /* Preview still works. */ }
}

function tunePixels(preview, { label, key, token, min, max, initial }) {
  const group = document.createElement('div');
  group.className = 'library-scale';
  group.dir = 'rtl';
  group.lang = 'he';
  const caption = document.createElement('label');
  const range = document.createElement('input');
  range.type = 'range';
  range.min = min;
  range.max = max;
  range.id = 'preview-tune-' + key;
  caption.htmlFor = range.id;
  caption.textContent = label;
  const output = document.createElement('output');
  output.htmlFor.add(range.id);
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.textContent = 'איפוס';
  function setValue(value) {
    range.value = value;
    output.value = range.value + 'px';
    document.documentElement.style.setProperty(token, output.value);
  }
  setValue(Number.isInteger(draft[key]) && draft[key] >= min && draft[key] <= max ? draft[key] : initial);
  range.addEventListener('input', () => { setValue(range.value); draft[key] = range.valueAsNumber; saveDraft(); });
  reset.addEventListener('click', () => { setValue(initial); delete draft[key]; saveDraft(); });
  group.append(caption, output, range, reset);
  preview.append(group);
}

export function mountFoundations(root) {
  const paletteCard = example(root, 'פלטת הצבעים של האתר', true);
  const swatches = document.createElement('div');
  swatches.className = 'library-swatches';
  const resetters = [];
  const style = document.documentElement.style;
  for (const [name, label] of palette) {
    const defaultValue = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const tile = document.createElement('label');
    tile.className = 'library-swatch';
    const input = document.createElement('input');
    input.type = 'color';
    const output = document.createElement('output');
    const hex = defaultValue.length === 4 ? '#' + [...defaultValue.slice(1)].map(digit => digit.repeat(2)).join('') : defaultValue;
    function set(value) { input.value = value; output.value = input.value.toUpperCase(); }
    set(hex);
    if (/^#[a-f0-9]{6}$/i.test(draft[name])) {
      set(draft[name]);
      style.setProperty(name, input.value);
    }
    input.addEventListener('input', () => {
      set(input.value);
      style.setProperty(name, input.value);
      draft[name] = input.value;
      saveDraft();
    });
    resetters.push(() => { style.removeProperty(name); set(hex); delete draft[name]; });
    tile.append(input, label, output);
    swatches.append(tile);
  }
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'library-tool';
  reset.textContent = 'איפוס צבעים';
  reset.addEventListener('click', () => { resetters.forEach(fn => fn()); saveDraft(); });
  paletteCard.classList.add('library-stack');
  paletteCard.append(swatches, reset);
  const radius = example(root, 'עיגול פינות השדות');
  radius.dir = 'rtl';
  radius.lang = 'he';
  tunePixels(radius, { label: 'רדיוס שדות', key: 'radius', token: '--ui-field-radius', min: 4, max: 20, initial: 10 });
  const sampleField = document.createElement('input');
  sampleField.className = 'feature-input';
  sampleField.type = 'text';
  sampleField.dir = 'ltr';
  sampleField.placeholder = 'Display name';
  sampleField.setAttribute('aria-label','Display name');
  const note = document.createElement('p');
  note.className = 'library-note';
  note.textContent = 'הבחירות נשמרות לתצוגה בעמוד הרכיבים בדפדפן הזה.';
  radius.append(sampleField, note);
  const brands = example(root, 'סמלי המותג');
  brands.classList.add('library-flex','library-brands');
  for (const [file, alt] of [['wordmark','COP COIN'], ['cc','CC'], ['beacons','Beacons']]) {
    const img = document.createElement('img');
    img.src = 'assets/brand/cop-coin-' + file + '.webp';
    img.alt = alt;
    brands.append(img);
  }
  const type = example(root, 'טיפוגרפיה');
  type.classList.add('library-stack');
  for (const [label, className] of [['Top Picks','game-shelf__title'],['Display name','feature-field'],['Email','auth-field'],['Forgot your password?','auth-text-button']]) {
    const row = document.createElement('div');
    row.className = 'library-type-row';
    const sample = document.createElement('span');
    sample.textContent = label;
    sample.className = className;
    const spec = document.createElement('small');
    row.append(sample, spec);
    type.append(row);
    const computed = getComputedStyle(sample);
    spec.textContent = computed.fontSize + ' · ' + computed.fontWeight;
  }
}

export function mountIcons(root) {
  const categories = ['chevron-down','achievements','tasks','profile','favorites','notifications','messages','settings','redeem','lobby','all','slots','categories','games','christmas-special','new-arrivals','popular','hacksaw-gaming','wild-west','gold-rush','egypt','asian','table','blackjack','roulette','baccarat','poker','instant-games','instant-win','tap','arcade','crash','top-picks','picks','spooky','megaways','jackpot','fruit','adventure','providers','history','logout','how-to-play','support','collections','scratch-tap','scratchcards','video-poker','nolimit-city'];
  for (const [title, names, render] of [['אייקונים לפעולות',uiIconNames,createUiIcon], ['אייקוני ניווט, משחקים וקטגוריות',categories,createShelfIcon]]) {
    const section = example(root, title, true);
    section.classList.add('library-symbols');
    for (const name of names) {
      const tile = document.createElement('div');
      tile.className = 'library-symbol';
      const label = document.createElement('small');
      label.textContent = name;
      tile.append(render(name), label);
      section.append(tile);
    }
  }
}
