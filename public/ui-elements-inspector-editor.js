import { disclosure, node } from './ui-elements-inspector-values.js';
import { matchingDesignRules } from './ui-elements-inspector-rules.js';
import { designGroups, groupsFor, propertyKind } from './ui-elements-property-controls.js';
import { draftValues, editPart, resetPart, restorePartDraft } from './ui-elements-property-drafts.js';

export { hasPartDrafts, restorePartDraft } from './ui-elements-property-drafts.js';

let nextId = 0;
let colorContext;
const unitPattern = /^(-?(?:\d*\.)?\d+)(px|rem|em|%|vw|vh|ch)?$/;
const layerColors = /(?:rgba?|hsla?|color|lab|lch|oklab|oklch|hwb)\([^()]*\)|#[\da-f]{3,8}\b|\b(?:transparent|white|black)\b/gi;

function colorChannels(value) {
  if (!value || !CSS.supports('color', value)) return null;
  colorContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  colorContext.clearRect(0, 0, 1, 1);
  colorContext.fillStyle = value;
  colorContext.fillRect(0, 0, 1, 1);
  const [r, g, b, alpha] = colorContext.getImageData(0, 0, 1, 1).data;
  return { hex: '#' + [r, g, b].map(n => n.toString(16).padStart(2, '0')).join(''), alpha };
}

function toolButton(label, className) {
  const button = node('button', className, label);
  button.type = 'button';
  return button;
}

function choiceList(options, input) {
  const list = node('datalist');
  list.id = 'editor-list-' + ++nextId;
  for (const value of options) list.append(new Option(value, value));
  input.setAttribute('list', list.id);
  return list;
}

// A layer may contain several gradients or inset shadows. Replacing one color
// stop preserves the other layers, their positions, and the stop's opacity.
function layerTools(type, caption, change) {
  const tools = node('div', 'editor-layer-tools');
  const preset = toolButton(type === 'image' ? 'גרדיאנט' : 'צל רך', 'editor-preset');
  preset.addEventListener('click', () => change(type === 'image'
    ? 'linear-gradient(135deg, #204575, #873550)' : '0 4px 12px rgba(0, 0, 0, 0.35)'));
  const off = toolButton(type === 'image' ? 'רקע אחיד' : 'ללא צל', 'editor-preset');
  off.addEventListener('click', () => change('none'));
  const colors = node('div', 'editor-layer-colors');
  tools.append(colors, preset, off);
  let current, latest;
  function sync(value) {
    latest = value;
    if (value === current || colors.contains(document.activeElement)) return;
    current = value;
    colors.replaceChildren();
    const matches = [...value.matchAll(layerColors)];
    matches.forEach((match, index) => {
      const channels = colorChannels(match[0]);
      if (!channels) return;
      const swatch = node('input', 'editor-swatch');
      swatch.type = 'color';
      swatch.value = channels.hex;
      swatch.setAttribute('aria-label', caption + ' · צבע ' + (index + 1));
      swatch.title = swatch.getAttribute('aria-label');
      swatch.addEventListener('input', () => {
        const stop = [...latest.matchAll(layerColors)][index];
        if (!stop) return;
        const replacement = swatch.value + (channels.alpha < 255 ? channels.alpha.toString(16).padStart(2, '0') : '');
        change(latest.slice(0, stop.index) + replacement + latest.slice(stop.index + stop[0].length));
      });
      // Native pickers can remain open for several input events.
      swatch.addEventListener('change', () => { current = null; });
      colors.append(swatch);
    });
  }
  return { tools, sync };
}

