import { createSiteMenuItem } from './site-menu.js';
import { mountRewardsControl } from './ui-elements-rewards-control.js';
import { createExample, describeExample } from './ui-elements-source.js';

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

export function mountControlExamples(root, template) {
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
    button.removeAttribute('aria-haspopup');
    button.removeAttribute('aria-controls');
    demo.append(button);
  }

  const rewards = controlCell(samples, 'sample-rewards-control', 'כפתור פרסים');
  mountRewardsControl(rewards, template);

  for (const [action, title] of [['buy', 'כפתור קנייה'], ['redeem', 'כפתור פדיון']]) {
    const demo = controlCell(samples, 'sample-' + action + '-control', title);
    demo.style.setProperty('--menu-control-size', 'var(--touch-target)');
    const button = document.importNode(template.querySelector('#menu-' + action), true);
    button.removeAttribute('id');
    button.disabled = false;
    button.removeAttribute('aria-haspopup');
    button.removeAttribute('aria-controls');
    demo.append(button);
  }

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

  describeExample(preview, 'ניתן לבחור רכיב או חלק ממנו ולערוך את המאפיינים שלו בתצוגה המקדימה.', [
    'theme.css', 'auth.css', 'primary-button.css', 'wallet-header.css', 'site-menu.css', 'input-fields.css',
  ]);
}
