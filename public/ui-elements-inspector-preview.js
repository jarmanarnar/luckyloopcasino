import { prepareInteractionStyles } from './ui-elements-interaction-states.js';

// Render an inert copy in its own styling/ID scope. Only the chosen subtree
// is copied. Shallow ancestors preserve descendant selectors and inheritance.
const sharedSheets = new WeakMap();

function applicationSheets(document) {
  return [...document.styleSheets].filter(sheet =>
    !sheet.disabled && !sheet.ownerNode?.matches('[data-gallery-draft-styles]') &&
    !/ui-elements-inspector/.test(sheet.href || ''));
}

function attachStyles(shadow) {
  const doc = shadow.ownerDocument;
  // Cache the state-aware version even if the first isolated preview is idle.
  prepareInteractionStyles(doc);
  for (const sheet of applicationSheets(doc)) {
    try {
      let copy = sharedSheets.get(sheet);
      if (!copy) {
        copy = new CSSStyleSheet({ baseURL: sheet.href || doc.baseURI });
        copy.replaceSync([...sheet.cssRules].map(rule => rule.cssText).join('\n'));
        sharedSheets.set(sheet, copy);
      }
      shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, copy];
    } catch {
      // Includes styles without CSSOM access and browsers without adopted sheets.
      if (sheet.href) {
        const link = doc.createElement('link');
        link.rel = 'stylesheet';
        link.href = sheet.href;
        shadow.append(link);
      } else if (sheet.ownerNode) shadow.append(sheet.ownerNode.cloneNode(true));
    }
  }
}

function important(element, name, value) {
  element.style.setProperty(name, value, 'important');
}

function clean(element) {
  // Shadow IDs keep SVG fragments and ID selectors local. Remove active HTML
  // behavior before attachment, including inline load handlers on images.
  for (const attribute of element.getAttributeNames()) {
    if (attribute.startsWith('on')) element.removeAttribute(attribute);
  }
  for (const attribute of ['autofocus', 'form', 'formaction', 'popover', 'popovertarget']) element.removeAttribute(attribute);
}

function clonePart(element) {
  const copy = element.cloneNode(true);
  for (const embedded of copy.querySelectorAll('script,style,link,iframe,object,embed,audio,video')) embedded.remove();
  for (const child of [copy, ...copy.querySelectorAll('*')]) clean(child);
  const fields = [...element.querySelectorAll('input,select,textarea')];
  const mirrors = [...copy.querySelectorAll('input,select,textarea')];
  if (element.matches('input,select,textarea')) { fields.unshift(element); mirrors.unshift(copy); }
  fields.forEach((field, index) => {
    if (field.type !== 'file') mirrors[index].value = field.value;
    if (field.matches('input')) mirrors[index].checked = field.checked;
  });
  return copy;
}

function makePath(source, stage) {
  const ancestors = [];
  for (let parent = source.parentElement; parent; parent = parent.parentElement) ancestors.push(parent);
  let wrapper = stage;
  for (const ancestor of ancestors.reverse()) {
    const copy = ancestor.cloneNode(false);
    clean(copy);
    copy.removeAttribute('hidden');
    copy.removeAttribute('inert');
    copy.removeAttribute('data-concealed');
    if (copy.localName === 'dialog' || copy.localName === 'details') copy.setAttribute('open', '');
    important(copy, 'display', 'contents');
    important(copy, 'visibility', 'visible');
    wrapper.append(copy);
    wrapper = copy;
  }
  return wrapper;
}

function pseudoPart(target, style) {
  const layer = target.element.ownerDocument.createElement('span');
  for (const name of style) {
    if (!name.startsWith('--') && name !== 'content') layer.style.setProperty(name, style.getPropertyValue(name));
  }
  // getComputedStyle serializes text content in quotes, including empty "".
  if (/^["']/.test(style.content)) layer.textContent = style.content.slice(1, -1);
  return layer;
}

function styleDrafts(document) {
  return [...document.querySelectorAll('style[data-gallery-draft-styles]')].flatMap(style =>
    [...(style.sheet?.cssRules || [])].map(rule => rule.cssText)).join('\n');
}

function placeOutline(outline, source) {
  const rect = source?.getBoundingClientRect();
  const visible = rect && rect.width > 0 && rect.height > 0 &&
    rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth &&
    source.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) !== false;
  outline.hidden = !visible;
  if (visible) {
    outline.style.width = rect.width + 'px';
    outline.style.height = rect.height + 'px';
    outline.style.transform = 'translate(' + rect.left + 'px, ' + rect.top + 'px)';
  }
}

export function createPartOutline() {
  const outline = document.createElement('div');
  outline.className = 'inspector-preview-outline';
  outline.setAttribute('aria-hidden', 'true');
  let source;
  let frame;
  function reposition() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      placeOutline(outline, source);
    });
  }
  function clear() {
    if (!source) return;
    cancelAnimationFrame(frame);
    frame = 0;
    source = null;
    document.removeEventListener('scroll', reposition, true);
    outline.remove();
  }
  function show(element) {
    if (!source) {
      document.body.append(outline);
      document.addEventListener('scroll', reposition, { capture: true, passive: true });
    }
    source = element;
    placeOutline(outline, source);
  }
  return { show, clear };
}

