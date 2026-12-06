import { createUiIcon, uiIconNames } from './ui-icons.js';
import { createShelfIcon } from './shelf-icons.js';
import { openGalleryOverlay } from './ui-elements-overlays.js';
import { mountSharedControls } from './ui-elements-shape.js';
import { getAppTemplate, createExample as example, describeExample } from './ui-elements-source.js';

export async function mountActions(root) {
  const template = await getAppTemplate();
  const details = mountSharedControls(root, template);
  mountPressSetting(details);

  const text = example(root, 'פעולת טקסט');
  text.parentElement.id = 'sample-text-action';
  const forgot = document.importNode(template.querySelector('#auth-forgot'), true);
  forgot.removeAttribute('id');
  forgot.addEventListener('click', () => {
    if (openGalleryOverlay('login', forgot)) document.querySelector('#auth-dialog #auth-forgot').click();
  });
  text.append(forgot);
  describeExample(text, 'שחזור גישה מתוך טופס ההתחברות.', ['auth.css', '.auth-text-button', '.auth-forgot']);

  const social = example(root, 'התחברות דרך ספק חיצוני');
  social.parentElement.id = 'sample-social-actions';
  const context = document.createElement('div');
  context.className = 'auth-dialog library-auth-context';
  const row = document.importNode(template.querySelector('#auth-dialog .auth-social-row'), true);
  row.addEventListener('click', event => {
    const action = event.target.closest('[data-auth-social]');
    if (action && openGalleryOverlay('login', action)) {
      document.querySelector('#auth-dialog [data-auth-social="' + action.dataset.authSocial + '"]').click();
    }
  });
  context.append(row);
  social.append(context);
  describeExample(social, 'Google ו־Facebook בחלון ההתחברות וההרשמה.', ['auth.css', '.auth-social']);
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

function mountPressSetting(details) {
  const group = document.createElement('div');
  group.className = 'library-action-settings library-scale';
  group.dir = 'rtl';
  group.lang = 'he';
  const caption = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'number';
  input.min = '0';
  input.max = '3';
  input.id = 'preview-tune-press';
  caption.htmlFor = input.id;
  caption.textContent = 'הזזת הכפתור הראשי בלחיצה (px)';
  input.value = '0';
  const styles = document.documentElement.style;
  if (Number.isInteger(draft.press) && draft.press >= 0 && draft.press <= 3) {
    input.value = String(draft.press);
    styles.setProperty('--primary-button-press-offset', input.value + 'px');
  }
  input.addEventListener('change', () => {
    if (input.value && input.validity.valid) {
      draft.press = input.valueAsNumber;
      styles.setProperty('--primary-button-press-offset', input.value + 'px');
    } else {
      input.value = '0';
      delete draft.press;
      styles.removeProperty('--primary-button-press-offset');
    }
    saveDraft();
  });
  group.append(caption, input);
  details.append(group);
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
  for (const [label, className] of [['Top Picks','game-shelf__title'],['Display name','feature-field'],['Email','ui-form-label'],['Forgot your password?','auth-text-button']]) {
    const row = document.createElement('div');
    row.className = 'library-type-row';
    const sample = document.createElement(className === 'ui-form-label' ? 'label' : 'span');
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
