// Only the component gallery imports this module. Marking a sample never changes
// its checked/disabled properties, its ARIA state or the application's data.
const flag = 'data-gallery-interaction';
const mark = state => '[' + flag + '~="' + state + '"]';
const originalSelectors = new WeakMap();
const projections = new WeakSet();
const prepared = new WeakSet();
const markerOwners = new WeakMap();
const controlSelector = 'button,a[href],input,textarea,select,summary,[role="button"],[role="tab"],[role="option"],[role="switch"],[role="checkbox"],[role="radio"],[tabindex]';
const shellSelector = '.ui-field-shell,label,.redeem-amount-box,[role="search"]';
const selectionOwner = '[aria-selected],[aria-pressed],[aria-current],[role="option"],[role="tab"],.site-menu__item,.mobile-nav__item,[data-active]';
const tokenPattern = /:(?:focus-visible|focus-within|focus|hover|active|checked|enabled|disabled)(?![\w-])|\[(?:aria-(?:selected|pressed|checked|current|expanded|disabled|invalid)|data-(?:active|state)|disabled)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[\w-]+))?\]/gi;

function guarded(native, token, opposite, eligibility = '') {
  const guard = opposite ? mark(opposite) : '[' + flag + ']';
  return ':is(' + native + ':where(:not(' + guard + ')),' + mark(token) + (eligibility ? ':where(' + eligibility + ')' : '') + ')';
}

function replaceToken(original, projected) {
  const value = original.toLowerCase();
  if (value.startsWith(':')) {
    const token = value.slice(1);
    if (token === 'hover' && projected) return mark('hover');
    if (token === 'disabled') return guarded(original, 'disabled', 'enabled', 'button,input,select,textarea,fieldset,option,optgroup');
    if (token === 'enabled') return guarded(original, 'enabled', 'disabled', 'button,input,select,textarea,fieldset,option,optgroup');
    if (token === 'checked') return guarded(original, 'checked', 'unchecked', 'input,option');
    return guarded(original, token === 'focus-visible' ? 'focus' : token);
  }
  const [, attr, raw] = /^\[([\w-]+)(?:\s*=\s*([^\]]+))?\]$/.exec(value);
  const expected = raw?.replace(/^["']|["']$/g, '');
  if (attr === 'data-state') {
    const token = { hover: 'hover', pressed: 'active', focus: 'focus', disabled: 'disabled' }[expected];
    return token ? guarded(original, token) : original;
  }
  if (attr === 'disabled') return guarded(original, 'disabled', 'enabled', 'button,input,select,textarea');
  // Presence of aria-pressed/aria-selected denotes a toggle even when it is off.
  if (!expected && attr !== 'aria-current') return original;
  const pair = {
    'aria-checked': ['checked', 'unchecked'], 'aria-selected': ['selected', 'unselected'],
    'aria-pressed': ['selected', 'unselected'], 'aria-current': ['selected', 'unselected'],
    'data-active': ['selected', 'unselected'], 'aria-expanded': ['expanded', 'collapsed'],
    'aria-disabled': ['disabled', 'enabled'], 'aria-invalid': ['invalid', 'valid'],
  }[attr];
  if (!pair || (expected && !['true', 'false', 'page'].includes(expected))) return original;
  const [yes, no] = expected === 'false' ? pair.toReversed() : pair;
  let eligibility = '[' + attr + ']';
  if (attr === 'aria-current') eligibility += ',.site-menu__item,.mobile-nav__item';
  if (attr === 'aria-invalid') eligibility += ',input,textarea,select';
  return guarded(original, yes, no, eligibility);
}

export function previewStateSelector(selector) {
  return selector.replace(tokenPattern, match => replaceToken(match, false));
}

function selectorList(text) {
  const parts = [];
  let start = 0, depth = 0, quote = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\') i++;
    else if (quote) { if (c === quote) quote = ''; }
    else if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ',' && !depth) { parts.push(text.slice(start, i)); start = i + 1; }
  }
  parts.push(text.slice(start));
  return parts;
}

export function projectedHoverSelector(selector) {
  return selectorList(selector).filter(part => /:hover\b/.test(part))
    .map(part => part.replace(tokenPattern, match => replaceToken(match, true))).join(',');
}