export function createPartPreview() {
  const element = document.createElement('figure');
  element.className = 'inspector-part-preview';
  const caption = document.createElement('figcaption');
  caption.className = 'inspector-preview-caption';
  const name = document.createElement('span');
  const scaleLabel = document.createElement('small');
  scaleLabel.dir = 'ltr';
  caption.append(name, scaleLabel);
  const canvas = document.createElement('div');
  canvas.className = 'inspector-preview-canvas';
  canvas.inert = true;
  canvas.setAttribute('aria-hidden', 'true');
  const shadow = canvas.attachShadow({ mode: 'open' });
  let stylesReady = false;
  const drafts = document.createElement('style');
  const scene = document.createElement('div');
  scene.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;display:flow-root;isolation:isolate;';
  const empty = document.createElement('span');
  empty.className = 'inspector-preview-empty';
  empty.textContent = 'אין לרכיב תוכן חזותי במצב הזה.';
  empty.hidden = true;
  shadow.append(drafts, scene);
  element.append(caption, canvas, empty);
  let selected;
  let sample;

  function fit() {
    if (!sample || !element.isConnected) return;
    scene.style.transform = 'none';
    const box = sample.getBoundingClientRect();
    const frame = canvas.getBoundingClientRect();
    const visible = box.width > 0 && box.height > 0 && frame.width > 0;
    empty.hidden = visible;
    if (!visible) { scaleLabel.textContent = ''; return; }
    const scale = Math.min(Math.max(1, Math.min(2, 36 / Math.max(box.width, box.height))),
      (frame.width - 28) / box.width, (frame.height - 28) / box.height);
    const origin = scene.getBoundingClientRect();
    const x = (canvas.clientWidth - box.width * scale) / 2 - (box.left - origin.left) * scale;
    const y = (canvas.clientHeight - box.height * scale) / 2 - (box.top - origin.top) * scale;
    scene.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
    scaleLabel.textContent = Math.round(scale * 100) + '%';
  }
  const resize = new ResizeObserver(fit);
  shadow.addEventListener('load', event => {
    if (event.target.localName === 'img' || event.target.localName === 'link') fit();
  }, true);
  function render(target) {
    if (!target) { clear(); return; }
    if (!stylesReady) {
      attachStyles(shadow);
      stylesReady = true;
    }
    if (!selected) resize.observe(canvas);
    selected = target;
    name.textContent = target.label;
    scene.replaceChildren();
    const css = styleDrafts(document);
    if (drafts.textContent !== css) drafts.textContent = css;
    const source = target.element;
    const style = getComputedStyle(source, target.pseudo || null);
    const wrapper = makePath(source, scene);
    sample = target.pseudo ? pseudoPart(target, style) : clonePart(source);
    sample.dataset.previewPart = '';
    sample.removeAttribute('hidden');
    if (sample.matches('dialog,details')) sample.setAttribute('open', '');
    wrapper.append(sample);
    const rendered = source.getClientRects().length > 0;
    const owner = getComputedStyle(source);
    // Give percentages a real containing block even for a hidden popup/pseudo.
    const closedSurface = source.closest('dialog:not([open]),[popover]:not(:popover-open)');
    const available = source.parentElement?.clientWidth ||
      Math.min(Math.max(canvas.clientWidth - 28, 1), closedSurface ? 420 : Infinity);
    scene.style.width = available + 'px';
    scene.style.height = (source.parentElement?.clientHeight || canvas.clientHeight) + 'px';
    // A fixed/absolute layer is previewed around its own origin, never the page.
    important(sample, 'position', 'relative');
    important(sample, 'inset', 'auto');
    important(sample, 'visibility', 'visible');
    important(sample, 'margin', '0');
    if (getComputedStyle(sample).display === 'none') important(sample, 'display', 'block');
    if (rendered || target.pseudo) {
      for (const key of ['width', 'height']) {
        let value = style.getPropertyValue(key);
        if (target.pseudo && (value === 'auto' || !value)) value = owner.getPropertyValue(key);
        if (value.endsWith('px') && value !== '0px') important(sample, key, value);
      }
    }
    if (target.token) {
      const value = style.getPropertyValue(target.token).trim();
      if (sample.type === 'color' && /^#[0-9a-f]{6}$/i.test(value)) sample.value = value;
    }
    fit();
  }
  function clear() {
    if (!selected) return;
    selected = sample = null;
    resize.disconnect();
    scene.replaceChildren();
  }
  return { element, render, clear };
}
