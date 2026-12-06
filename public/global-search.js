import { gameCard } from './catalog-game-card.js';
import { getCatalogPage, PAGE_SIZE } from './catalog-page-model.js';
import { catalogSortLabels, enhanceCatalogSelect } from './catalog-select.js';
import { GAME_FAMILIES } from './collections.js';
import { createUiIcon } from './ui-icons.js';

function sameCriteria(a, b) {
  return a && a.query === b.query && a.gameTypeId === b.gameTypeId && a.providerId === b.providerId && a.sort === b.sort;
}

export function initGlobalSearch({ onClose, onGame, onChange }) {
  const dialog = document.createElement('dialog');
  dialog.id = 'global-search-dialog';
  dialog.className = 'global-search';
  dialog.lang = 'en';
  dialog.dir = 'ltr';
  dialog.setAttribute('aria-label', 'Search all games');
  dialog.innerHTML = `
    <div class="global-search__bar">
      <form class="catalog-page-search" role="search">
        <input id="global-search-input" type="search" aria-label="Search all games" placeholder="Search all games"
          autocomplete="off" enterkeyhint="search">
        <button class="catalog-search-clear" type="button" aria-label="Clear search" hidden></button>
      </form>
      <button class="global-search__close dialog-close icon-button" type="button" aria-label="Close search"></button>
    </div>
    <div class="global-search__body">
      <div class="global-search__content">
        <div class="global-search__heading">
          <h2>Games</h2>
          <span role="status" aria-atomic="true"></span>
        </div>
        <div class="global-search__filters">
          <div class="global-search__types" role="group" aria-label="Game type"></div>
          <div class="global-search__selects">
            <div class="catalog-page-filter">
              <span class="visually-hidden" id="global-search-provider-label">Provider</span>
              <select id="global-search-provider" aria-label="Game provider"></select>
            </div>
            <div class="catalog-page-filter">
              <span class="visually-hidden" id="global-search-sort-label">Sort by</span>
              <select id="global-search-sort" aria-label="Sort games"></select>
            </div>
          </div>
        </div>
        <ul class="global-search__games" id="global-search-results" aria-label="Games"></ul>
        <button class="global-search__reset text-control" type="button" hidden>Clear filters</button>
        <button class="global-search__more text-control" type="button" aria-controls="global-search-results" hidden>Show more</button>
      </div>
    </div>`;
  const scrollBody = dialog.querySelector('.global-search__body');
  const input = dialog.querySelector('input');
  const form = dialog.querySelector('form');
  const clear = form.querySelector('button');
  const closeButton = dialog.querySelector('.global-search__close');
  const status = dialog.querySelector('[role="status"]');
  const typeGroup = dialog.querySelector('.global-search__types');
  const providerSelect = dialog.querySelector('#global-search-provider');
  const sortSelect = dialog.querySelector('#global-search-sort');
  const reset = dialog.querySelector('.global-search__reset');
  const results = dialog.querySelector('ul');
  const more = dialog.querySelector('.global-search__more');
  form.prepend(createUiIcon('search'));
  clear.append(createUiIcon('close'));
  closeButton.append(createUiIcon('close'));
  document.body.append(dialog);
  const providerMenu = enhanceCatalogSelect(providerSelect);
  const sortMenu = enhanceCatalogSelect(sortSelect);
  const typeButtons = [{ id: '', title: 'All games' }, ...GAME_FAMILIES].map(({ id, title }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.gameType = id;
    button.textContent = title;
    button.setAttribute('aria-controls', results.id);
    typeGroup.append(button);
    return button;
  });

  let trigger = null;
  let games = [];
  let criteria = null;
  let returnCard = null;
  let resultScroll = 0;
  function appendCards() {
    const start = results.childElementCount;
    const cards = games.slice(start, start + PAGE_SIZE).map((game, index) =>
      gameCard(game, 'global-search', { eager: start === 0 && index < 3 }));
    results.append(...cards);
    more.hidden = results.childElementCount >= games.length;
    return cards;
  }
  function render(next) {
    const model = getCatalogPage({ type: 'search', ...next });
    criteria = { ...next, sort: model.allowedSorts.includes(next.sort) ? next.sort : '' };
    games = model.games;
    const availableTypes = new Set(model.gameTypeFacets.map(facet => facet.id));
    for (const button of typeButtons) {
      const id = button.dataset.gameType;
      button.hidden = Boolean(id && !availableTypes.has(id));
      button.setAttribute('aria-pressed', String(id === criteria.gameTypeId));
    }
    providerSelect.replaceChildren(new Option('All providers', ''),
      ...model.providerFacets.map(({ id, name }) => new Option(name, id)));
    providerSelect.value = criteria.providerId;
    providerSelect.disabled = !criteria.providerId && !model.providerFacets.length;
    providerMenu.refresh();
    sortSelect.replaceChildren(...model.allowedSorts.map(id => new Option(catalogSortLabels[id], id)));
    sortSelect.value = model.sort;
    sortMenu.refresh();
    results.replaceChildren();
    appendCards();
    reset.hidden = Boolean(games.length || !(criteria.gameTypeId || criteria.providerId));
    status.textContent = games.length ? '' : 'No matching games.';
    scrollBody.scrollTop = 0;
  }
  function update(changes) {
    const next = { ...criteria, ...changes };
    if (sameCriteria(criteria, next)) return;
    render(next);
    onChange?.(criteria);
  }
  function updateQuery() {
    clear.hidden = !input.value;
    update({ query: input.value.trim() });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateQuery();
  });
  input.addEventListener('input', event => { if (!event.isComposing) updateQuery(); });
  input.addEventListener('compositionend', updateQuery);
  typeGroup.addEventListener('click', event => {
    const button = event.target.closest('button[data-game-type]');
    if (button) update({ gameTypeId: button.dataset.gameType });
  });
  providerSelect.addEventListener('change', () => update({ providerId: providerSelect.value }));
  sortSelect.addEventListener('change', () => update({ sort: sortSelect.value }));
  reset.addEventListener('click', () => {
    update({ gameTypeId: '', providerId: '' });
    input.focus({ preventScroll: true });
  });
  clear.addEventListener('click', () => {
    input.value = '';
    updateQuery();
    input.focus({ preventScroll: true });
  });
  closeButton.addEventListener('click', onClose);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    onClose();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  });
  more.addEventListener('click', () => {
    const cards = appendCards();
    cards[0]?.firstElementChild.focus();
  });
  results.addEventListener('click', event => {
    const card = event.target.closest('button[data-game]');
    if (!card) return;
    returnCard = card;
    resultScroll = scrollBody.scrollTop;
    onGame(card.dataset.game, card);
  });
  return {
    isOpen: () => dialog.open,
    open({ query = '', gameTypeId = '', providerId = '', sort = '', trigger: opener } = {}) {
      const next = { query, gameTypeId, providerId, sort };
      if (dialog.open) {
        if (!sameCriteria(criteria, next)) {
          input.value = query;
          clear.hidden = !query;
          render(next);
        }
        return;
      }
      if (opener) {
        trigger = opener;
        returnCard = null;
      } else if (!returnCard) trigger = document.activeElement;
      input.value = query;
      clear.hidden = !query;
      const restoring = returnCard && sameCriteria(criteria, next);
      if (!restoring) render(next);
      // Give the native dialog the right initial focus before it can raise the keyboard.
      const focusTarget = restoring ? returnCard : input;
      focusTarget.autofocus = true;
      dialog.showModal();
      focusTarget.autofocus = false;
      focusTarget.focus({ preventScroll: true });
      scrollBody.scrollTop = restoring ? resultScroll : 0;
      returnCard = null;
    },
    close({ restoreFocus = true } = {}) {
      if (!dialog.open) return;
      providerMenu.close();
      sortMenu.close();
      dialog.close();
      if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true });
      if (!returnCard) trigger = null;
    },
  };
}
