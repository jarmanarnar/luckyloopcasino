import { GAMES, PROVIDERS } from './catalog.js';
import { gameCard } from './catalog-game-card.js';
import { enhanceCatalogSelect } from './catalog-select.js';
import { getGamesForCategory } from './collections.js';
import { PROVIDER_LOGOS } from './provider-assets.js';
import { initRewardsPopover } from './rewards-popover.js';
import { formatRoute } from './routes.js';
import { createShelfIcon } from './shelf-icons.js';
import { createSiteMenuItem } from './site-menu.js';
import { createUiIcon } from './ui-icons.js';
import { getAppTemplate, createExample as example, describeExample } from './ui-elements-source.js';
import { openGalleryStore } from './ui-elements-account.js';
import { openGalleryWheel } from './ui-elements-extras.js';
import { openGalleryOverlay } from './ui-elements-overlays.js';
import { bindSearchClear } from './field-actions.js';

const gameIds = ['hacksaw-1233', 'SanQuentin2', 'relax-money-train-4', 'jackandbeanstalk',
  'hacksaw-1067', 'Mental2', 'piggyrichesbegin', 'hacksaw-1352', 'buffalocollector'];
const games = gameIds.map(id => GAMES.find(game => game.id === id)).filter(Boolean);
const providers = PROVIDERS.filter(provider => games.some(game => game.providerId === provider.id));

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  if (tag === 'button') element.type = 'button';
  return element;
}


function markCurrent(container, button) {
  for (const item of container.querySelectorAll('button')) item.removeAttribute('aria-current');
  button.setAttribute('aria-current', 'page');
}

function showAchievements() {
  location.hash = 'sample-account-achievements';
}

function appendGuestHeader(root, source) {
  const host = example(root, 'סרגל עליון לאורחים', true);
  host.classList.add('catalog-guest-header-example');
  const header = node('header', 'top-bar');
  const inner = node('div', 'top-bar__inner');
  const context = document.importNode(source.querySelector('.header-context'), true);
  const logo = context.querySelector('.site-logo');
  logo.href = './#/';
  logo.target = '_blank';
  logo.rel = 'noopener';
  const menuButton = context.querySelector('.menu-toggle');
  menuButton.setAttribute('aria-controls', 'catalog-sample-menu');
  menuButton.removeAttribute('aria-haspopup');
  menuButton.removeAttribute('aria-expanded');
  menuButton.setAttribute('aria-label', 'View sidebar menu');
  menuButton.addEventListener('click', () => root.querySelector('#catalog-sample-menu button').focus());
  const guest = document.importNode(source.querySelector('#guest-header-actions'), true);
  guest.removeAttribute('id');
  for (const button of guest.querySelectorAll('[data-auth-open]')) {
    button.addEventListener('click', () => openGalleryOverlay(button.dataset.authOpen, button));
  }
  const rewards = document.importNode(source.querySelector('#header-rewards'), true);
  const panel = document.importNode(source.querySelector('#rewards-popover'), true);
  rewards.removeAttribute('id');
  const ids = new Map([panel, ...panel.querySelectorAll('[id]')].map(el => [el.id, 'guest-example-' + el.id]));
  for (const el of [panel, ...panel.querySelectorAll('*')]) {
    if (el.id) el.id = ids.get(el.id);
    for (const attr of ['aria-labelledby', 'popovertarget']) {
      if (ids.has(el.getAttribute(attr))) el.setAttribute(attr, ids.get(el.getAttribute(attr)));
    }
  }
  rewards.setAttribute('popovertarget', panel.id);
  guest.prepend(rewards);
  inner.append(context, guest);
  header.append(inner);
  host.append(header, panel);
  initRewardsPopover({
    trigger: rewards, panel, account: { isSignedIn: () => false, subscribe() {} },
    router: { subscribe() {}, navigate: showAchievements },
    openRegistration: () => openGalleryOverlay('register', rewards),
    openAchievement: showAchievements,
  });
}

