import {
  isInteractionProjection, originalInteractionSelector, prepareInteractionStyles, previewHoverMedia,
  previewStateSelector, projectedHoverSelector,
} from './ui-elements-interaction-states.js';

// Application stylesheets are static after the gallery mounts. Match the selected
// element and its current state each time, but only parse each sheet once.
const stylesheetIndex = new WeakMap();
const dynamicState = /:(?:hover|active|focus-visible|focus-within|focus|disabled|enabled|checked|indeterminate|popover-open|modal|open|valid|invalid|user-invalid|user-valid|placeholder-shown)\b|\[(?:aria-(?:current|disabled|expanded|invalid|pressed|selected|checked)|data-(?:state|active)|disabled)\b[^\]]*\]/gi;
const gallerySelector = /\.(?:library-|component-(?:library|example|preview)\b|light-editor\b|lab-|surface-samples\b)/;

// A selector list can contain commas in :is() or quoted attributes. CSS
// declarations likewise can contain semicolons in URL functions or strings.
function splitTopLevel(text, delimiter) {
  const parts = [];
  let start = 0, depth = 0, quote = '';
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '\\') { i++; continue; }
    if (quote) {
      if (char === quote) quote = '';
    } else if (char === '"' || char === "'") quote = char;
    else if (char === '(' || char === '[' || char === '{') depth++;
    else if (char === ')' || char === ']' || char === '}') depth--;
    else if (char === delimiter && depth === 0) {
      parts.push(text.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(text.slice(start).trim());
  return parts.filter(Boolean);
}

function parseSelector(selector, supportsPreview) {
  if (gallerySelector.test(selector)) return null;
  const pseudo = selector.match(/::[\w-]+(?:\([^)]*\))?$/)?.[0] || '';
  const base = pseudo ? selector.slice(0, -pseudo.length).trimEnd() || '*' : selector;
  const states = base.match(dynamicState) || [];
  // Drop a negated state as a unit: replacing just :disabled in :not(:disabled)
  // would produce :not(*) and hide the rule in every state.
  const potential = states.length ? base.replace(/:not\(([^()]*)\)/gi, (whole, argument) => {
    const remainder = argument.replace(dynamicState, '').trim();
    return remainder === '' ? ':where(*)' : whole;
  }).replace(dynamicState, ':where(*)') : base;
  const projected = supportsPreview && states.includes(':hover') ? projectedHoverSelector(base) : '';
  const current = supportsPreview ? previewStateSelector(base) : base;
  return { selector, current, projected, potential, pseudo, state: [...new Set(states)].join(', ') };
}

function indexSheet(sheet) {
  if (stylesheetIndex.has(sheet)) return stylesheetIndex.get(sheet);
  const entries = [];
  function walk(rules, conditions) {
    for (const rule of rules) {
      if (isInteractionProjection(rule)) continue;
      if (rule.selectorText && rule.style) {
        const original = originalInteractionSelector(rule);
        const supportsPreview = original !== rule.selectorText;
        const selectors = splitTopLevel(original, ',').map(selector => parseSelector(selector, supportsPreview)).filter(Boolean);
        if (selectors.length) entries.push({ selectors, rule, conditions });
      } else if (rule.cssRules && !rule.name?.startsWith('--')) {
        // Ignore keyframes and other non-selector rule sets.
        const kind = rule.cssText.match(/^@(media|supports|container|layer)\b/i)?.[1];
        if (!kind) continue;
        const condition = rule.conditionText || rule.name || '';
        walk(rule.cssRules, [...conditions, { kind, condition }]);
      }
    }
  }
  try { walk(sheet.cssRules, []); } catch { /* Cross-origin CSS is not inspectable. */ }
  stylesheetIndex.set(sheet, entries);
  return entries;
}

function applies(conditions, view, projectHover = false) {
  let result = true;
  for (const {kind, condition} of conditions) {
    if (kind === 'media' && !view.matchMedia(projectHover ? previewHoverMedia(condition) : condition).matches) return false;
    if (kind === 'supports' && !view.CSS.supports(condition)) return false;
    // CSSOM has no per-element equivalent of matchMedia for container rules.
    if (kind === 'container') result = null;
  }
  return result;
}

function declarations(rule) {
  // Serializing the declaration block preserves authored shorthands with var()
  // (CSSStyleDeclaration's enumerated longhands can have an empty value).
  return splitTopLevel(rule.style.cssText, ';').map(declaration => {
    const colon = declaration.indexOf(':');
    return [declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim()];
  });
}

export function matchingDesignRules(element, pseudo = '') {
  const doc = element.ownerDocument;
  prepareInteractionStyles(doc);
  const result = [];
  for (const sheet of doc.styleSheets) {
    const source = sheet.href ? new URL(sheet.href).pathname.split('/').pop() : 'index.html';
    if (sheet.disabled || sheet.ownerNode?.hasAttribute('data-gallery-draft-styles') || source.startsWith('ui-elements') || source.includes('theme-lab')) continue;
    for (const { selectors, rule, conditions } of indexSheet(sheet)) {
      for (const entry of selectors) {
        if (entry.pseudo !== pseudo) continue;
        let current;
        try {
          current = element.matches(entry.current);
          if (!current && (!entry.state || !element.matches(entry.potential))) continue;
        } catch { continue; }
        let matches = current && applies(conditions, doc.defaultView);
        let projected = false;
        if (current && matches === false && entry.projected && element.matches(entry.projected)) {
          matches = applies(conditions, doc.defaultView, true);
          projected = matches !== false;
        }
        result.push({
          selector: entry.selector,
          source,
          declarations: declarations(rule),
          state: entry.state,
          condition: conditions.map(({kind, condition}) => '@' + kind + ' ' + condition).join(' · '),
          matches,
          projected,
        });
      }
    }
  }
  return result;
}
