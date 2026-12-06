import { createUiIcon } from './ui-icons.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const sharedIcons = { 'recent-games': 'history', history: 'history', logout: 'logout', 'how-to-play': 'help', support: 'support', collections: 'cards', 'scratch-tap': 'cards', scratchcards: 'cards', 'video-poker': 'cards' };

function shape(tag, attributes) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

export function createShelfIcon(id) {
  if (Object.hasOwn(sharedIcons, id)) return createUiIcon(sharedIcons[id], 'game-shelf__icon');
  const svg = shape('svg', {
    class: 'game-shelf__icon', 'aria-hidden': 'true', focusable: 'false',
    viewBox: '0 0 24 24', width: '24', height: '24', fill: 'currentColor',
  });
  const path = d => shape('path', { d, 'fill-rule': 'evenodd', 'clip-rule': 'evenodd' });
  switch (id) {
    case 'chevron-down':
      svg.append(path('m6 9 6 6 6-6-1.4-1.4-4.6 4.6-4.6-4.6L6 9Z'));
      break;
    case 'achievements':
    case 'nolimit-city':
      svg.append(path('M12 2 3 6v6c0 5 5.3 8.8 9 10 3.7-1.2 9-5 9-10V6l-9-4Zm0 4 1.8 3.7 4.1.6-3 2.9.7 4.1-3.6-1.9-3.6 1.9.7-4.1-3-2.9 4.1-.6L12 6Z'));
      break;
    case 'tasks':
      svg.append(path('M9 2h6v3h4a2 2 0 0 1 2 2v14H3V7a2 2 0 0 1 2-2h4V2Zm2 2v3h2V4h-2ZM6 11v2h2v-2H6Zm4 0v2h8v-2h-8Zm-4 5v2h2v-2H6Zm4 0v2h8v-2h-8Z'));
      break;
    case 'profile':
      svg.append(path('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm-6 12a6 6 0 0 1 12 0H6Z'));
      break;
    case 'favorites':
      svg.append(path('M12 21C7 17 2 13.5 2 8a5.5 5.5 0 0 1 10-3.2A5.5 5.5 0 0 1 22 8c0 5.5-5 9-10 13Z'));
      break;
    case 'notifications':
      svg.append(path('M10 3a2 2 0 1 1 4 0 7 7 0 0 1 5 6v5l3 4H2l3-4V9a7 7 0 0 1 5-6Zm-1 17h6a3 3 0 0 1-6 0Z'));
      break;
    case 'messages':
      svg.append(path('M21.8 2.8a1 1 0 0 1 1.2 1.2l-4 16a1 1 0 0 1-1.5.6l-5.9-4-3.1 3a.8.8 0 0 1-1.4-.6v-4.5l10.2-8.2-12.5 6.5-3.2-2a1 1 0 0 1 .2-1.8l20-6.2Z'));
      break;
    case 'settings':
      svg.append(path('m9.2 2-.5 3-2.1 1.2L3.8 5 1 9.8l2.3 2.1v2.2L1 16.2 3.8 21l2.8-1.2L8.7 21l.5 3h5.6l.5-3 2.1-1.2 2.8 1.2 2.8-4.8-2.3-2.1v-2.2L23 9.8 20.2 5l-2.8 1.2L15.3 5l-.5-3H9.2ZM12 8a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z'));
      break;
    case 'redeem':
      svg.append(path('M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 3v3h16V6H4Zm8 5-5 4h3v4h4v-4h3l-5-4Z'));
      break;
    case 'lobby':
    case 'all':
      svg.append(path('M12 2.5 2 10.8V13h2v6.8c0 .7.5 1.2 1.2 1.2H9v-6h6v6h3.8c.7 0 1.2-.5 1.2-1.2V13h2v-2.2L12 2.5Z'));
      break;
    case 'slots':
      svg.append(path('M4 3h16v3.6L10.1 21H4.7l9.7-13.8H8.2v2.3H4V3Z'));
      break;
    case 'categories':
      svg.append(path('M1.5 5.5 7.7 10 12 2.5l4.3 7.5 6.2-4.5-2.8 11.7H4.3L1.5 5.5ZM4.5 19h15v2.5h-15Z'));
      break;
    case 'games':
      svg.append(
        path('M8 5h8c3.2 0 5 2.2 5.7 5.6l1 5.1c.7 3.7-2.9 5.4-5.4 3l-3-2.7H9.7l-3 2.7c-2.5 2.4-6.1.7-5.4-3l1-5.1C3 7.2 4.8 5 8 5Zm-1 3v2H5v2h2v2h2v-2h2v-2H9V8H7Zm10.8.1a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm-3.1 3a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z'),
      );
      break;
    case 'christmas-special':
      svg.append(path('M12 1 5.5 9H9l-5 5.5h3.6L2.5 20H10v3h4v-3h7.5l-5.1-5.5H20L15 9h3.5L12 1Z'));
      break;
    case 'new-arrivals':
      svg.append(path('M9.5 3.5C10.7 9.3 12.7 11.3 18 12.5c-5.3 1.2-7.3 3.2-8.5 9-1.2-5.8-3.2-7.8-8.5-9 5.3-1.2 7.3-3.2 8.5-9ZM19 1c.6 2.7 1.5 3.6 4 4.2-2.5.6-3.4 1.5-4 4.3-.6-2.8-1.5-3.7-4-4.3 2.5-.6 3.4-1.5 4-4.2Z'));
      break;
    case 'popular':
      svg.append(path('M13 1c.8 4.9-1.5 7.3-3.8 9.8C8 9.6 7.7 8.2 8 6.6 5.3 9 3 12.1 3 15.1 3 19.7 6.7 23 12 23s9-3.7 9-8.5c0-3.5-1.8-6.6-4.5-9 .2 2.1-.3 3.4-1.2 4.4C16 6.6 15.5 3.5 13 1Zm-.6 11.8c.1 2.9 2.6 3.7 2.6 5.6a3 3 0 0 1-6 0c0-1.7 2.1-3 3.4-5.6Z'));
      break;
    case 'hacksaw-gaming':
      svg.append(path('M2 4h20v4H2V4Zm2 6h16l-2 4-2-2-2 4-2-2-2 4-2-2-2 4-2-2V10Z'));
      break;
    case 'wild-west':
      svg.append(path('M7 4h10l2 10H5L7 4Zm-4 9 3 3h12l3-3 2 2c-2 4-6 6-11 6S3 19 1 15l2-2Z'));
      break;
    case 'gold-rush':
      svg.append(path('m9 3-2 6h10l-2-6H9ZM4 12l-3 8h10l-2-8H4Zm11 0-2 8h10l-3-8h-5Z'));
      break;
    case 'egypt':
      svg.append(path('M12 2 1 21h22L12 2Zm0 4 7.5 13H12V6Z'));
      break;
    case 'asian':
      svg.append(path('M6 2h12v3H6V2ZM4 7h16l2 5-2 5H4l-2-5 2-5Zm2 12h12v3H6v-3Z'));
      break;
    case 'table':
    case 'blackjack':
    case 'roulette':
    case 'baccarat':
    case 'poker':
      svg.append(path('M12 3c-2 4-8 7-8 11a4 4 0 0 0 7 2l-2 5h6l-2-5a4 4 0 0 0 7-2c0-4-6-7-8-11Z'));
      break;
    case 'instant-games':
    case 'instant-win':
    case 'tap':
      svg.append(path('M10 2a1.8 1.8 0 0 1 1.8 1.8v6.9l.5-.5a1.7 1.7 0 0 1 2.7.6 1.7 1.7 0 0 1 2.9.9 1.6 1.6 0 0 1 2.3 1.8l-1 4.1c-.7 2.6-2.2 4.4-5 4.4h-2.6c-1.8 0-3.1-.8-4.2-2.5l-3.8-6a1.8 1.8 0 0 1 2.8-2.2l1.8 1.9V3.8A1.8 1.8 0 0 1 10 2Z'));
      svg.append(path('M3.1 3.3 6 5.8 4.8 7.2 1.9 4.7l1.2-1.4ZM17.7 3.3l1.2 1.4L16 7.2l-1.2-1.4 2.9-2.5Z'));
      break;
    case 'arcade':
    case 'crash':
      svg.append(path('M14 3.1c2.1-.8 4.4-1.1 6.8-1l.1.1c.1 2.4-.2 4.7-1 6.8-1.1 3-3.2 5.5-6.3 7.3l-5.9-5.9C9.5 7.3 12 5.2 14 3.1ZM15 6.5a2 2 0 1 0 2.8 2.8A2 2 0 0 0 15 6.5ZM6.9 8.4 3.8 9 1 14l5.6-.8-1.2-1.3 1.5-3.5Zm8.7 8.7-.6 3.1L10 23l.8-5.6 1.3 1.2 3.5-1.5ZM5.8 15.4c-2 .4-3.7 2.1-3.8 6.6 4.5-.1 6.2-1.8 6.6-3.8l-2.8-2.8Z'));
      break;
    case 'top-picks':
    case 'picks':
      svg.append(path('m12 2.5 3 6 6.6 1-4.8 4.7 1.1 6.6-5.9-3.1-5.9 3.1 1.1-6.6L2.4 9.5l6.6-1 3-6Z'));
      break;
    case 'spooky':
      svg.append(path('M11 6V2.4c1.8.6 3.2.2 4.2-.9l1.1 1.4c-1 1.1-2 1.6-3.3 1.7V6h-2Z'));
      svg.append(path('M12 7C8.7 4.1 3.7 6.3 2.7 10.4c-1.4 5.7 2.3 11.1 7.1 10.1 1.1.8 3.3.8 4.4 0 4.8 1 8.5-4.4 7.1-10.1C20.3 6.3 15.3 4.1 12 7ZM6 10l4 2H6v-2Zm12 0v2h-4l4-2ZM6.5 14.5l2.5.8 1-.8 2 1.5 2-1.5 1 .8 2.5-.8L16 18H8l-1.5-3.5Z'));
      break;
    case 'megaways':
      svg.append(path('M13.5 2 4 14h6l-1 8L20 9h-6.3l-.2-7Z'));
      break;
    case 'jackpot':
      svg.append(path('M7 2h10v3h4v3c0 3-1.8 5-4.8 5.5-.7 1.3-1.8 2.2-3.2 2.5v3h4v3H7v-3h4v-3c-1.4-.3-2.5-1.2-3.2-2.5C4.8 13 3 11 3 8V5h4V2ZM5 7v1c0 1.7.8 2.8 2.1 3.3L7 7H5Zm12 0-.1 4.3C18.2 10.8 19 9.7 19 8V7h-2Z'));
      break;
    case 'fruit':
      svg.append(
        path('M15.2 3.1c-4.9 1.9-8 5.6-8.5 10.2l1.8.2c.4-3.6 2.7-6.6 6.1-8.3.2 2.8 1 5.8 2.2 8l1.6-.8c-1.3-2.5-2-5.5-1.9-8.6l-1.3-.7Z'),
        path('M15.5 3.1C11.5.7 8 2 6.5 5.8c4.4.9 7.5-.1 9-2.7Z'),
        shape('circle', { cx: '7', cy: '17', r: '4.5' }),
        shape('circle', { cx: '17', cy: '16', r: '4.5' }),
      );
      break;
    case 'adventure':
      svg.append(path('M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm5 5-7 3-3 7 7-3 3-7Z'));
      svg.append(path('m17 7-7 3 4 4 3-7Z'));
      break;
    case 'providers':
      svg.append(
        shape('circle', { cx: '10', cy: '5.5', r: '4' }),
        shape('rect', { x: '8.5', y: '8', width: '3', height: '8' }),
        shape('rect', { x: '16', y: '12.5', width: '4', height: '4', rx: '1' }),
        shape('rect', { x: '2', y: '15.5', width: '20', height: '6', rx: '1.75' }),
      );
      break;
    default:
      return createUiIcon('cards', 'game-shelf__icon');
  }
  return svg;
}
