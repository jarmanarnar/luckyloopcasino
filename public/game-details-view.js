import { GAMES, PROVIDERS } from './catalog.js';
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

export function initGameDetails({ router, member } = {}) {
  if (controller) return controller;
  const root = document.querySelector('#game-details-view');
  if (!router || !root) return;
  const player = document.querySelector('#game-view');
  // Never detach the stage after a provider document has started to load.
  if (player) root.append(player);
  let previousBack, previousCard;
  let currentGame = null;
  const favoriteSlots = ['#game-favorite-compact', '#game-favorite-toolbar']
    .map(selector => document.querySelector(selector)).filter(Boolean);
  let favoriteControls = [];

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
    if (!currentGame) return;
    const saved = member?.getState?.().favorites?.includes(currentGame.id) || false;
    for (const { button, label } of favoriteControls) {
      button.setAttribute('aria-pressed', String(saved));
      const accessibleLabel = `${saved ? 'Remove' : 'Save'} ${currentGame.title} ${saved ? 'from' : 'to'} favorites`;
      button.setAttribute('aria-label', accessibleLabel);
      if (label) label.textContent = saved ? 'Saved' : 'Favorite';
      else button.title = accessibleLabel;
    }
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
    favoriteControls.push({ button, label });
    return button;
  }

  function createInformation(game, formatName) {
    const content = node('div', 'game-details-information');
    const attributes = node('dl', 'game-details-attributes');
    const addAttribute = (label, value) => {
      const row = node('div', 'game-details-attribute');
      const definition = node('dd');
      definition.append(typeof value === 'string' ? document.createTextNode(value) : value);
      row.append(node('dt', '', label), definition);
      attributes.append(row);
    };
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

  function detailsCard(game, formatName) {
    const descriptionType = { Slots: 'slot', 'Tap Games': 'tap', Scratchcards: 'scratchcard' }[formatName] || formatName.toLowerCase();
    const chevron = arrowIcon();
    chevron.classList.add('game-details-chevron');
    const identity = node('div', 'game-details-identity');
    const provider = node('span', 'game-details-provider');
    const providerLink = routeLink(providerNames.get(game.providerId) || game.providerName,
      { type: 'provider', providerId: game.providerId }, 'game-details-link game-details-provider-link');
    const providerArrow = arrowIcon();
    providerArrow.classList.add('game-details-provider-arrow');
    providerLink.append(providerArrow);
    provider.append(document.createTextNode('By '), providerLink);
    identity.append(node(player ? 'h1' : 'span', 'game-details-name', game.title), provider);
    const body = node('div', 'game-details-body');
    body.id = 'game-details-content';
    body.hidden = true;
    const tabs = node('div', 'ui-tabs game-details-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Game details');
    const panels = [createInformation(game, formatName), node('div', 'game-details-description')];
    panels[1].append(node('h3', '', `About ${game.title}`),
      node('p', '', `${game.title} is a ${descriptionType} game by ${game.providerName}.`),
      node('p', '', "Play the provider's demo from this page. The demo has its own balance and does not use your Gold Coins or Super Coins balance."));
    const buttons = ['Information', 'Description'].map((label, index) => {
      const button = node('button', '', label);
      button.type = 'button';
      button.id = `game-details-tab-${index}`;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', `game-details-panel-${index}`);
      button.setAttribute('aria-selected', String(index === 0));
      button.tabIndex = index === 0 ? 0 : -1;
      panels[index].id = `game-details-panel-${index}`;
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

  function openDetails(gameId, { from } = {}) {
    if (!games.has(gameId)) return;
    const route = router.getRoute();
    const origin = from || (route.type === 'game-details' ? route.from : formatRoute(route));
    router.navigate({ type: 'game-details', gameId, ...(origin ? { from: origin } : {}) });
  }

  function render(route, meta = {}) {
    const isDetails = route.type === 'game-details';
    root.hidden = !isDetails && !(player && route.type === 'game');
    previousBack?.remove();
    previousCard?.remove();
    currentGame = isDetails ? games.get(route.gameId) : null;
    favoriteControls = [];
    for (const slot of favoriteSlots) slot.replaceChildren();
    if (!isDetails) return;
    if (!currentGame) {
      router.navigate({ type: 'home' }, { replace: true });
      return;
    }
    const game = currentGame;
    const formatName = GAME_TYPES.find(type => type.id === getGameTypeId(game))?.title || 'Slots';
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

    for (const slot of favoriteSlots) slot.replaceChildren(favoriteControl(game, true));
    if (player) {
      previousBack = back;
      previousCard = detailsCard(game, formatName);
      root.prepend(back);
      root.append(previousCard);
      syncFavorite();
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
    if (!favoriteSlots.length) copy.append(favoriteControl(game));
    const launch = node('div', 'game-details-launch');
    const play = node('button', 'game-details-play primary-button', 'Log in to play');
    play.type = 'button';
    play.dataset.authOpen = 'login';
    play.setAttribute('aria-haspopup', 'dialog');
    launch.append(play);
    hero.append(art, copy, launch);
    root.replaceChildren(back, hero, detailsCard(game, formatName));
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
