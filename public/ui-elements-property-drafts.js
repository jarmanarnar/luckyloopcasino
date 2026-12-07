import { interactionCondition } from './ui-elements-interaction-states.js';

// Base drafts retain their original keys. Variants use a separator that cannot
// occur in a generated part key (its label is JSON-escaped).
const storageKey = 'copcoin.gallery.component-edits.v1';
const stateSeparator = '\u001f';
const drafts = new Map();
const savedStates = new Map();
const applied = new Map();
let sequence = 0;

function keyFor(target) {
  const state = target.interaction || 'default';
  return state === 'default' ? target.key : target.key + stateSeparator + state;
}

function indexState(key, present) {
  const separator = key.lastIndexOf(stateSeparator);
  if (separator === -1) return;
  const base = key.slice(0, separator);
  const state = key.slice(separator + 1);
  if (present) {
    if (!savedStates.has(base)) savedStates.set(base, new Set());
    savedStates.get(base).add(state);
  } else {
    const states = savedStates.get(base);
    states?.delete(state);
    if (!states?.size) savedStates.delete(base);
  }
}

try {
  const entries = JSON.parse(localStorage.getItem(storageKey) || '[]');
  for (const [key, values] of entries) {
    if (typeof key !== 'string' || !Array.isArray(values)) continue;
    const valid = values.filter(entry => Array.isArray(entry) && entry.length === 2 &&
      entry.every(part => typeof part === 'string') && CSS.supports(entry[0], entry[1]));
    if (valid.length) {
      drafts.set(key, new Map(valid));
      indexState(key, true);
    }
  }
} catch { /* Storage is optional for a live preview. */ }

function save(key, property) {
  try {
    // Merge the edited declaration with work saved from another gallery tab.
    let latest = new Map();
    try { latest = new Map(JSON.parse(localStorage.getItem(storageKey) || '[]')); } catch { /* Replace invalid storage. */ }
    if (property) {
      const values = new Map(latest.get(key));
      const value = drafts.get(key)?.get(property);
      values.delete(property);
      if (value !== undefined) values.set(property, value);
      if (values.size) latest.set(key, [...values]);
      else latest.delete(key);
    } else latest.delete(key);
    if (!latest.size) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, JSON.stringify([...latest]));
  } catch { /* Edits still apply in this tab. */ }
}

export function hasPartDrafts() { return drafts.size > 0; }
export function draftValues(target) { return target && drafts.get(keyFor(target)); }

function toggleBinding(el, attribute, id, enabled) {
  if (!el) return;
  const ids = new Set((el.getAttribute(attribute) || '').split(/\s+/).filter(Boolean));
  if (ids.has(id) === enabled) return;
  if (enabled) ids.add(id);
  else ids.delete(id);
  if (ids.size) el.setAttribute(attribute, [...ids].join(' '));
  else el.removeAttribute(attribute);
}

function bind(record, element, subject, condition) {
  if (record.element !== element) {
    toggleBinding(record.element, 'data-gallery-edits', record.id, false);
    toggleBinding(element, 'data-gallery-edits', record.id, true);
    record.element = element;
  }
  if (record.subject !== subject) {
    toggleBinding(record.subject, 'data-gallery-edit-owner', record.id, false);
    toggleBinding(subject, 'data-gallery-edit-owner', record.id, true);
    record.subject = subject;
  }
  if (!element) return;
  const part = '[data-gallery-edits~="' + record.id + '"]:not(#gallery-preview-specificity)';
  const owner = condition ? '[data-gallery-edit-owner~="' + record.id + '"]' + condition : '';
  let selector = part;
  if (owner) {
    if (subject === element) selector += owner;
    else if (element.contains(subject)) selector += ':has(' + owner + ')';
    else selector = owner + ' ' + part;
  }
  selector += record.pseudo;
  if (record.selector !== selector) {
    record.rule.selectorText = selector;
    record.selector = selector;
  }
}

function syncSwatch(target, value) {
  if (!target.token || !target.element.matches('input[type="color"]')) return;
  const input = target.element;
  const ctx = input.ownerDocument.createElement('canvas').getContext('2d');
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const rgba = [...ctx.getImageData(0, 0, 1, 1).data].map(n => n.toString(16).padStart(2, '0'));
  const hex = '#' + rgba.slice(0, 3).join('');
  const caption = (rgba[3] === 'ff' ? hex : hex + rgba[3]).toUpperCase();
  if (input.value !== hex) input.value = hex;
  const output = input.closest('label')?.querySelector('output');
  if (output && output.value !== caption) output.value = caption;
}

export function restorePartDraft(target) {
  applyDraft(target);
  // Also restore inactive variants. Their selectors can match a real hover or
  // keyboard focus before the designer opens the state picker.
  if (!target.interaction || target.interaction === 'default') {
    for (const interaction of savedStates.get(target.key) || []) applyDraft({ ...target, interaction });
  }
}

function applyDraft(target) {
  const key = keyFor(target);
  const edits = drafts.get(key);
  if (!edits?.size) return;
  const { element, pseudo = '', interaction } = target;
  const stateful = interaction && interaction !== 'default';
  const condition = stateful ? interactionCondition(target, interaction) : null;
  if (stateful && !condition) return;
  let record = applied.get(key);
  if (!record) {
    const id = 'part-' + ++sequence;
    const sheet = element.ownerDocument.createElement('style');
    sheet.dataset.galleryDraftStyles = '';
    element.ownerDocument.head.append(sheet);
    const suffix = pseudo === '::before' || pseudo === '::after' ? pseudo : '';
    sheet.sheet.insertRule(':not(*) {}');
    record = { id, sheet, rule: sheet.sheet.cssRules[0], pseudo: suffix };
    applied.set(key, record);
  }
  const rebound = record.element !== element;
  bind(record, element, condition?.subject, condition?.selector);
  if (record.values !== edits) {
    record.rule.style.cssText = '';
    for (const [name, value] of edits) record.rule.style.setProperty(name, value, 'important');
    record.values = edits;
    if (!stateful && target.token && edits.has(target.token)) syncSwatch(target, edits.get(target.token));
  } else if (rebound && !stateful && target.token && edits.has(target.token)) syncSwatch(target, edits.get(target.token));
}

export function editPart(target, name, value) {
  const previous = draftValues(target);
  if (previous?.get(name) === value && [...previous.keys()].at(-1) === name) return;
  const next = new Map(previous);
  // CSS shorthand and longhand declarations follow the user's last edit.
  next.delete(name);
  next.set(name, value);
  const key = keyFor(target);
  drafts.set(key, next);
  indexState(key, true);
  applyDraft(target);
  save(key, name);
}

export function resetPart(target, name) {
  const previous = draftValues(target);
  if (!previous) return;
  const key = keyFor(target);
  const next = new Map(previous);
  if (name) next.delete(name);
  else next.clear();
  if (next.size) {
    drafts.set(key, next);
    applyDraft(target);
  } else {
    const record = applied.get(key);
    if (record) {
      bind(record, null, null);
      record.sheet.remove();
      applied.delete(key);
    }
    drafts.delete(key);
    indexState(key, false);
  }
  if ((!target.interaction || target.interaction === 'default') && target.token && !next.has(target.token)) {
    syncSwatch(target, getComputedStyle(target.element).getPropertyValue(target.token).trim());
  }
  save(key, name);
}