function appendNavigation(root, source) {
  const side = example(root, 'ניווט צדדי');
  side.parentElement.id = 'sample-sidebar-navigation';
  describeExample(side, 'ניווט בין עמודי האתר. בחירה בשורה מסמנת את העמוד הפעיל.', ['site-menu.css', 'site-menu.js']);
  const shell = node('div', 'site-menu');
  // Keep the live menu variables and contain the normally fixed shell in the card.
  Object.assign(shell.style, {
    position: 'static', height: 'auto', maxWidth: 'var(--sidebar-expanded-width)', marginInline: 'auto',
    transform: 'none', opacity: '1', pointerEvents: 'auto',
  });
  const content = document.importNode(source.querySelector('#menu-content'), false);
  content.removeAttribute('id');
  const menu = node('nav', 'site-menu__navigation site-menu__feature-group');
  menu.id = 'catalog-sample-menu';
  menu.setAttribute('aria-label', 'Games');
  for (const [id, title] of [['lobby', 'Lobby'], ['recent-games', 'Recent Games'], ['favorites', 'Favorite Games']]) {
    const item = createSiteMenuItem(id, title);
    item.addEventListener('click', () => markCurrent(menu, item));
    menu.append(item);
  }
  markCurrent(menu, menu.firstElementChild);
  content.append(menu);
  shell.append(content);
  side.append(shell);

  const nav = document.importNode(source.querySelector('#mobile-nav'), true);
  nav.removeAttribute('id');
  nav.hidden = false;
  // Contain the real fixed navigation in its specimen, including on desktop.
  Object.assign(nav.style, { position: 'static', display: 'grid', width: '100%' });
  for (const item of nav.querySelectorAll('button')) {
    for (const attr of ['id', 'aria-controls', 'aria-haspopup', 'aria-expanded']) item.removeAttribute(attr);
    item.addEventListener('click', () => markCurrent(nav, item));
  }
  markCurrent(nav, nav.firstElementChild);
  example(root, 'ניווט תחתון במובייל').append(nav);
}

function appendBanners(root, source) {
  const host = example(root, 'באנר מבצע וניווט בקרוסלה');
  const carousel = node('div', 'hero-carousel');
  const stage = node('div');
  const dots = node('div', 'hero-carousel__dots');
  const controls = node('div', 'hero-carousel__controls');
  controls.append(dots);
  carousel.append(stage, controls);
  host.append(carousel);
  const slides = [...source.querySelectorAll('#hero-track .hero-banner')].map(original => {
    const banner = document.importNode(original, true);
    const art = banner.querySelector('img');
    if (art?.dataset.bannerSrcset) art.srcset = art.dataset.bannerSrcset;
    if (art?.dataset.bannerSrc) art.src = art.dataset.bannerSrc;
    const action = banner.querySelector('button');
    if (action) {
      action.removeAttribute('aria-controls');
      action.addEventListener('click', () => {
        if (action.dataset.authOpen) return openGalleryOverlay(action.dataset.authOpen, action);
        const id = action.dataset.heroCategory;
        if (id === 'spin-wheel') return openGalleryWheel(action);
        if (id === 'store') return openGalleryStore(action);
        if (id === 'achievements') return showAchievements();
        if (!id) return;
        const provider = PROVIDERS.find(entry => entry.id === id);
        const route = provider ? { type: 'provider', providerId: id }
          : id === 'all' ? { type: 'home' } : id === 'providers' ? { type: 'providers' } : { type: 'category', categoryId: id };
        window.open('./' + formatRoute(route), '_blank', 'noopener');
      });
    }
    return banner;
  });
  function select(current) {
    stage.replaceChildren(slides[current]);
    [...dots.children].forEach((button, index) => button.setAttribute('aria-pressed', String(index === current)));
  }
  slides.forEach((slide, index) => {
    const button = node('button', 'hero-carousel__dot');
    button.setAttribute('aria-label', slide.querySelector('h2').textContent);
    const mark = node('span', 'hero-carousel__dot-mark');
    const fill = node('span', 'hero-carousel__dot-fill');
    fill.style.transform = 'scaleX(1)';
    mark.append(fill);
    button.append(mark);
    button.addEventListener('click', () => select(index));
    dots.append(button);
  });
  select(0);
}

