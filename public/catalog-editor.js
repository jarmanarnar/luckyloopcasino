import { GAMES } from './catalog.js';
import { GAME_FAMILIES, getGamesForCategory, merchandising } from './collections.js';
import { createCatalogSearch } from './catalog-search.js';
import { canEditLocalCatalog } from './catalog-editor-access.js';

if (!canEditLocalCatalog(location.hostname)) {
  location.replace('./#/');
} else {
  startEditor().catch(error => {
    document.querySelector('#editor').hidden = false;
    document.querySelector('#rows').hidden = true;
    document.querySelector('#views').hidden = true;
    document.querySelector('#status').textContent = error.message || 'Could not load the catalog editor.';
  });
}

async function startEditor() {
  await merchandising.load();
  if (!merchandising.writable) throw new Error('This preview is read-only. Open the local demo server to edit its catalog.');
  const byId = id => document.getElementById(id);
  const games = new Map(GAMES.map(game => [game.id, game]));
  const families = new Map(GAME_FAMILIES.map(family => [family.id, family.title]));
  const form = byId('create-collection');
  const query = byId('query');
  let view = 'rows';
  const rankingScopes = [{ id: 'all', title: 'All games' }, ...GAME_FAMILIES];
  let rankingScope = 'all';
  let collectionId = 'top-picks';
  let saving = false;

  function currentView() {
    const name = location.hash.slice(1);
    return ['rows', 'featured', 'collections'].includes(name) ? name : 'rows';
  }

  function changeView(next) {
    view = next;
    query.value = '';
    form.hidden = true;
    byId('manage-collection').open = false;
    byId('status').textContent = '';
    render();
  }

  async function save(action, message) {
    if (saving) return;
    saving = true;
    byId('editor').setAttribute('aria-busy', 'true');
    byId('status').textContent = 'Saving…';
    try {
      await action();
      byId('status').textContent = message;
    } catch (error) {
      byId('status').textContent = error.message || 'Could not save your change. Try again.';
    } finally {
      saving = false;
      byId('editor').removeAttribute('aria-busy');
      render();
    }
  }

  function textElement(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function actionButton(label, symbol, action, disabled = false) {
    const button = textElement('button', symbol);
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.dataset.action = action;
    button.disabled = disabled;
    return button;
  }

  function listItem(id, title, subtitle, index, length) {
    const li = document.createElement('li');
    li.dataset.itemId = id;
    if (index !== undefined) li.append(textElement('span', String(index + 1), 'position'));
    const name = textElement('span', title, 'item-name');
    if (subtitle) name.append(textElement('small', subtitle));
    const actions = textElement('span', '', 'item-actions');
    if (index !== undefined) {
      actions.append(actionButton(`Move ${title} up`, '↑', 'up', index === 0),
        actionButton(`Move ${title} down`, '↓', 'down', index === length - 1));
    }
    li.append(name, actions);
    return li;
  }

  function rankIds(state, mode = view, id = mode === 'featured' ? rankingScope : collectionId) {
    if (mode === 'featured') return state.featured[id];
    const collection = state.collections.find(item => item.id === id);
    return collection?.kind === 'manual' ? collection.gameIds : null;
  }

  function renderMatches(state) {
    const selected = new Set(rankIds(state));
    const pool = view === 'featured' ? getGamesForCategory(rankingScope) : GAMES;
    const search = createCatalogSearch(query.value);
    const matches = [];
    for (const game of pool) {
      if (selected.has(game.id)) continue;
      const score = search.score(game);
      if (score !== null) matches.push({ game, score });
    }
    matches.sort((a, b) => a.score - b.score || a.game.title.localeCompare(b.game.title));
    byId('matches').replaceChildren(...matches.slice(0, 10).map(({ game }) => {
      const li = listItem(game.id, game.title, game.providerName);
      li.lastElementChild.append(actionButton(`Add ${game.title}`, 'Add', 'add'));
      return li;
    }));
    byId('match-note').textContent = matches.length > 10 ? `Showing 10 of ${matches.length.toLocaleString()} games. Refine your search for more.`
      : matches.length ? '' : 'No matching games available to add.';
  }

  function render() {
    const state = merchandising.read();
    const active = document.activeElement;
    const activeList = active.closest('.editor-list')?.id;
    const activeItem = active.closest('[data-item-id]')?.dataset.itemId;
    const activeAction = active.dataset.action;
    const rows = view === 'rows';
    const featured = view === 'featured';
    byId('views').querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
    byId('rows').hidden = !rows;
    byId('games').hidden = rows;
    if (rows) {
      const titles = new Map([...families, ...state.collections.map(item => [item.id, item.title]),
        ['popular', 'Popular'], ['providers', 'Game Providers']]);
      byId('row-list').replaceChildren(...state.rows.map((row, index) => {
        const title = titles.get(row.id) || row.id;
        const li = listItem(row.id, title, '', index, state.rows.length);
        const label = document.createElement('label');
        label.className = 'visibility';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = row.visible;
        checkbox.dataset.action = 'visible';
        checkbox.setAttribute('aria-label', `Show ${title} on the home page`);
        label.append(checkbox, ' Show');
        li.insertBefore(label, li.lastElementChild);
        return li;
      }));
    } else {
      const choices = featured ? rankingScopes : state.collections;
      if (!featured && !choices.some(item => item.id === collectionId)) collectionId = choices[0]?.id;
      const scope = byId('scope');
      scope.replaceChildren(...choices.map(item => new Option(item.title, item.id)));
      scope.value = featured ? rankingScope : collectionId;
      byId('game-heading').textContent = featured ? 'Recommended games' : 'Collections';
      byId('scope-label').textContent = featured ? 'Page' : 'Collection';
      byId('new-collection').hidden = featured;
      const collection = featured ? null : choices.find(item => item.id === collectionId);
      const ids = rankIds(state);
      byId('scope-note').textContent = featured ? 'Choose which games appear first on this page when sorted by Recommended.'
        : ids ? 'Choose the games in this collection and their display order.' : 'This collection updates automatically.';
      byId('game-lists').hidden = !ids;
      byId('manage-collection').hidden = !collection || collection.builtin;
      if (collection && document.activeElement !== byId('rename').elements.title) byId('rename').elements.title.value = collection.title;
      if (ids) {
        byId('rank-heading').textContent = featured ? 'Recommended order' : 'Collection order';
        byId('ranked').replaceChildren(...ids.map((id, index) => {
          const game = games.get(id);
          const title = game?.title || id;
          const li = listItem(id, title, game?.providerName, index, ids.length);
          li.lastElementChild.append(actionButton(`Remove ${title}`, '×', 'remove'));
          return li;
        }));
        byId('empty-ranked').textContent = ids.length ? '' : featured ? 'No games pinned.' : 'No games in this collection.';
        renderMatches(state);
      }
    }
    if (activeList && activeItem && !active.isConnected) {
      const li = byId(activeList).querySelector(`[data-item-id="${CSS.escape(activeItem)}"]`);
      const control = li?.querySelector(`[data-action="${activeAction}"]:enabled`) || li?.querySelector('button:enabled');
      (control || (activeList === 'row-list' ? byId('rows') : query)).focus({ preventScroll: true });
    }
  }

  function moveItem(items, index, action) {
    const next = index + (action === 'up' ? -1 : 1);
    if (index < 0 || next < 0 || next >= items.length) return;
    [items[index], items[next]] = [items[next], items[index]];
  }

  byId('views').addEventListener('click', event => {
    const next = event.target.closest('[data-view]')?.dataset.view;
    if (next && !saving && next !== view) location.hash = next;
  });
  window.addEventListener('hashchange', () => changeView(currentView()));
  byId('scope').addEventListener('change', event => {
    if (saving) { render(); return; }
    if (view === 'featured') rankingScope = event.target.value;
    else collectionId = event.target.value;
    changeView(view);
  });
  query.addEventListener('input', () => renderMatches(merchandising.read()));
  byId('editor').addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (!control) return;
    const id = control.closest('li').dataset.itemId;
    const action = control.dataset.action;
    const visible = control.checked;
    const mode = view;
    const scopeId = mode === 'featured' ? rankingScope : collectionId;
    if (saving) { render(); return; }
    save(() => merchandising.update(state => {
      if (mode === 'rows') {
        const index = state.rows.findIndex(row => row.id === id);
        if (index < 0) return;
        if (action === 'visible') state.rows[index].visible = visible;
        else moveItem(state.rows, index, action);
      } else {
        const ids = rankIds(state, mode, scopeId);
        if (!ids) throw new Error('This collection is no longer available.');
        const index = ids.indexOf(id);
        if (action === 'add' && index === -1) ids.push(id);
        if (action === 'remove' && index !== -1) ids.splice(index, 1);
        if (action === 'up' || action === 'down') moveItem(ids, index, action);
      }
    }), 'Changes saved.');
  });
  byId('new-collection').addEventListener('click', () => {
    form.hidden = false;
    form.elements.title.focus();
  });
  byId('cancel-create').addEventListener('click', () => {
    form.hidden = true;
    form.reset();
    byId('new-collection').focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const title = form.elements.title.value.trim();
    if (!title) { form.elements.title.focus(); return; }
    save(async () => {
      collectionId = await merchandising.createCollection(title);
      form.reset();
      form.hidden = true;
      query.value = '';
      byId('scope').focus();
    }, 'Collection created.');
  });
  byId('rename').addEventListener('submit', event => {
    event.preventDefault();
    const title = event.currentTarget.elements.title.value.trim();
    if (!title) return;
    const selectedId = collectionId;
    save(() => merchandising.update(state => {
      const item = state.collections.find(item => item.id === selectedId && !item.builtin);
      if (!item) throw new Error('This collection is no longer available.');
      item.title = title;
    }), 'Collection renamed.');
  });
  byId('delete-collection').addEventListener('click', () => {
    const item = merchandising.read().collections.find(item => item.id === collectionId);
    if (!item || item.builtin || !window.confirm(`Delete the “${item.title}” collection?`)) return;
    save(() => merchandising.update(state => {
      state.collections = state.collections.filter(collection => collection.id !== item.id);
      state.rows = state.rows.filter(row => row.id !== item.id);
    }), 'Collection deleted.');
  });
  merchandising.subscribe(render);
  changeView(currentView());
  byId('editor').hidden = false;
}
