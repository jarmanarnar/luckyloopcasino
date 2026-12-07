// Resolve the current preview every time: verification fields can be replaced,
// and a Rewards count is attached only when rewards are available.
function part(element, label, extra) {
  return element ? [{ label, element, ...extra }] : [];
}

function parts(root, entries) {
  return entries.flatMap(([selector, label]) => part(root.querySelector(selector), label));
}

function buttonParts(button, name) {
  if (button.matches('.header-rewards')) {
    return [
      ...part(button, 'כפתור הפרסים · Rewards'),
      ...parts(button, [
        ['.header-rewards__gift', 'אייקון המתנה'],
        ['.header-rewards__label', 'טקסט הכפתור · Rewards'],
        ['.header-rewards__count', 'תג ספירת הפרסים'],
        ['.header-rewards__light', 'תאורת המסגרת'],
      ]),
      ...part(button, 'המשטח בתוך המסגרת', { pseudo: '::before' }),
      ...part(button, 'הברק בתנועה', { pseudo: '::after' }),
    ];
  }
  const label = name || button.getAttribute('aria-label') || button.textContent.trim();
  return [
    ...part(button, label),
    ...parts(button, [
      [':scope > svg', label + ' · אייקון'],
      [':scope > .site-menu__shortcut-label, :scope > .site-menu__label', label + ' · טקסט'],
    ]),
  ];
}

function fieldParts(control) {
  const label = control.closest('label');
  const caption = label?.querySelector(':scope > span:first-child:not(.ui-field-shell)');
  const labelText = [...(label?.childNodes || [])].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
  const name = caption?.textContent.trim() || labelText?.textContent.trim() || control.getAttribute('aria-label') || control.placeholder;
  const shell = control.closest('.ui-field-shell');
  const controls = [
    ...part(shell || control, name),
    ...(shell ? part(control, name + ' · קלט') : []),
    ...part(caption || label, name + ' · תווית'),
  ];
  if (shell) controls.push(...parts(shell, [
    [':scope > svg', name + ' · אייקון'],
    ['.phone-verification__prefix', name + ' · קידומת'],
  ]));
  for (const action of shell?.querySelectorAll('button') || []) {
    controls.push(...part(action, action.getAttribute('aria-label')));
  }
  const description = control.getAttribute('aria-describedby');
  if (description) controls.push(...part(control.ownerDocument.getElementById(description), name + ' · הודעת שגיאה'));
  return controls;
}

function workbenchTargets(preview) {
  const demos = preview.matches('.library-control-demo') ? [preview] : preview.querySelectorAll('.library-control-demo');
  return [...demos].flatMap(demo => {
    const heading = demo.closest('.library-control-cell').querySelector('h4').textContent;
    const rewards = demo.querySelector('.header-rewards');
    if (rewards) {
      const panel = demo.querySelector('.library-rewards-panel');
      return [...buttonParts(rewards), ...rewardPanelParts(panel)];
    }
    const buttons = [...demo.querySelectorAll('button')];
    if (buttons.length) return buttons.flatMap(button => {
      const name = (buttons.length === 1 ? heading + ' · ' : '') + (button.getAttribute('aria-label') || button.textContent.trim());
      return buttonParts(button, name);
    });
    return [...demo.querySelectorAll('input')].flatMap(fieldParts);
  });
}

export function rewardPanelParts(panel) {
  if (!panel) return [];
  return [
    ...part(panel, 'פאנל הפרסים'),
    ...parts(panel, [
      ['header', 'כותרת הפאנל'], ['h2', 'טקסט הכותרת'], ['h2 .rewards-count', 'מונה בכותרת הפאנל'],
      ['.rewards-popover__close', 'כפתור סגירת הפאנל'], ['.reward-preview--wheel', 'שורת גלגל המזל'],
      ['.reward-preview__spin', 'כפתור הסיבוב'], ['.reward-preview__wheel', 'איור הגלגל'],
      ['.reward-preview--claim', 'שורת פרס'], ['.reward-preview--claim .reward-preview__icon', 'אייקון הפרס'],
      ['.reward-preview--claim .reward-preview__copy strong', 'שם הפרס'],
      ['.reward-preview--claim .reward-preview__status', 'תיאור הפרס'],
      ['.reward-preview--claim .reward-preview__action', 'פעולת הפרס'], ['.rewards-popover__more', 'הצגת פרסים נוספים'],
    ]),
  ];
}

function fieldTargets(preview) {
  const opener = preview.querySelector('.catalog-search-toggle');
  if (opener) {
    const dialog = opener.ownerDocument.getElementById(opener.getAttribute('aria-controls'));
    const targets = buttonParts(opener);
    if (dialog) targets.push(...part(dialog, 'חלון חיפוש'), ...parts(dialog, [
      ['.global-search__bar', 'סרגל החיפוש'],
      ['.ui-field-shell', 'מסגרת שדה החיפוש'],
      ['input[type="search"]', 'קלט חיפוש'],
      ['.catalog-search-clear', 'ניקוי החיפוש'],
      ['.global-search__close', 'סגירת החיפוש'],
      ['#global-search-provider-trigger', 'בחירת ספק'],
      ['#global-search-sort-trigger', 'מיון תוצאות'],
    ]));
    return targets;
  }
  const acceptance = preview.querySelector('.auth-accept');
  if (acceptance) return [
    ...part(acceptance, 'שורת אישור התנאים'),
    ...parts(preview, [
      ['.auth-accept input', 'תיבת סימון'],
      ['.auth-accept > span', 'טקסט האישור'],
      ['.auth-inline-link', 'פתיחת התנאים'],
      ['.auth-terms', 'נוסח התנאים'],
    ]),
  ];
  return [...preview.querySelectorAll('input:not([type="checkbox"]), select, textarea')].flatMap(fieldParts);
}

function foundationTargets(preview) {
  const swatches = preview.querySelectorAll('.library-swatch');
  if (swatches.length) return [...swatches].flatMap(tile => {
    const input = tile.querySelector('input[type="color"]');
    const label = [...tile.childNodes].find(node => node.nodeType === Node.TEXT_NODE);
    return part(input, label.textContent.trim(), { token: input.dataset.designToken });
  });
  return [
    ...[...preview.querySelectorAll('.library-type-row > :first-child')].flatMap(sample => part(sample, sample.textContent.trim())),
    ...[...preview.querySelectorAll('img')].flatMap(image => part(image, image.alt)),
  ];
}

export function basicTargets(preview) {
  const section = preview.closest('.library-section')?.getAttribute('aria-labelledby');
  switch (section) {
    case 'buttons-title': {
      if (preview.matches('.library-control-workbench, .library-control-cell, .library-control-demo')) return workbenchTargets(preview);
      return [...preview.querySelectorAll('button')].flatMap(button => buttonParts(button));
    }
    case 'fields-title':
      return fieldTargets(preview);
    case 'tabs-title':
      return [
        ...part(preview.querySelector('.ui-tabs'), 'מסגרת הטאבים'),
        ...[...preview.querySelectorAll('.ui-tabs > button')].flatMap(tab => part(tab, tab.textContent.trim())),
      ];
    case 'foundations-title':
      return foundationTargets(preview);
    case 'icons-title':
      return [...preview.querySelectorAll('.library-symbol')].flatMap(tile =>
        part(tile.querySelector('svg'), tile.querySelector('small').textContent));
    default:
      return [];
  }
}