function createProperty(spec, readTarget, refresh) {
  const [key, title, type] = spec;
  const row = node('div', 'editor-property');
  row.dataset.editProperty = key;
  const label = node('label', 'editor-caption', title);
  const input = node('input', 'editor-value');
  input.id = 'editor-value-' + ++nextId;
  label.htmlFor = input.id;
  label.title = key;
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.dir = 'ltr';
  const controls = node('div', 'editor-inputs');
  const reset = toolButton('איפוס', 'editor-reset');
  reset.setAttribute('aria-label', 'איפוס ' + title);
  const caption = node('div', 'editor-property-heading');
  caption.append(label, reset);
  controls.append(input);
  row.append(caption, controls);
  let swatch, unit, slider, layers;
  let reveal;
  const borderPart = key.match(/^border(?:-(top|right|bottom|left))?-(?:width|color)$/);
  if (key === 'background-color' || borderPart) {
    reveal = toolButton(borderPart ? 'הצגת מסגרת' : 'הצגת הצבע כרקע אחיד', 'editor-preset');
    reveal.hidden = true;
    row.append(reveal);
    reveal.addEventListener('click', () => {
      const target = readTarget();
      if (borderPart) {
        const edge = borderPart[1] ? 'border-' + borderPart[1] : 'border';
        editPart(target, edge + '-style', 'solid');
        const width = getComputedStyle(target.element, target.pseudo || null).getPropertyValue('border-' + (borderPart[1] || 'top') + '-width');
        if (width === '0px') editPart(target, edge + '-width', '1px');
      } else editPart(target, 'background-image', 'none');
      refresh();
    });
  }
  let observedValue;
  const setAndApply = value => {
    input.value = value;
    apply();
  };
  if (type === 'color') {
    swatch = node('input', 'editor-swatch');
    swatch.type = 'color';
    swatch.setAttribute('aria-label', 'בחירת ' + title);
    swatch.addEventListener('input', () => setAndApply(swatch.value));
    controls.prepend(swatch);
  }
  if (type === 'length') {
    unit = node('select', 'editor-unit');
    unit.setAttribute('aria-label', 'יחידה עבור ' + title);
    unit.dir = 'ltr';
    for (const name of ['px','rem','em','%','vw','vh','ch']) unit.add(new Option(name, name));
    unit.addEventListener('change', () => {
      const match = input.value.trim().match(unitPattern);
      if (match) setAndApply(match[1] + unit.value);
    });
    controls.append(unit);
  }
  if (type === 'opacity') {
    slider = node('input', 'editor-opacity');
    slider.type = 'range';
    slider.min = '0'; slider.max = '1'; slider.step = '0.01';
    slider.dir = 'ltr';
    slider.setAttribute('aria-label', title + ' במחוון');
    slider.addEventListener('input', () => setAndApply(slider.value));
    controls.prepend(slider);
  }
  if (Array.isArray(type)) row.append(choiceList(type, input));
  if (type === 'image' || type === 'shadow') {
    layers = layerTools(type, title, setAndApply);
    row.append(layers.tools);
  }

  function sync(style, force = false) {
    const target = readTarget();
    const draft = draftValues(target);
    const raw = draft?.get(key) ?? style.getPropertyValue(key).trim();
    reset.disabled = !draft?.has(key);
    row.toggleAttribute('data-edited', !reset.disabled);
    if (reveal) {
      const edge = 'border-' + (borderPart?.[1] || 'top');
      const covered = borderPart ? ['none','hidden'].includes(style.getPropertyValue(edge + '-style')) ||
        (key.endsWith('color') && style.getPropertyValue(edge + '-width') === '0px') : style.backgroundImage !== 'none';
      reveal.hidden = !covered || reset.disabled;
    }
    if (observedValue !== raw || force) {
      if (document.activeElement !== input || force) input.value = raw;
      if (swatch) swatch.value = colorChannels(style.getPropertyValue(key).trim())?.hex || '#000000';
      if (unit) {
        const match = raw.match(unitPattern);
        unit.disabled = !match;
        if (match) unit.value = match[2] || 'px';
      }
      if (slider) slider.value = parseFloat(style.opacity);
      observedValue = raw;
      if (force) input.removeAttribute('aria-invalid');
    }
    layers?.sync(raw);
  }
  function apply() {
    const target = readTarget();
    let value = input.value.trim();
    if (type === 'length' && /^-?(?:\d*\.)?\d+$/.test(value)) value += unit.value;
    let property = key;
    if (key.startsWith('--') && type === 'color') property = 'color';
    if (key.startsWith('--') && type === 'length') property = key.endsWith('radius') ? 'border-radius' : 'margin-left';
    if (!value || !CSS.supports(property, value)) {
      input.setAttribute('aria-invalid', 'true');
      return;
    }
    input.removeAttribute('aria-invalid');
    editPart(target, key, value);
    sync(getComputedStyle(target.element, target.pseudo || null));
    refresh();
  }
  input.addEventListener('input', apply);
  input.addEventListener('blur', () => {
    const target = readTarget();
    if (target) sync(getComputedStyle(target.element, target.pseudo || null), true);
  });
  reset.addEventListener('click', () => {
    const target = readTarget();
    resetPart(target, key);
    sync(getComputedStyle(target.element, target.pseudo || null), true);
    refresh();
  });
  return { row, sync };
}

