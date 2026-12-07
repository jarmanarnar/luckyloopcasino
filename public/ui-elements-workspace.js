function link(id, title, className) {
  const a = document.createElement('a');
  a.className = className;
  a.href = '#' + id;
  a.textContent = title;
  return a;
}

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function normalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[-_־]/g, ' ').replace(/\s+/g, ' ').trim();
}

const previousLinks = {
  'close-title': 'buttons-title', 'context-title': 'account-title', 'lab-title': 'all',
  'sample-corner-radii': 'sample-primary-button',
};

export function startWorkspace(groups, sections, entries) {
  const nav = document.getElementById('library-nav');
  const links = document.getElementById('library-links');
  const search = document.getElementById('library-search');
  const clear = document.getElementById('library-search-clear');
  const toggle = document.getElementById('library-nav-toggle');
  const directory = document.getElementById('library-directory');
  const heading = document.getElementById('workspace-title');
  const path = document.querySelector('.workspace-path');
  const mobile = matchMedia('(max-width: 760px)');
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  const families = new Map();
  const openDirectoryFamilies = new Set();
  const allLink = link('all', 'כל הרכיבים', 'library-all-link');
  allLink.append(element('span', 'library-count', String(entries.length)));
  links.append(allLink);
  let active = null;

  for (const [groupName, definitions] of groups) {
    const group = element('div', 'library-nav-group');
    group.append(element('h2', '', groupName));
    links.append(group);
    for (const [id, title] of definitions) {
      const members = entries.filter(entry => entry.family === id);
      const family = element('div', 'library-nav-family');
      const familyLink = link(id, title, 'library-family-link');
      familyLink.append(element('span', 'library-count', String(members.length)));
      const children = element('div', 'library-item-links');
      children.id = 'items-' + id;
      familyLink.setAttribute('aria-controls', children.id);
      family.append(familyLink, children);
      group.append(family);

      const tile = element('section', 'directory-family');
      const titleBar = element('h2');
      const list = element('div', 'directory-items');
      list.id = 'directory-items-' + id;
      const disclosure = element('button', 'directory-family-toggle', title);
      disclosure.type = 'button';
      disclosure.append(element('span', 'library-count', String(members.length)));
      disclosure.setAttribute('aria-controls', list.id);
      disclosure.setAttribute('aria-expanded', 'false');
      disclosure.addEventListener('click', () => {
        const expanded = tile.toggleAttribute('data-expanded');
        disclosure.setAttribute('aria-expanded', String(expanded));
        if (expanded) openDirectoryFamilies.add(id);
        else openDirectoryFamilies.delete(id);
      });
      titleBar.append(link(id, title, 'directory-family-link'), disclosure);
      tile.append(titleBar, list);
      directory.append(tile);
      for (const entry of members) {
        entry.searchText = normalize([entry.keywords, title, sections.get(id).keywords].join(' '));
        entry.navLink = link(entry.id, entry.title, 'library-item-link');
        entry.directoryLink = link(entry.id, entry.title, 'directory-item-link');
        children.append(entry.navLink);
        list.append(entry.directoryLink);
      }
      families.set(id, { family, familyLink, children, tile, disclosure, members });
    }
  }

  function filterNavigation() {
    const terms = normalize(search.value).split(' ').filter(Boolean);
    let count = 0;
    for (const [id, family] of families) {
      let matches = 0;
      for (const entry of family.members) {
        const match = terms.every(term => entry.searchText.includes(term));
        entry.navLink.hidden = entry.directoryLink.hidden = !match;
        if (match) matches++;
        if (entry === active) entry.navLink.setAttribute('aria-current', 'page');
        else entry.navLink.removeAttribute('aria-current');
      }
      count += matches;
      const expanded = terms.length ? matches > 0 : id === active?.family;
      family.children.hidden = !expanded;
      family.familyLink.setAttribute('aria-expanded', String(expanded));
      family.familyLink.toggleAttribute('data-active', id === active?.family);
      family.family.hidden = family.tile.hidden = matches === 0;
      const directoryExpanded = terms.length ? matches > 0 : openDirectoryFamilies.has(id);
      family.tile.toggleAttribute('data-expanded', directoryExpanded);
      family.disclosure.setAttribute('aria-expanded', String(directoryExpanded));
    }
    for (const group of links.querySelectorAll('.library-nav-group')) group.hidden = !group.querySelector('.library-nav-family:not([hidden])');
    if (active) allLink.removeAttribute('aria-current');
    else allLink.setAttribute('aria-current', 'page');
    clear.hidden = terms.length === 0;
    document.getElementById('library-shortcut').hidden = !clear.hidden;
    nav.toggleAttribute('data-searching', !clear.hidden);
    document.getElementById('library-empty').hidden = count > 0;
    emptyDirectory.hidden = count > 0;
    document.getElementById('library-results').textContent = terms.length ? count + ' רכיבים בתוצאות החיפוש' : '';
  }
  const emptyDirectory = element('p', 'library-notice', 'לא נמצאו רכיבים מתאימים.');
  directory.append(emptyDirectory);

  function resolve(id) {
    id = previousLinks[id] || id;
    if (byId.has(id)) return byId.get(id);
    if (families.has(id)) {
      if (id === 'fields-title') return byId.get('sample-auth-fields');
      return families.get(id).members[0];
    }
    if (!id || id === 'all') return null;
    const target = document.getElementById(id);
    return target && entries.find(entry => entry.host.contains(target)) || null;
  }
  function renderLocation() {
    const next = resolve(location.hash.slice(1));
    if (active !== next) {
      if (active) {
        active.host.classList.remove('workspace-component');
        active.host.querySelector(':scope > .library-inspector').open = false;
        for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
        for (const popover of document.querySelectorAll('[popover]')) {
          if (popover.hidePopover && popover.matches(':popover-open')) popover.hidePopover();
        }
      }
      active = next;
    }
    for (const section of sections.values()) section.element.hidden = !active || !section.element.contains(active.card);
    for (const entry of entries) {
      entry.card.hidden = entry.card !== active?.card;
      if (entry.host !== entry.card) entry.host.hidden = entry !== active;
    }
    directory.hidden = !!active;
    document.getElementById('library-families').hidden = !active;
    heading.textContent = active?.title || 'כל הרכיבים';
    document.title = heading.textContent + ' · ספריית הרכיבים · COP COIN';
    if (active) {
      active.host.classList.add('workspace-component');
      active.host.querySelector(':scope > .library-inspector').open = true;
      path.replaceChildren(link('all', 'כל הרכיבים', 'workspace-up'), element('span', '', '‹'), link(active.family, sections.get(active.family).title, 'workspace-up'));
    } else {
      path.replaceChildren();
    }
    path.hidden = !active;
    heading.closest('header').hidden = false;
    filterNavigation();
  }
  function setMenu(open) {
    document.body.toggleAttribute('data-nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('span').textContent = open ? 'סגירה' : 'בחירת רכיב';
    if (open) nav.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
  }
  toggle.addEventListener('click', () => {
    const open = !document.body.hasAttribute('data-nav-open');
    setMenu(open);
    if (open) (nav.querySelector('[aria-current="page"]:not([hidden])') || search).focus({ preventScroll: true });
    else toggle.focus();
  });
  mobile.addEventListener('change', () => setMenu(false));
  function navigate(event) {
    const anchor = event.target.closest('a');
    if (!anchor?.matches('.library-brand, .library-family-link, .library-item-link, .library-all-link, .directory-item-link, .directory-family-link, .workspace-up')) return;
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!anchor.matches('.library-item-link, .directory-item-link')) search.value = '';
    if (location.hash !== anchor.hash) history.pushState(null, '', anchor.hash);
    setMenu(false);
    renderLocation();
    heading.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  document.addEventListener('click', navigate);
  window.addEventListener('hashchange', () => {
    setMenu(false);
    renderLocation();
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  search.addEventListener('input', filterNavigation);
  function clearSearch() {
    search.value = '';
    filterNavigation();
    search.focus();
  }
  clear.addEventListener('click', clearSearch);
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter' && search.value.trim()) {
      const result = links.querySelector('.library-item-link:not([hidden])');
      if (result) { event.preventDefault(); result.click(); }
    }
  });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape' && search.value && event.target === search) { event.preventDefault(); clearSearch(); }
    else if (event.key === 'Escape' && document.body.hasAttribute('data-nav-open')) { setMenu(false); toggle.focus(); }
    else if (event.key === '/' && !event.target.closest('input, textarea, select, [contenteditable="true"]')) {
      event.preventDefault();
      if (mobile.matches) setMenu(true);
      search.focus();
    }
  });
  renderLocation();
}