function appendGameDetails(root) {
  const host = example(root, 'פרטי משחק ומועדפים');
  const details = node('details', 'game-details-card');
  const summary = node('summary', 'game-details-summary');
  const identity = node('span', 'game-details-identity');
  const name = node('span', 'game-details-name');
  const byline = node('span', 'game-details-provider');
  const provider = node('a', 'game-details-link game-details-provider-link');
  provider.target = '_blank';
  provider.rel = 'noopener';
  byline.append('By ', provider);
  identity.append(name, byline);
  const disclosure = node('span', 'game-details-disclosure');
  disclosure.append(createUiIcon('left', 'game-details-chevron'));
  summary.append(identity, disclosure);
  const body = node('div', 'game-details-body');
  const favorite = node('button', 'game-details-favorite');
  const label = node('span');
  favorite.append(createShelfIcon('favorites'), label);
  body.append(favorite);
  details.append(summary, body);
  details.open = true;
  host.append(details);
  let current;
  const saved = new Set();
  function render(game) {
    current = game;
    name.textContent = game.title;
    provider.textContent = game.providerName;
    provider.href = './' + formatRoute({ type: 'provider', providerId: game.providerId });
    provider.append(createUiIcon('left', 'game-details-provider-arrow'));
    favorite.setAttribute('aria-pressed', String(saved.has(game.id)));
    label.textContent = saved.has(game.id) ? 'Saved' : 'Favorite';
  }
  favorite.addEventListener('click', () => {
    if (saved.has(current.id)) saved.delete(current.id);
    else saved.add(current.id);
    render(current);
  });
  render(games[0]);
  return game => {
    render(game);
    details.open = true;
    summary.focus({ preventScroll: true });
    details.scrollIntoView({ block: 'nearest' });
  };
}

