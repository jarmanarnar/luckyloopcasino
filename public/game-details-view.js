import { GAMES, PROVIDERS, getGameFacts } from './catalog.js';
import { GAME_FAMILIES, getCatalogCollections, getGameCategoryIds, getGameReleaseDate } from './collections.js';
import { GAME_TYPES, getGameTypeId } from './game-types.js';
import { formatRoute, parseRoute } from './routes.js';
import { createShelfIcon } from './shelf-icons.js';
import { createGameArt } from './game-artwork-view.js';
import { GAME_ARTWORK } from './game-artwork.js';
import { createGameDetailsCard } from './game-details-card.js';

const games = new Map(GAMES.map(game => [game.id, game]));
const providerNames = new Map(PROVIDERS.map(provider => [provider.id, provider.name]));
let controller;

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function arrowIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'm15 4-8 8 8 8 1.4-1.4L9.8 12l6.6-6.6L15 4Z');
  svg.append(path);
  return svg;
}

function createInformation(game, details, formatName, routeLink) {
  const content = node('div', 'game-details-information');
  const attributes = node('dl', 'game-details-attributes');
  const addAttribute = (label, value) => {
    const row = node('div', 'game-details-attribute');
    const definition = node('dd');
    definition.append(typeof value === 'string' ? document.createTextNode(value) : value);
    row.append(node('dt', '', label), definition);
    attributes.append(row);
  };
  if (details?.volatility) addAttribute('Volatility', details.volatility);
  if (details?.maxWinMultiplier > 0) {
    addAttribute('Max win', `${details.maxWinMultiplier.toLocaleString('en-US')}×`);
  }
  if (details?.paylines > 0) addAttribute('Paylines', details.paylines.toLocaleString('en-US'));
  if (details?.winType) addAttribute('Win type', details.winType);
  if (details?.features?.length) addAttribute('Features', details.features.join(', '));
  addAttribute('Provider', routeLink(providerNames.get(game.providerId) || game.providerName,
    { type: 'provider', providerId: game.providerId }));
  const memberships = getGameCategoryIds(game);
  const family = GAME_FAMILIES.find(type => memberships.includes(type.id));
  addAttribute('Game type', family ? routeLink(family.title, { type: 'family', gameTypeId: family.id }) : formatName);
  const releaseDate = getGameReleaseDate(game);
  if (releaseDate) {
    const time = node('time', '', new Intl.DateTimeFormat('en', {
      year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
    }).format(new Date(`${releaseDate}T00:00:00Z`)));
    time.dateTime = releaseDate;
    addAttribute('Release date', time);
  }
  const collections = getCatalogCollections().filter(collection => memberships.includes(collection.id));
  if (collections.length) {
    const links = node('div', 'game-details-collections');
    for (const { id, title } of collections) links.append(routeLink(title, { type: 'category', categoryId: id }));
    addAttribute('Collections', links);
  }
  content.append(node('h3', '', 'Game attributes'), attributes);
  return content;
}

const rtpNumber = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 });

function validRtp(value) {
  return Number.isFinite(value) && value > 0 && value <= 100;
}

function formatRtp(details) {
  let value = details?.rtp;
  if (!validRtp(value)) {
    const options = details?.rtpVariants ?? details?.rtpRange;
    if (!Array.isArray(options) || !options.length || !options.every(validRtp)) return null;
    value = Math.max(...options);
  }
  return rtpNumber.format(value) + '%';
}

function appendRtp(parent, rtp) {
  if (!rtp) return;
  const badge = node('span', 'game-details-rtp');
  const term = node('abbr', '', 'RTP');
  term.title = 'Return to player';
  badge.append(term, document.createTextNode(' '), node('strong', '', rtp));
  parent.append(badge);
}

function descriptionText(game, details, formatName) {
  if (details?.description) return details.description;
  const type = { Slots: 'slot', 'Tap Games': 'tap', Scratchcards: 'scratchcard' }[formatName] || formatName.toLowerCase();
  const article = /^[aeiou]/i.test(type) ? 'an' : 'a';
  const intro = `${game.title} is ${article} ${type} game by ${game.providerName}.`;
  const facts = [];
  if (details?.paylines > 0) facts.push(`${details.paylines.toLocaleString('en-US')} ${details.paylines === 1 ? 'payline' : 'paylines'}`);
  if (details?.winType) facts.push(`the ${details.winType} win system`);
  if (details?.maxWinMultiplier > 0) facts.push(`a maximum win of ${details.maxWinMultiplier.toLocaleString('en-US')}× the bet`);
  if (facts.length) return `${intro} It has ${new Intl.ListFormat('en-US').format(facts)}.`;
  if (details?.features?.length) return `${intro} Features include ${new Intl.ListFormat('en-US').format(details.features)}.`;
  if (details?.volatility) return `${intro} ${game.providerName} rates its volatility as ${details.volatility.toLowerCase()}.`;
  return intro;
}

