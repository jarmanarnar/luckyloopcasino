import { GAME_ARTWORK } from './game-artwork.js';

export function createGameArt(game, { document: doc = document, eager = false, thumbnail = false } = {}) {
  const art = doc.createElement('span');
  art.className = 'game-launch__art';
  art.setAttribute('aria-hidden', 'true');
  const artwork = GAME_ARTWORK[game.id];
  art.dataset.artwork = artwork ? 'pending' : 'unavailable';
  const title = doc.createElement('span');
  title.textContent = game.title;
  title.hidden = Boolean(artwork);
  art.append(title);
  if (!artwork) return art;
  const image = doc.createElement('img');
  Object.assign(image, { className: 'game-cover', alt: '',
    width: artwork.width, height: artwork.height, loading: eager ? 'eager' : 'lazy', decoding: 'async' });
  image.dataset.optionalArtwork = 'true';
  image.setAttribute('aria-hidden', 'true');
  function failed() {
    image.hidden = true;
    title.hidden = false;
    art.dataset.artwork = 'unavailable';
  }
  function ready() {
    if (!image.complete || !image.naturalWidth) return;
    // Let the native async image decoder paint directly onto the reserved
    // surface. Waiting for a second decode() can hide a cached, paintable cover.
    image.hidden = false;
    title.hidden = true;
    art.dataset.artwork = 'ready';
  }
  image.addEventListener('load', ready);
  image.addEventListener('error', failed);
  art.append(image);
  if (thumbnail) {
    // Lazy images can use the laid-out card width. The first row and older
    // browsers use the card-sized fallback (the regular shelf card is 8rem).
    image.sizes = eager ? '8.5rem' : 'auto, 8.5rem';
    const thumbnailRoot = 'assets/game-thumbnails';
    const small = `${thumbnailRoot}/160/${game.id}.webp`;
    const large = `${thumbnailRoot}/320/${game.id}.webp`;
    image.srcset = artwork.width > 160
      ? `${small} 160w, ${large} ${Math.min(320, artwork.width)}w`
      : `${small} ${artwork.width}w`;
    image.src = small;
  } else {
    image.src = artwork.src;
  }
  // A responsive image can report zero width before the browser has selected
  // its first source. Only an actual error should expose the title fallback.
  if (image.complete) ready();
  return art;
}