export function originalInteractionSelector(rule) {
  return originalSelectors.get(rule) || rule.selectorText;
}

export function isInteractionProjection(rule) { return projections.has(rule); }

export function previewHoverMedia(media) {
  return media.replace(/\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/gi, '(min-width: 0px)');
}

function hoverProjection(rules) {
  const result = [];
  for (const rule of rules) {
    if (rule.selectorText && rule.style) {
      const selector = projectedHoverSelector(originalInteractionSelector(rule));
      if (selector) result.push(selector + '{' + rule.style.cssText + '}');
    } else if (rule.cssRules && /^(?:@media|@supports|@layer|@container)\b/.test(rule.cssText)) {
      const children = hoverProjection(rule.cssRules);
      if (children) result.push(rule.cssText.split('{', 1)[0] + '{' + children + '}');
    }
  }
  return result.join('\n');
}

function prepareRules(parent) {
  for (const rule of [...parent.cssRules]) {
    if (rule.selectorText && rule.style) {
      const original = rule.selectorText;
      const simulated = previewStateSelector(original);
      if (simulated !== original) {
        originalSelectors.set(rule, original);
        // Keeping the selector on the authored rule preserves its exact cascade
        // position, declarations, pseudo-elements and media/container conditions.
        rule.selectorText = simulated;
      }
    } else if (rule.styleSheet) {
      prepareSheet(rule.styleSheet);
    } else if (rule.cssRules && /^(?:@media|@supports|@layer|@container)\b/.test(rule.cssText)) {
      prepareRules(rule);
      if (rule.media) {
        const widened = previewHoverMedia(rule.conditionText);
        if (widened !== rule.conditionText) {
          const css = hoverProjection(rule.cssRules);
          if (css) {
            const index = [...parent.cssRules].indexOf(rule) + 1;
            parent.insertRule('@media ' + widened + '{' + css + '}', index);
            projections.add(parent.cssRules[index]);
            for (const child of parent.cssRules[index].cssRules) projections.add(child);
          }
        }
      }
    }
  }
}

function prepareSheet(sheet) {
  if (prepared.has(sheet) || !sheet.href) return;
  prepared.add(sheet);
  if (/\/(?:ui-elements[^/]*|theme-lab[^/]*)\.css$/.test(new URL(sheet.href).pathname)) return;
  try { prepareRules(sheet); } catch (error) {
    if (error.name !== 'SecurityError') throw error;
  }
}

export function prepareInteractionStyles(doc) {
  for (const sheet of doc.styleSheets) prepareSheet(sheet);
}

function ownerOf(el, scope) {
  const boundary = scope?.contains(el) ? scope : el.closest('dialog,[popover]');
  const within = (candidate) => candidate && (!boundary || boundary.contains(candidate));
  const control = el.closest(controlSelector);
  const shell = el.closest(shellSelector);
  if (within(control) && (!within(shell) || shell.contains(control))) return control;
  if (within(shell) && shell.querySelector('input,textarea,select')) return shell;
  return el;
}

function fieldOf(subject) {
  if (subject.matches('input,textarea,select')) return subject;
  if (subject.matches(shellSelector)) return subject.querySelector('input,textarea,select');
  return null;
}

const hoverOwners = '.game-card,.provider-card,.achievement-card,.achievement-award,.store-package,.reward-preview__details,.hero-banner,.lobby-promotions__trigger';
export function interactionStatesFor(target, scope) {
  const states = ['default'];
  if (!target?.element || target.token) return states;
  const subject = ownerOf(target.element, scope);
  const field = fieldOf(subject);
  const interactive = subject.matches(controlSelector) || Boolean(field);
  if (interactive || subject.matches(hoverOwners)) states.push('hover');
  if (interactive) states.push('active', 'focus');
  if (field || subject.matches('button,[aria-disabled],[role="button"],[role="tab"]')) states.push('disabled');
  if ((field || subject).matches(':disabled,[aria-disabled="true"]')) states.push('enabled');
  if (subject.matches(selectionOwner)) states.push('selected', 'unselected');
  if (field?.matches('input[type=checkbox],input[type=radio]') || subject.matches('[aria-checked]')) states.push('checked', 'unchecked');
  if (subject.matches('[aria-expanded],summary')) states.push('expanded', 'collapsed');
  if (field?.matches('input:not([type=checkbox],[type=radio],[type=button],[type=submit],[type=color]),textarea,select')) states.push('invalid');
  if ((field || subject).matches('[aria-invalid="true"]')) states.push('valid');
  return states;
}

