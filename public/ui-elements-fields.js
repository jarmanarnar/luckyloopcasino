import { renderAccountPage } from './account-pages.js';
import { createUiIcon } from './ui-icons.js';
import { getAppTemplate, createExample } from './ui-elements-source.js';

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function example(root, title, contentClass = '') {
  const preview = createExample(root, title);
  const content = node('div', contentClass);
  preview.append(content);
  return content;
}

function cloneField(template, selector, prefix) {
  const field = document.importNode(template.querySelector(selector), true);
  // Keep the live labels and ARIA relationships independent of other examples.
  for (const element of [field, ...field.querySelectorAll('*')]) {
    if (element.id) element.id = prefix + element.id;
    for (const attribute of ['for', 'aria-controls', 'aria-describedby']) {
      if (element.hasAttribute(attribute)) {
        element.setAttribute(attribute, element.getAttribute(attribute).split(/\s+/).map(id => prefix + id).join(' '));
      }
    }
  }
  for (const placeholder of field.querySelectorAll('svg[data-ui-icon]')) {
    const icon = createUiIcon(placeholder.dataset.uiIcon);
    icon.dataset.uiIcon = placeholder.dataset.uiIcon;
    placeholder.replaceWith(icon);
  }
  return field;
}

export async function mountFieldComponents(root) {
  const template = await getAppTemplate();
  root.replaceChildren();
  const catalog = example(root, 'שדה חיפוש');
  const search = cloneField(template, '#catalog-page-search-form', 'fields-');
  const query = search.querySelector('input');
  const clear = search.querySelector('button');
  search.addEventListener('submit', event => event.preventDefault());
  query.addEventListener('input', () => { clear.hidden = !query.value; });
  clear.addEventListener('click', () => {
    query.value = '';
    clear.hidden = true;
    query.focus();
  });
  catalog.append(search);

  const auth = example(root, 'אימייל וסיסמה', 'auth-form');
  const email = cloneField(template, 'label[for="auth-email"]', 'fields-');
  const password = cloneField(template, 'label[for="auth-password"]', 'fields-');
  const input = password.querySelector('input');
  const toggle = password.querySelector('button');
  email.querySelector('input').autocomplete = 'off';
  input.autocomplete = 'off';
  toggle.addEventListener('click', () => {
    const reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(reveal));
    toggle.setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
  });
  auth.append(email, password);

  const profile = example(root, 'שם תצוגה ומצבי שדה', 'profile-editor__fields feature-stack');
  const defaultName = cloneField(template, 'label[for="profile-editor-name"]', 'fields-');
  defaultName.querySelector('input').value = 'Demo Player';
  const focused = node('label', 'feature-field', 'Focus');
  const focusInput = node('input', 'feature-input');
  focusInput.dataset.state = 'focus';
  focusInput.value = 'Demo Player';
  focused.append(focusInput);
  const invalid = node('label', 'feature-field', 'Error');
  const invalidInput = node('input', 'feature-input');
  invalidInput.value = 'A';
  invalidInput.minLength = 2;
  const error = node('small', 'settings-account__error', 'Use at least 2 characters.');
  error.id = 'fields-display-name-error';
  invalidInput.setAttribute('aria-describedby', error.id);
  invalidInput.setAttribute('aria-invalid', 'true');
  invalidInput.addEventListener('input', () => {
    const valid = invalidInput.value.trim().length >= invalidInput.minLength;
    invalidInput.setAttribute('aria-invalid', String(!valid));
    error.hidden = valid;
  });
  invalid.append(invalidInput, error);
  profile.append(defaultName, focused, invalid);

  const phone = example(root, 'טלפון וקוד אימות במצב מושבת', 'feature-stack');
  phone.append(
    cloneField(template, 'label:has(#phone-verification-number)', 'fields-'),
    cloneField(template, 'label:has(#phone-verification-code)', 'fields-'),
  );

  const terms = example(root, 'אישור גיל ותנאים');
  const accepted = cloneField(template, '#auth-register-fields', 'fields-');
  accepted.hidden = false;
  const termsButton = accepted.querySelector('button');
  const details = accepted.querySelector('p');
  termsButton.addEventListener('click', () => {
    details.hidden = !details.hidden;
    termsButton.setAttribute('aria-expanded', String(!details.hidden));
  });
  terms.append(accepted);

  const support = example(root, 'בחירת נושא והודעה לתמיכה', 'support-page feature-stack');
  const supportPage = renderAccountPage('support', { node });
  support.append(...supportPage.querySelectorAll('form .feature-field'));
}