function appendSearchAndShelf(root, source, onSelectGame) {
  const host = example(root, 'חיפוש, סינון ומדף משחקים', true);
  const search = document.importNode(source.querySelector('#catalog-page-search-form'), true);
  const input = search.querySelector('input');
  const clear = search.querySelector('button');
  const syncClear = bindSearchClear(input, clear, render);
  for (const el of [search, input, clear]) el.removeAttribute('id');
  input.id = 'catalog-sample-search';
  search.querySelectorAll('[data-ui-icon]').forEach(svg => svg.replaceWith(createUiIcon(svg.dataset.uiIcon)));

  const wrapper = node('div', 'catalog-page-filter catalog-page-filter--provider');
  const filter = node('select');
  filter.id = 'library-catalog-provider';
  const label = node('span', 'visually-hidden', 'Provider');
  label.id = filter.id + '-label';
  filter.setAttribute('aria-label', 'Provider');
  filter.append(new Option('All providers', ''), ...providers.map(provider => new Option(provider.name, provider.id)));
  wrapper.append(label, filter);
  const fields = node('div', 'catalog-page-controls');
  fields.style.gridTemplateColumns = 'repeat(auto-fit, minmax(min(12rem, 100%), 1fr))';
  fields.append(search, wrapper);

  const categories = node('nav', 'catalog-categories');
  categories.style.marginBlockStart = '1rem';
  categories.setAttribute('aria-label', 'Game categories');
  const categoryNames = { games: 'All Games', 'top-picks': 'Top Picks', 'new-arrivals': 'New Arrivals' };
  let category = 'games';
  for (const [id, text] of Object.entries(categoryNames)) {
    const chip = node('button', 'catalog-category');
    chip.dataset.category = id;
    chip.append(createShelfIcon(id), node('span', '', text));
    chip.addEventListener('click', () => { category = id; render(); });
    categories.append(chip);
  }

  const shelf = node('section', 'game-shelf');
  const header = node('div', 'game-shelf__header');
  const title = node('h2', 'game-shelf__title');
  const titleLink = node('span', 'game-shelf__title-link');
  title.append(titleLink);
  const actions = node('div', 'game-shelf__actions');
  const all = node('a', 'shelf-see-all', 'All');
  all.href = './' + formatRoute({ type: 'games' });
  all.target = '_blank';
  all.rel = 'noopener';
  const navigation = node('div', 'game-shelf__navigation');
  const track = node('ul', 'game-track');
  track.tabIndex = 0;
  track.setAttribute('aria-label', 'Game cards');
  const arrows = ['left', 'right'].map((icon, index) => {
    const button = node('button', 'icon-button game-shelf__arrow');
    button.setAttribute('aria-label', index ? 'Next games' : 'Previous games');
    button.append(createUiIcon(icon));
    button.addEventListener('click', () => track.scrollBy({ left: (index ? 1 : -1) * track.clientWidth }));
    navigation.append(button);
    return button;
  });
  actions.append(all, navigation);
  header.append(title, actions);
  const empty = node('div', 'catalog-empty', 'No matching games');
  empty.setAttribute('role', 'status');
  shelf.append(header, track, empty);
  host.append(fields, categories, shelf);
  const menu = enhanceCatalogSelect(filter);
  function syncArrows() {
    arrows[0].disabled = track.scrollLeft <= 1;
    arrows[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }
  function render() {
    const query = input.value.trim().toLowerCase();
    for (const chip of categories.children) chip.setAttribute('aria-pressed', String(chip.dataset.category === category));
    titleLink.replaceChildren(createShelfIcon(category), node('span', 'game-shelf__label', categoryNames[category]));
    all.href = './' + formatRoute(category === 'games' ? { type: 'games' } : { type: 'category', categoryId: category });
    const sourceGames = category === 'games' ? (query || filter.value ? GAMES : games) : getGamesForCategory(category);
    const results = sourceGames.filter(game => (!filter.value || game.providerId === filter.value) &&
      game.title.toLowerCase().includes(query)).slice(0, gameIds.length);
    track.replaceChildren(...results.map(game => {
      const card = gameCard(game, 'library-catalog', { eager: true });
      card.querySelector('button').addEventListener('click', () => onSelectGame(game));
      return card;
    }));
    syncClear();
    empty.hidden = results.length > 0;
    syncArrows();
  }
  track.addEventListener('scroll', syncArrows, { passive: true });
  new ResizeObserver(syncArrows).observe(track);
  input.addEventListener('input', render);
  filter.addEventListener('change', render);
  search.addEventListener('submit', event => event.preventDefault());
  render();

  const providerHost = example(root, 'כרטיסי ספקים');
  const logos = node('ul', 'provider-track');
  for (const provider of providers) {
    const item = node('li', 'provider-card');
    const button = node('button', 'provider-launch');
    button.setAttribute('aria-label', 'View ' + provider.name + ' games');
    const logo = node('img', 'provider-logo');
    Object.assign(logo, { src: PROVIDER_LOGOS[provider.id].src, alt: provider.name, loading: 'lazy' });
    button.append(logo);
    button.addEventListener('click', () => {
      category = 'games';
      input.value = '';
      filter.value = provider.id;
      menu.refresh();
      render();
      input.focus({ preventScroll: true });
      search.scrollIntoView({ block: 'nearest' });
    });
    item.append(button);
    logos.append(item);
  }
  providerHost.append(logos);
}

export async function mountCatalogComponents(root) {
  const source = await getAppTemplate();
  appendGuestHeader(root, source);
  const headingPreview = example(root, 'כותרת עמוד קטגוריה');
  const header = node('header', 'catalog-page-header');
  const heading = node('h2', 'page-section-title');
  heading.append(createShelfIcon('top-picks'), 'Top Picks');
  header.append(heading);
  headingPreview.append(header);
  const fragment = document.createDocumentFragment();
  const displayGame = appendGameDetails(fragment);
  appendSearchAndShelf(root, source, displayGame);
  root.append(fragment);
  appendBanners(root, source);
  appendNavigation(root, source);
}