function customEditor(readTarget, refresh) {
  const panel = disclosure('מאפיין CSS נוסף', 'inspector-group editor-advanced');
  const name = node('input', 'editor-property-name');
  const caption = node('label', 'editor-caption', 'שם המאפיין');
  name.dir = 'ltr';
  name.placeholder = 'letter-spacing';
  name.autocomplete = 'off';
  name.spellcheck = false;
  name.id = 'editor-custom-' + ++nextId;
  caption.htmlFor = name.id;
  let names = [], boundElement, boundPart, boundState;
  const list = choiceList([], name);
  const host = node('div');
  panel.append(caption, name, list, host);
  let current, field;
  function select(property) {
    const key = property.trim();
    if (current === key) return;
    current = key;
    field = null;
    host.replaceChildren();
    const valid = /^(?:--[\w-]+|-?[a-z][a-z\d-]*)$/.test(key) &&
      CSS.supports(key, 'initial') && (!key.startsWith('--') || names.includes(key));
    if (key && !valid) name.setAttribute('aria-invalid', 'true');
    else name.removeAttribute('aria-invalid');
    if (!valid) return;
    const known = designGroups.flatMap(([, specs]) => specs).find(([property]) => property === key);
    const currentValue = getComputedStyle(readTarget().element, readTarget().pseudo || null).getPropertyValue(key).trim();
    const isColor = key.endsWith('color') || (key.startsWith('--') && CSS.supports('color', currentValue));
    field = createProperty(known || [key, key, isColor ? 'color' : ''], readTarget, refresh);
    host.append(field.row);
    field.sync(getComputedStyle(readTarget().element, readTarget().pseudo || null));
  }
  function sync(style) {
    if (!panel.open) return;
    const target = readTarget();
    if (boundElement !== target.element || boundPart !== target.key || boundState !== target.interaction) {
      boundElement = target.element;
      boundPart = target.key;
      boundState = target.interaction;
      names = [...new Set([...style, ...designGroups.flatMap(([, specs]) => specs.map(([key]) => key))])].sort();
      list.replaceChildren(...names.map(value => new Option(value, value)));
      current = undefined;
      select(name.value);
    }
    field?.sync(style);
  }
  panel.addEventListener('toggle', () => {
    const target = readTarget();
    if (target && panel.open) sync(getComputedStyle(target.element, target.pseudo || null));
  });
  name.addEventListener('input', () => select(name.value));
  return { panel, sync };
}

const tokenLabels = {
  '--rewards-frame-width': 'עובי המסגרת', '--rewards-glow-start': 'צבע תחילת התאורה',
  '--rewards-glow-end': 'צבע סוף התאורה', '--rewards-shine-duration': 'משך מעבר הברק',
  '--rewards-orbit-animation': 'אנימציית המסגרת', '--rewards-label-display': 'תצוגת הכיתוב',
  '--shortcut-tonal': 'צבע הכפתור', '--shortcut-gradient-bottom': 'צבע תחתית הגרדיאנט',
  '--shortcut-lower-edge': 'צבע הקצה התחתון', '--touch-target': 'גודל אזור לחיצה',
};

