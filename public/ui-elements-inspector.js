import { basicTargets } from './ui-elements-inspector-basics.js';
import { complexTargets } from './ui-elements-inspector-complex.js';
import { exampleEditor, hasPartDrafts, restorePartDraft } from './ui-elements-inspector-editor.js';
import { createPartOutline, createPartPreview } from './ui-elements-inspector-preview.js';
import { revealRewardsPart } from './ui-elements-rewards-control.js';
import { revealPlayerPart } from './ui-elements-extras.js';
import { allProperties, disclosure, node, renderRules } from './ui-elements-inspector-values.js';
import { createInteractionPreview, interactionStatesFor } from './ui-elements-interaction-states.js';

const interactionLabels = {
  default: 'ברירת מחדל', hover: 'ריחוף (Hover)', active: 'לחיצה (Pressed)', focus: 'פוקוס (Focus)',
  disabled: 'מושבת', selected: 'נבחר', checked: 'מסומן', expanded: 'מורחב',
  enabled: 'זמין', invalid: 'שגיאה', valid: 'תקין', unchecked: 'לא מסומן', unselected: 'לא נבחר', collapsed: 'סגור',
};

function targetsFor(scope, namespace) {
  let targets = [...basicTargets(scope), ...complexTargets(scope)];
  if (!targets.length) targets = [...scope.children].map(element => ({
    element, label: element.getAttribute('aria-label') || element.getAttribute('alt') || element.localName,
  }));
  const occurrences = new Map();
  return targets.map(target => {
    const { element, label, pseudo, token } = target;
    const local = scope.contains(element);
    const surface = element.closest('[popover], dialog, .library-rewards-panel');
    const owner = local ? namespace : surface?.id || namespace;
    const base = JSON.stringify([owner, element.id || label, pseudo || '', token || '']);
    const count = occurrences.get(base) || 0;
    occurrences.set(base, count + 1);
    return { ...target, key: base + ':' + count };
  });
}

function stateOf(element) {
  const attrs = ['aria-pressed', 'aria-selected', 'aria-expanded', 'aria-current', 'aria-invalid', 'type', 'required'];
  const values = attrs.filter(name => element.hasAttribute(name)).map(name => {
    const value = element.getAttribute(name);
    return value ? name + '=' + value : name;
  });
  if (element.matches(':disabled, [aria-disabled="true"]')) values.push('disabled');
  if (element.matches(':checked')) values.push('checked');
  for (const state of [':hover', ':focus-visible', ':focus-within', ':active']) if (element.matches(state)) values.push(state);
  return values.join(' · ');
}

function optionGroup(scope, target) {
  const el = target.element;
  if (el.closest('.library-rewards-panel')) return 'פאנל הפרסים';
  if (scope.matches('.library-control-demo') && el.closest('button')) {
    return el.matches('button') && !target.pseudo ? 'הכפתור' : 'חלקי הכפתור';
  }
  if (el.closest('.ui-tabs')) return 'טאבים';
  if (el.closest('dialog, [popover]')) return 'חלונות ופאנלים';
  if (scope.closest('[aria-labelledby="fields-title"]') && el.closest('label')) return target.label.split(' · ')[0];
  return 'רכיבים וחלקים';
}

function populateChoices(select, targets, scope) {
  const groups = new Map();
  targets.forEach((target, index) => {
    const title = optionGroup(scope, target);
    if (!groups.has(title)) {
      const group = node('optgroup');
      group.label = title;
      groups.set(title, group);
    }
    groups.get(title).append(new Option(target.label, String(index)));
  });
  if (groups.size === 1) select.replaceChildren(...groups.values().next().value.children);
  else select.replaceChildren(...groups.values());
}

function createInspector(host, scope, name) {
  const section = host.closest('.library-section').getAttribute('aria-labelledby');
  const namespace = host.id || section + '/' + name;
  const readTargets = () => targetsFor(scope, namespace);
  const stage = node('div', 'workspace-stage');
  const live = node('div', 'workspace-live');
  scope.before(stage);
  stage.append(live);
  live.append(scope);
  const notes = host.querySelector(':scope > .library-spec');
  if (notes) stage.append(notes);
  const panel = disclosure('מאפיינים', 'library-inspector');
  panel.lang = 'he';
  panel.dir = 'rtl';
  panel.firstChild.setAttribute('aria-label', 'מאפיינים · ' + name);
  host.append(panel);

  let restoreObserver;
  function restore() {
    if (hasPartDrafts()) readTargets().forEach(restorePartDraft);
  }
  function trackDrafts() {
    if (restoreObserver || !hasPartDrafts()) return;
    restore();
    restoreObserver = new MutationObserver(() => { if (!panel.open) restore(); });
    restoreObserver.observe(scope, { childList: true, subtree: true });
  }
  trackDrafts();

  // Most cards remain collapsed. Construct the controls and measure styles only on demand.
  let activate;
  panel.addEventListener('toggle', () => {
    if (panel.open && !activate) activate = buildInspector(panel, scope, stage, live, readTargets);
    activate?.(panel.open);
    if (!panel.open) trackDrafts();
  });
}

