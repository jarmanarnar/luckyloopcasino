import { renderAccountPage } from './account-pages.js';
import { GAMES } from './catalog.js';
import { getCatalogPage } from './catalog-page-model.js';
import { bindPasswordToggle, bindSearchClear } from './field-actions.js';
import { initGlobalSearch } from './global-search.js';
import { createIdentityVerificationFields } from './identity-verification.js';
import { createUiIcon } from './ui-icons.js';
import { getAppTemplate, createExample, describeExample } from './ui-elements-source.js';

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
  const catalog = example(root, 'חיפוש בתוך הקטלוג');
  const search = cloneField(template, '#catalog-page-search-form', 'fields-');
  const query = search.querySelector('input');
  const clear = search.querySelector('button');
  const matches = node('output', 'feature-muted');
  function showMatches() {
    const text = query.value.trim();
    if (!text) {
      matches.textContent = '';
      return;
    }
    const count = getCatalogPage({ type: 'games', query: text }).games.length;
    matches.textContent = count === 1 ? '1 matching game' : count + ' matching games';
  }
  const syncClear = bindSearchClear(query, clear, showMatches);
  function updateMatches() {
    syncClear();
    showMatches();
  }
  query.addEventListener('input', event => {
    if (!event.isComposing) updateMatches();
  });
  query.addEventListener('compositionend', updateMatches);
  search.addEventListener('submit', event => {
    event.preventDefault();
    updateMatches();
  });
  catalog.append(search, matches);

  const fullscreen = example(root, 'חיפוש משחקים במסך מלא');
  const opener = cloneField(template, '#lobby-search-link', 'fields-');
  opener.hidden = false;
  opener.setAttribute('aria-controls', 'global-search-dialog');
  const selected = node('output', 'feature-muted');
  const overlay = initGlobalSearch({
    onClose: () => overlay.close(),
    onGame(id) {
      const game = GAMES.find(item => item.id === id);
      selected.textContent = game.title + ' · ' + game.providerName;
      overlay.close();
    },
  });
  opener.addEventListener('click', () => overlay.open({ trigger: opener }));
  fullscreen.append(opener, selected);

  const auth = example(root, 'אימייל וסיסמה', 'auth-form');
  const email = cloneField(template, 'label[for="auth-email"]', 'fields-');
  const password = cloneField(template, 'label[for="auth-password"]', 'fields-');
  const input = password.querySelector('input');
  const toggle = password.querySelector('button');
  email.querySelector('input').autocomplete = 'off';
  input.autocomplete = 'off';
  bindPasswordToggle(input, toggle);
  auth.append(email, password);

  const profile = example(root, 'שם תצוגה ומצבי שדה', 'profile-editor__fields feature-stack');
  const defaultName = cloneField(template, 'label[for="profile-editor-name"]', 'fields-');
  defaultName.querySelector('input').value = 'Demo Player';
  const invalid = node('label', 'feature-field', 'Error');
  const invalidInput = defaultName.querySelector('input').cloneNode();
  invalidInput.removeAttribute('id');
  invalidInput.removeAttribute('name');
  invalidInput.value = 'A';
  const error = node('small', 'settings-account__error', 'Use at least 2 characters.');
  error.id = 'fields-display-name-error';
  invalidInput.setAttribute('aria-describedby', error.id);
  invalidInput.setAttribute('aria-invalid', 'true');
  invalidInput.addEventListener('input', () => {
    const valid = invalidInput.value.trim().length >= invalidInput.minLength && invalidInput.validity.valid;
    invalidInput.setAttribute('aria-invalid', String(!valid));
    error.hidden = valid;
  });
  invalid.append(invalidInput, error);
  profile.append(defaultName, invalid);

  const phone = createExample(root, 'טלפון וקוד אימות');
  phone.parentElement.id = 'sample-verification-fields';
  const verification = node('div', 'feature-stack');
  const { contactField, codeField } = createIdentityVerificationFields(document, 'fields-identity-verification');
  const previewDisabled = [
    cloneField(template, 'label:has(#phone-verification-number)', 'fields-'),
    cloneField(template, 'label:has(#phone-verification-code)', 'fields-'),
  ];
  const state = node('label', 'library-field-state');
  state.dir = 'rtl';
  state.lang = 'he';
  const disabled = node('input');
  disabled.type = 'checkbox';
  state.append(disabled, 'הצגת שדות מושבתים');
  verification.append(contactField, codeField);
  disabled.addEventListener('change', () => {
    verification.replaceChildren(...(disabled.checked ? previewDisabled : [contactField, codeField]));
  });
  phone.append(verification, state);
  describeExample(phone, 'שדות ממסלול אימות הזהות. ההקלדה כאן משמשת לתצוגה מקדימה בלבד.', ['identity-verification.js', 'input-fields.css', 'phone-verification.css']);

  const support = createExample(root, 'בחירת נושא והודעה לתמיכה');
  support.parentElement.id = 'sample-support-fields';
  const supportFields = node('div', 'support-page feature-stack');
  const supportPage = renderAccountPage('support', { node });
  supportFields.append(...supportPage.querySelectorAll('form .feature-field'));
  support.append(supportFields);
  describeExample(support, 'בחירת נושא וכתיבת הודעה בעמוד Live Support.', ['account-pages.js', 'input-fields.css', 'feature-pages.css']);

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
}