function tokenEditor(readTarget, refresh) {
  const panel = disclosure('משתני העיצוב של החלק', 'inspector-group editor-variables');
  const grid = node('div', 'editor-grid');
  panel.append(grid);
  let boundElement, boundPart, boundState, fields = [];
  function sync(style) {
    const target = readTarget();
    panel.hidden = !!target.token;
    if (panel.hidden || !panel.open) return;
    if (boundElement !== target.element || boundPart !== target.key || boundState !== target.interaction) {
      boundElement = target.element;
      boundPart = target.key;
      boundState = target.interaction;
      const names = new Set();
      for (const rule of matchingDesignRules(target.element, target.pseudo)) {
        if (rule.matches === false) continue;
        for (const [key, value] of rule.declarations) {
          if (key.startsWith('--')) names.add(key);
          for (const match of value.matchAll(/var\(\s*(--[\w-]+)/g)) names.add(match[1]);
        }
      }
      fields = [...names].flatMap(key => {
        const value = style.getPropertyValue(key).trim();
        if (!value) return [];
        const type = CSS.supports('color', value) ? 'color' : /^-?[\d.]+(?:px|rem|em|%|ch|vw|vh)$/.test(value) ? 'length' : '';
        return [createProperty([key, tokenLabels[key] || key, type], readTarget, refresh)];
      });
      grid.replaceChildren(...fields.map(field => field.row));
      if (!fields.length) grid.append(node('p', 'inspector-meta', 'לחלק הזה אין משתני עיצוב מפורשים במצב הנוכחי.'));
    }
    for (const field of fields) field.sync(style);
  }
  panel.addEventListener('toggle', () => {
    const target = readTarget();
    boundElement = null;
    if (target && panel.open) sync(getComputedStyle(target.element, target.pseudo || null));
  });
  return { panel, sync };
}

export function exampleEditor(readTarget, refresh) {
  const panel = node('section', 'inspector-editor');
  const reset = toolButton('איפוס החלק', 'editor-reset-part');
  reset.dataset.reset = '';
  const header = node('div', 'editor-heading');
  header.append(node('h4', '', 'עריכת מאפיינים'), reset);
  const groups = node('div', 'editor-groups');
  const note = node('p', 'inspector-meta', 'השינויים נשמרים בדפדפן הזה לתצוגה מקדימה.');
  panel.append(header, groups, note);
  let previousKind, previousTarget;
  let fields = [];
  let advanced, variables;
  function sync() {
    const target = readTarget();
    panel.hidden = !target;
    if (!target) return;
    restorePartDraft(target);
    const resetLabel = target.interaction && target.interaction !== 'default' ? 'איפוס המצב' : 'איפוס החלק';
    if (reset.textContent !== resetLabel) reset.textContent = resetLabel;
    const samePart = previousTarget?.element === target.element && previousTarget?.key === target.key &&
      previousTarget?.pseudo === target.pseudo && previousTarget?.token === target.token;
    const kind = samePart ? previousKind : propertyKind(target);
    if (kind !== previousKind) {
      fields = [];
      groups.replaceChildren();
      groupsFor(target, kind).forEach(([title, properties], index) => {
        const group = disclosure(title, 'inspector-group editor-group');
        group.open = index === 0;
        const grid = node('div', 'editor-grid');
        for (const spec of properties) {
          const field = createProperty(spec, readTarget, refresh);
          fields.push(field);
          grid.append(field.row);
        }
        group.append(grid);
        groups.append(group);
      });
      variables = tokenEditor(readTarget, refresh);
      advanced = customEditor(readTarget, refresh);
      groups.append(variables.panel, advanced.panel);
      previousKind = kind;
    }
    previousTarget = target;
    const style = getComputedStyle(target.element, target.pseudo || null);
    for (const field of fields) field.sync(style);
    variables.sync(style);
    advanced.sync(style);
    reset.disabled = !draftValues(target)?.size;
  }
  reset.addEventListener('click', () => {
    resetPart(readTarget());
    sync();
    refresh();
  });
  return { panel, sync };
}