function buildInspector(panel, scope, stage, live, readTargets) {
  const body = node('div', 'inspector-body');
  const label = node('label', 'inspector-target');
  const select = node('select');
  label.append(node('span', '', 'חלק ברכיב'), select);
  const interactionLabel = node('label', 'inspector-interaction');
  const interactionSelect = node('select', 'inspector-interaction-select');
  interactionLabel.append(node('span', '', 'מצב'), interactionSelect);
  const previewState = createInteractionPreview();
  let interaction = 'default';
  let stateOptions = '';
  const pick = node('button', 'inspector-pick', 'בחירה מהדוגמה');
  pick.type = 'button';
  pick.setAttribute('aria-pressed', 'false');
  const toolbar = node('div', 'inspector-toolbar');
  toolbar.append(label, interactionLabel, pick);
  const meta = node('div', 'inspector-meta');
  const identity = node('code');
  const state = node('code', 'inspector-state');
  meta.append(identity, state);
  const mirror = createPartPreview();
  const outline = createPartOutline();
  mirror.element.hidden = true;
  const stageToolbar = node('div', 'workspace-stage-toolbar');
  const modes = node('div', 'workspace-stage-modes');
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', 'תצוגת הרכיב');
  for (const [mode, name] of [['whole', 'רכיב שלם'], ['part', 'חלק נבחר']]) {
    const button = node('button', '', name);
    button.type = 'button';
    button.dataset.stageMode = mode;
    modes.append(button);
  }
  const stageTitle = node('span', 'workspace-stage-title', 'תצוגה');
  stageToolbar.append(stageTitle, modes);
  stage.prepend(stageToolbar);
  live.after(mirror.element);
  const full = allProperties(schedule);
  const rules = disclosure('כללי העיצוב והמצבים בקוד', 'inspector-group');
  const declarations = node('div', 'inspector-rules');
  rules.append(declarations);
  let targets = [];
  let selected;
  let modePreference;
  let partChosen = false;
  const editor = exampleEditor(() => selected, schedule);
  const advanced = disclosure('פרטים טכניים', 'inspector-group inspector-advanced');
  advanced.append(meta, rules, full.panel);
  body.append(toolbar, editor.panel, advanced);
  panel.append(body);

  const observer = new MutationObserver(schedule);
  let frame;
  function schedule() {
    if (!panel.open || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (panel.open) render();
    });
  }
  function observe() {
    observer.disconnect();
    observer.observe(scope, { childList: true, attributes: true, subtree: true, characterData: true });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] });
    if (selected && !scope.contains(selected.element)) {
      observer.observe(selected.element.closest('dialog, [popover]') || selected.element, {
        childList: true, attributes: true, subtree: true, characterData: true,
      });
    }
  }
  function updateStage(target) {
    const el = target.element;
    const visibleHere = scope.contains(el) && !target.pseudo &&
      el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const isolated = modePreference ? modePreference === 'part' : partChosen && !visibleHere;
    modes.hidden = targets.length < 2 && visibleHere;
    for (const button of modes.children) {
      button.setAttribute('aria-pressed', String((button.dataset.stageMode === 'part') === isolated));
    }
    live.inert = isolated;
    live.toggleAttribute('data-concealed', isolated);
    mirror.element.hidden = !isolated;
    if (isolated) {
      outline.clear();
      mirror.render(target);
    } else {
      mirror.clear();
      if (partChosen && visibleHere) outline.show(el);
      else outline.clear();
    }
  }
  modes.addEventListener('click', event => {
    const button = event.target.closest('[data-stage-mode]');
    if (!button || !selected) return;
    togglePicking(false);
    modePreference = button.dataset.stageMode;
    updateStage(selected);
  });
  function render() {
    const next = readTargets();
    const same = (a, b) => a?.element === b?.element && a?.pseudo === b?.pseudo && a?.token === b?.token;
    // Preserve the selected part when an account change re-renders the sample.
    const current = next.find(target => same(target, selected)) ||
      next.find(target => target.label === selected?.label) || next[0];
    const changed = !same(current, selected);
    if (next.length !== targets.length || next.some((item, index) => item.key !== targets[index]?.key || item.label !== targets[index]?.label)) {
      populateChoices(select, next, scope);
    }
    targets = next;
    selected = current;
    if (hasPartDrafts()) next.forEach(restorePartDraft);
    select.value = String(next.indexOf(current));
    pick.hidden = next.length < 2;
    if (next.length === 0) {
      previewState.clear();
      body.hidden = true;
      return;
    }
    body.hidden = false;
    const available = interactionStatesFor(current, scope);
    if (!available.includes(interaction)) interaction = 'default';
    if (available.join(' ') !== stateOptions) {
      stateOptions = available.join(' ');
      interactionSelect.replaceChildren(...available.map(value => new Option(interactionLabels[value] || value, value)));
    }
    interactionSelect.value = interaction;
    interactionLabel.hidden = available.length <= 1;
    stageTitle.textContent = interaction === 'default' ? 'תצוגה' : 'תצוגה · ' + interactionLabels[interaction];
    selected.interaction = interaction;
    previewState.apply(selected, scope, interaction);
    const el = current.element;
    if (advanced.open) {
      identity.textContent = [el.localName, el.id && '#' + el.id, ...[...el.classList].map(c => '.' + c), current.pseudo].filter(Boolean).join('');
      state.textContent = [interaction === 'default' ? '' : interactionLabels[interaction], stateOf(el)].filter(Boolean).join(' · ');
      if (full.panel.open) full.render(getComputedStyle(el, current.pseudo || null));
      if (rules.open) renderRules(declarations, current);
    }
    updateStage(current);
    editor.sync();
    if (changed) observe();
  }
  function choose(target) {
    if (!target) return;
    togglePicking(false);
    partChosen = true;
    modePreference = undefined;
    selected = target;
    revealRewardsPart(target.element);
    revealPlayerPart(target.element);
    render();
    observe();
  }
  select.addEventListener('change', () => choose(targets[Number(select.value)]));
  interactionSelect.addEventListener('change', () => {
    togglePicking(false);
    interaction = interactionSelect.value;
    render();
  });
  for (const details of [advanced, rules, full.panel]) details.addEventListener('toggle', schedule);

  let picking = false;
  function togglePicking(enable) {
    picking = enable;
    pick.setAttribute('aria-pressed', String(enable));
    pick.textContent = enable ? 'ביטול בחירה' : 'בחירה מהדוגמה';
    scope.toggleAttribute('data-inspector-picking', enable);
  }
  pick.addEventListener('click', () => {
    togglePicking(!picking);
    if (picking) {
      modePreference = 'whole';
      updateStage(selected);
      scope.scrollIntoView({ block: 'nearest' });
    }
  });
  function pickPart(event) {
    if (!picking) return;
    for (const element of event.composedPath()) {
      if (element === scope) break;
      const target = targets.find(item => item.element === element && !item.pseudo);
      if (!target) continue;
      event.preventDefault();
      event.stopImmediatePropagation();
      togglePicking(false);
      choose(target);
      select.focus({ preventScroll: true });
      return;
    }
  }
  function cancelPick(event) {
    if (picking && event.key === 'Escape') { togglePicking(false); pick.focus(); }
  }

  const events = ['input', 'change', 'click', 'focusin', 'focusout', 'pointerover', 'pointerout', 'transitionend'];
  function onPreviewEvent(event) {
    if (scope.contains(event.target) || selected?.element.contains(event.target)) schedule();
  }
  return function activate(open) {
    if (open) {
      render();
      observe();
      window.addEventListener('resize', schedule);
      scope.addEventListener('click', pickPart, true);
      document.addEventListener('keydown', cancelPick);
      for (const type of events) document.addEventListener(type, onPreviewEvent, true);
    } else {
      observer.disconnect();
      previewState.clear();
      interaction = 'default';
      togglePicking(false);
      mirror.clear();
      outline.clear();
      mirror.element.hidden = true;
      live.inert = false;
      live.removeAttribute('data-concealed');
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener('resize', schedule);
      scope.removeEventListener('click', pickPart, true);
      document.removeEventListener('keydown', cancelPick);
      for (const type of events) document.removeEventListener(type, onPreviewEvent, true);
    }
  };
}

export function mountInspectors(root) {
  for (const preview of root.querySelectorAll('.component-example > .component-preview')) {
    const cells = preview.querySelectorAll('.library-control-cell');
    if (cells.length) {
      for (const cell of cells) createInspector(cell, cell.querySelector('.library-control-demo'), cell.querySelector('h4').textContent);
    } else {
      const card = preview.parentElement;
      createInspector(card, preview, card.querySelector('h3').textContent);
    }
  }
}
