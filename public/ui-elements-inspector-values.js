import { matchingDesignRules } from './ui-elements-inspector-rules.js';

export function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export function disclosure(title, className) {
  const details = node('details', className);
  details.append(node('summary', '', title));
  return details;
}

function propertyRow(property, label, value) {
  const row = node('div');
  row.dataset.property = property;
  const name = node('dt', '', label);
  name.title = property;
  const result = node('dd');
  if (property.endsWith('color') && CSS.supports('color', value)) {
    const swatch = node('span', 'inspector-swatch');
    swatch.style.backgroundColor = value;
    result.append(swatch);
  }
  result.append(value || '—');
  row.append(name, result);
  return row;
}

export function allProperties(onRefresh) {
  const panel = disclosure('כל מאפייני ה־CSS', 'inspector-all');
  const label = node('label', 'inspector-filter', 'סינון לפי שם או ערך');
  const input = node('input');
  input.type = 'search';
  input.placeholder = 'border-radius';
  input.dir = 'auto';
  label.append(input);
  const list = node('dl', 'inspector-values');
  const empty = node('p', 'inspector-empty', 'לא נמצאו מאפיינים מתאימים.');
  panel.append(label, list, empty);
  input.addEventListener('input', onRefresh);
  function render(style) {
    const term = input.value.trim().toLowerCase();
    const rows = [];
    const names = new Set([...style, 'border', 'border-radius', 'padding', 'margin', 'background', 'font', 'gap']);
    for (const name of [...names].sort()) {
      const value = style.getPropertyValue(name).trim();
      if (!term || name.includes(term) || value.toLowerCase().includes(term)) rows.push(propertyRow(name, name, value));
    }
    list.replaceChildren(...rows);
    empty.hidden = !!rows.length;
  }
  return { panel, render };
}

export function renderRules(container, target) {
  const items = matchingDesignRules(target.element, target.pseudo).map(rule => {
    const item = node('div', 'inspector-rule');
    const selector = node('code', '', rule.selector);
    selector.dir = 'ltr';
    const status = rule.matches === true ? 'תואם כעת' : rule.matches === false ? 'מצב נוסף' : 'תלוי בגודל המיכל';
    const origin = [status, rule.projected && 'בהדמיית ריחוף', rule.source, rule.condition, rule.state].filter(Boolean).join(' · ');
    const caption = node('p', 'inspector-meta', origin);
    caption.dir = 'auto';
    const props = node('dl', 'inspector-values');
    for (const [name, value] of rule.declarations) props.append(propertyRow(name, name, value));
    item.append(selector, caption, props);
    return item;
  });
  container.replaceChildren(...(items.length ? items : [node('p', 'inspector-empty', 'לא נמצאו כללי רכיב מפורשים בגיליונות העיצוב של האתר.')]));
}