function createDescription(game, details, formatName, rtp) {
  const panel = node('div', 'game-details-description');
  const content = node('div', 'game-details-description-content');
  if (GAME_ARTWORK[game.id]) {
    const cover = node('div', 'game-details-cover');
    cover.append(createGameArt(game, { thumbnail: true }));
    content.append(cover);
  }
  const copy = node('div', 'game-details-description-copy');
  appendRtp(copy, rtp);
  copy.append(node('p', '', descriptionText(game, details, formatName)));
  content.append(copy);
  panel.append(node('h3', '', `About ${game.title}`), content);
  return panel;
}

export function createCatalogGameDetails(game, { routeLink, showHeading = false, idPrefix = 'game-details', expanded = false }) {
  const details = getGameFacts(game);
  const rtp = formatRtp(details);
  const formatName = GAME_TYPES.find(type => type.id === getGameTypeId(game))?.title || 'Slots';
  const chevron = arrowIcon();
  chevron.classList.add('game-details-chevron');
  const identity = node('div', 'game-details-identity');
  const title = node('div', 'game-details-title-row');
  title.append(node(showHeading ? 'h1' : 'span', 'game-details-name', game.title));
  appendRtp(title, rtp);
  const provider = node('span', 'game-details-provider');
  const providerLink = routeLink(providerNames.get(game.providerId) || game.providerName,
    { type: 'provider', providerId: game.providerId }, 'game-details-link game-details-provider-link');
  const providerArrow = arrowIcon();
  providerArrow.classList.add('game-details-provider-arrow');
  providerLink.append(providerArrow);
  provider.append(document.createTextNode('By '), providerLink);
  identity.append(title, provider);
  const body = node('div', 'game-details-body');
  body.id = `${idPrefix}-content`;
  body.hidden = !expanded;
  const tabs = node('div', 'ui-tabs game-details-tabs');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Game details');
  const panels = [createInformation(game, details, formatName, routeLink), createDescription(game, details, formatName, rtp)];
  const buttons = ['Information', 'Description'].map((label, index) => {
    const button = node('button', '', label);
    button.type = 'button';
    button.id = `${idPrefix}-tab-${index}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', `${idPrefix}-panel-${index}`);
    button.setAttribute('aria-selected', String(index === 0));
    button.tabIndex = index === 0 ? 0 : -1;
    panels[index].id = `${idPrefix}-panel-${index}`;
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', button.id);
    panels[index].tabIndex = 0;
    panels[index].hidden = index !== 0;
    return button;
  });
  function select(index, focus = false) {
    buttons.forEach((button, current) => {
      button.setAttribute('aria-selected', String(current === index));
      button.tabIndex = current === index ? 0 : -1;
      panels[current].hidden = current !== index;
    });
    if (focus) buttons[index].focus({ preventScroll: true });
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', event => {
      const next = event.key === 'ArrowRight' || event.key === 'ArrowLeft' ? (index + 1) % buttons.length
        : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      select(next, true);
    });
  });
  tabs.append(...buttons);
  body.append(tabs, ...panels);
  return createGameDetailsCard(identity, chevron, body);
}

export function initGameDetails({ router, member } = {}) {
  if (controller) return controller;
  const root = document.querySelector('#game-details-view');
  if (!router || !root) return;
  const player = document.querySelector('#game-view');
  // Never detach the stage after a provider document has started to load.
  if (player) root.append(player);
  let previousBack, previousCard;
  let currentGame = null;
  const favoriteSlot = document.querySelector('#game-favorite-toolbar');
  let favorite;

  function routeLink(text, route, className = 'game-details-link') {
    const link = node('a', className, text);
    link.href = formatRoute(route);
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      router.navigate(route);
    });
    return link;
  }

  function syncFavorite() {
    if (!favorite || !currentGame) return;
    const { button, label } = favorite;
    const saved = member?.getState?.().favorites?.includes(currentGame.id) || false;
    button.setAttribute('aria-pressed', String(saved));
    const accessibleLabel = `${saved ? 'Remove' : 'Save'} ${currentGame.title} ${saved ? 'from' : 'to'} favorites`;
    button.setAttribute('aria-label', accessibleLabel);
    if (label) label.textContent = saved ? 'Saved' : 'Favorite';
    else button.title = accessibleLabel;
  }

  function favoriteControl(game, iconOnly = false) {
    const button = node('button', iconOnly ? 'game-details-favorite game-player-favorite' : 'game-details-favorite');
    button.type = 'button';
    const label = iconOnly ? null : node('span');
    button.append(createShelfIcon('favorites'));
    if (label) button.append(label);
    button.disabled = !member?.toggleFavorite;
    button.addEventListener('click', () => {
      member?.toggleFavorite(game.id);
      syncFavorite();
    });
    favorite = { button, label };
    return button;
  }

  function openDetails(gameId, { from } = {}) {
    if (!games.has(gameId)) return;
    const route = router.getRoute();
    const origin = from || (route.type === 'game-details' ? route.from : formatRoute(route));
    router.navigate({ type: 'game-details', gameId, ...(origin ? { from: origin } : {}) });
  }

  function render(route, meta = {}) {
    const isDetails = route.type === 'game-details';
    const showPlayer = player && route.type === 'game';
    root.hidden = !isDetails && !showPlayer;
    previousBack?.remove();
    previousCard?.remove();
    currentGame = isDetails || showPlayer ? games.get(route.gameId) : null;
    favorite = null;
    if (favoriteSlot) {
      if (currentGame) {
        favoriteSlot.replaceChildren(favoriteControl(currentGame, true));
        syncFavorite();
      } else favoriteSlot.replaceChildren();
    }
    if (!isDetails) return;
    if (!currentGame) {
      router.navigate({ type: 'home' }, { replace: true });
      return;
    }
    const game = currentGame;
    document.body.dataset.page = 'game-details';
    document.body.dataset.view = 'lobby';
    const categories = document.querySelector('#catalog-categories');
    if (categories) categories.dataset.activeMenu = '';
    document.title = `${game.title} · COP COIN`;

    const back = node('button', 'game-details-back');
    back.type = 'button';
    const origin = parseRoute(route.from);
    if (origin.type === 'search') back.dataset.searchReturn = '';
    back.setAttribute('aria-label', origin.type === 'search' ? 'Back to search results' : 'Back to lobby');
    back.append(arrowIcon(), node('span', '', 'Back'));
    back.addEventListener('click', () => {
      if (origin.type === 'search') router.back(origin);
      else router.navigate({ type: 'home' });
    });

    if (player) {
      previousBack = back;
      previousCard = createCatalogGameDetails(game, { routeLink, showHeading: true });
      root.prepend(back);
      root.append(previousCard);
      if (meta.source === 'navigate' && meta.focus !== false) {
        player.focus({ preventScroll: true });
      }
      return;
    }

    const hero = node('section', 'game-details-hero');
    hero.setAttribute('aria-labelledby', 'game-details-title');
    const art = node('div', 'game-details-art');
    art.setAttribute('aria-hidden', 'true');
    if (GAME_ARTWORK[game.id]) art.append(createGameArt(game, { thumbnail: true, eager: true }));
    const copy = node('div', 'game-details-copy');
    const byline = node('p', 'game-details-byline');
    byline.append(document.createTextNode('By '), routeLink(game.providerName, { type: 'provider', providerId: game.providerId }));
    const title = node('h1', '', game.title);
    title.id = 'game-details-title';
    title.tabIndex = -1;
    copy.append(byline, title);
    if (!favoriteSlot) copy.append(favoriteControl(game));
    const launch = node('div', 'game-details-launch');
    const play = node('button', 'game-details-play primary-button', 'Log in to play');
    play.type = 'button';
    play.dataset.authOpen = 'login';
    play.setAttribute('aria-haspopup', 'dialog');
    launch.append(play);
    hero.append(art, copy, launch);
    root.replaceChildren(back, hero, createCatalogGameDetails(game, { routeLink }));
    syncFavorite();
    if (meta.source === 'navigate' && meta.focus !== false) {
      title.focus({ preventScroll: true });
    }
  }

  member?.subscribe?.(syncFavorite);
  router.subscribe(render);
  render(router.getRoute());
  controller = { openDetails };
  return controller;
}