const naturalConditions = {
  hover: ':hover', active: ':active', focus: ':focus-visible', disabled: ':is(:disabled,[aria-disabled="true"])',
  selected: ':is([aria-selected="true"],[aria-pressed="true"],[aria-current]:not([aria-current="false"]),[data-active="true"])',
  checked: ':is(:checked,[aria-checked="true"])', expanded: ':is([aria-expanded="true"],details[open]>summary)',
  invalid: '[aria-invalid="true"]',
};

export function interactionCondition(target, state, scope) {
  if (state === 'default' || !target?.element) return null;
  const subject = ownerOf(target.element, scope);
  const field = fieldOf(subject);
  const inverse = { unselected: 'selected', unchecked: 'checked', collapsed: 'expanded', valid: 'invalid', enabled: 'disabled' }[state];
  const positive = inverse || state;
  let natural = naturalConditions[positive];
  if (!natural) return null;
  if (field && field !== subject) {
    if (positive === 'focus') natural = ':focus-within';
    else if (['disabled','checked','invalid'].includes(positive)) natural = ':has(' + natural + ')';
  }
  if (inverse) natural = ':not(' + natural + ')';
  return { subject, selector: ':is(' + mark(state) + ',' + natural + ':where(:not([' + flag + '])))' };
}

export function createInteractionPreview() {
  const owner = Symbol();
  let marked = new Map();
  function sync(next) {
    for (const [element, value] of marked) {
      if (next.has(element) || markerOwners.get(element) !== owner) continue;
      if (element.getAttribute(flag) === value) element.removeAttribute(flag);
      markerOwners.delete(element);
    }
    for (const [element, value] of next) {
      markerOwners.set(element, owner);
      if (element.getAttribute(flag) !== value) element.setAttribute(flag, value);
    }
    marked = next;
  }
  function clear() { sync(new Map()); }
  function apply(target, scope, state = 'default') {
    const el = target?.element;
    if (!el || state === 'default') { clear(); return; }
    const subject = ownerOf(el, scope);
    prepareInteractionStyles(el.ownerDocument);
    const tokens = new Map();
    function add(element, ...names) {
      if (!element) return;
      if (!tokens.has(element)) tokens.set(element, new Set());
      names.forEach(name => tokens.get(element).add(name));
    }
    const field = fieldOf(subject);
    const actedOn = field || subject;
    const boundary = scope?.contains(el) ? scope : el.closest('dialog,[popover]') || subject;
    add(subject, state);
    add(actedOn, state);
    if (state === 'focus' || state === 'hover' || state === 'active') {
      add(actedOn, 'enabled');
      const start = state === 'focus' ? actedOn : el;
      for (let ancestor = start; ancestor && boundary.contains(ancestor); ancestor = ancestor.parentElement) {
        if (state === 'focus') add(ancestor, 'focus-within');
        else if (state === 'active') add(ancestor, 'active', 'hover');
        else add(ancestor, 'hover');
        if (ancestor === boundary) break;
      }
    }
    // Tabs/options have one selected peer. Keep the real selection and click
    // behaviour intact while depicting the requested choice within this group.
    if (state === 'selected') {
      const group = subject.closest('[role="tablist"],[role="listbox"],.ui-tabs,.site-menu__navigation,.site-menu,.mobile-nav,.catalog-categories');
      if (group && boundary.contains(group)) {
        for (const peer of group.querySelectorAll(selectionOwner)) {
          if (peer !== subject && peer.matches(naturalConditions.selected)) add(peer, 'unselected');
        }
      }
    }
    // Recompute membership when the site replaces a child or changes its selected
    // tab without remounting the parent. Write only differences to avoid feeding
    // the inspector's MutationObserver another identical render.
    sync(new Map([...tokens].map(([element, states]) => [element, [...states].join(' ')])));
  }
  return { apply, clear };
}
