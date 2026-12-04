import { createGameArt } from './game-artwork-view.js';

export function gameCard(game, shelfId, { eager = false, observer } = {}) {
  const card = document.createElement('li');
  card.className = 'game-card';
  const button = document.createElement('button');
  button.className = 'game-launch';
  button.type = 'button';
  button.id = `game-${shelfId}-${game.id}`;
  button.dataset.game = game.id;
  button.dataset.provider = game.providerId;
  button.setAttribute('aria-label', `View ${game.title} by ${game.providerName}`);
  const provider = document.createElement('span');
  provider.className = 'game-provider-badge';
  provider.textContent = game.providerName;
  button.append(createGameArt(game, { thumbnail: true, eager, observer }), provider);
  card.append(button);
  return card;
}
