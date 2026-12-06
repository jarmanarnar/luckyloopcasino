import { createSiteMenuItem } from './site-menu.js';
import { openGalleryOverlay } from './ui-elements-overlays.js';
import { mountRewardsControl } from './ui-elements-rewards-control.js';
import { createExample, describeExample } from './ui-elements-source.js';

const radiusToken = '--ui-control-radius';
const radiusDraft = 'copcoin-gallery-control-radius-v1';

function addRadiusEditor(preview, referenceControl) {
  const editor = document.createElement('div');
  editor.className = 'library-radius-editor';
  const caption = document.createElement('label');
  caption.textContent = 'רדיוס משותף';
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.id = 'library-control-radius';
  slider.min = '0';
  slider.max = '24';
  slider.step = '1';
  caption.htmlFor = slider.id;
  const value = document.createElement('output');
  value.htmlFor.add(slider.id);
  value.dir = 'ltr';
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'library-tool';
  reset.textContent = 'איפוס';
  editor.append(caption, slider, value, reset);
  preview.prepend(editor);

  const styles = document.documentElement.style;
  function readValue() {
    const pixels = Number.parseFloat(getComputedStyle(referenceControl).borderTopLeftRadius);
    slider.value = String(pixels);
    value.value = pixels + 'px';
  }
  try {
    const saved = localStorage.getItem(radiusDraft);
    if (saved !== null && /^\d+$/.test(saved) && Number(saved) <= Number(slider.max)) {
      styles.setProperty(radiusToken, saved + 'px');
    }
  } catch { /* Use the site defaults when storage is unavailable. */ }
  readValue();
  slider.addEventListener('input', () => {
    styles.setProperty(radiusToken, slider.value + 'px');
    value.value = slider.value + 'px';
    try { localStorage.setItem(radiusDraft, slider.value); } catch { /* The preview still works. */ }
  });
  reset.addEventListener('click', () => {
    styles.removeProperty(radiusToken);
    try { localStorage.removeItem(radiusDraft); } catch { /* Restore this page in either case. */ }
    readValue();
  });
}

function controlCell(samples, id, title) {
  const cell = document.createElement('section');
  cell.id = id;
  cell.className = 'library-control-cell';
  const heading = document.createElement('h4');
  heading.textContent = title;
  const demo = document.createElement('div');
  demo.className = 'library-control-demo';
  demo.lang = 'en';
  demo.dir = 'ltr';
  cell.append(heading, demo);
  samples.append(cell);
  return demo;
}

export function mountSharedControls(root, template) {
  const preview = createExample(root, 'כפתורים, תפריט ושדה טקסט', true);
  preview.parentElement.id = 'sample-corner-radii';
  preview.classList.add('library-control-workbench');
  preview.lang = 'he';
  preview.dir = 'rtl';
  const samples = document.createElement('div');
  samples.className = 'library-control-samples';
  preview.append(samples);

  for (const [mode, id, title] of [
    ['register', 'sample-primary-button', 'כפתור ראשי'],
    ['login', 'sample-secondary-button', 'כפתור משני'],
  ]) {
    const demo = controlCell(samples, id, title);
    demo.classList.add('guest-header-actions');
    const button = document.importNode(template.querySelector('#guest-header-actions [data-auth-open="' + mode + '"]'), true);
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', 'auth-dialog');
    button.addEventListener('click', () => openGalleryOverlay(mode, button));
    demo.append(button);
  }

  const rewards = controlCell(samples, 'sample-rewards-control', 'כפתור פרסים');
  mountRewardsControl(rewards, template);

  const menuCell = controlCell(samples, 'sample-menu-control', 'פריט בתפריט הצד');
  const menu = document.createElement('nav');
  menu.className = 'site-menu__navigation';
  menu.setAttribute('aria-label', 'Sidebar');
  for (const [icon, title] of [['lobby', 'Lobby'], ['providers', 'Providers']]) {
    const item = createSiteMenuItem(icon, title);
    if (!menu.children.length) item.setAttribute('aria-current', 'page');
    item.addEventListener('click', () => {
      menu.querySelector('[aria-current]')?.removeAttribute('aria-current');
      item.setAttribute('aria-current', 'page');
    });
    menu.append(item);
  }
  menuCell.append(menu);

  const fieldCell = controlCell(samples, 'sample-field-control', 'שדה טקסט');
  const field = document.importNode(template.querySelector('label[for="auth-email"]'), true);
  const input = field.querySelector('input');
  field.htmlFor = input.id = 'sample-control-email';
  input.autocomplete = 'off';
  fieldCell.append(field);

  addRadiusEditor(preview, samples.querySelector('.primary-button'));
  return describeExample(preview, 'השינוי נשמר בדפדפן לתצוגה מקדימה. ערך האתר מוגדר ב־theme.css.', [
    'theme.css', radiusToken, 'auth.css', 'primary-button.css', 'wallet-header.css', 'site-menu.css', 'input-fields.css',
  ]);
}
