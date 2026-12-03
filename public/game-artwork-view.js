import { GAME_ARTWORK } from './game-artwork.js';

const deferredSources = new WeakMap();

export function loadCardImage(image) {
  const start = deferredSources.get(image);
  if (start) {
    deferredSources.delete(image);
    start();
  }
}

export function setCardImageSource(image, observer, src, srcset) {
  function request() {
    if (srcset) image.srcset = srcset;
    image.src = src;
  }
  if (!observer) {
    request();
    return;
  }
  // Native lazy-loading may fetch several screens on a slow connection,
  // including covers clipped by the sides of a horizontal rail.
  deferredSources.set(image, () => {
    observer.unobserve(image);
    request();
  });
  observer.observe(image);
}

function showCoverFallback(art) {
  const [title, image] = art.children;
  image.hidden = true;
  title.hidden = false;
  art.dataset.artwork = 'unavailable';
}

export function createGameArt(game, { document: doc = document, eager = false, thumbnail = false, observer } = {}) {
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
  function ready() {
    if (!image.complete || !image.naturalWidth) return;
    // Let the native async image decoder paint directly onto the reserved
    // surface. Waiting for a second decode() can hide a cached, paintable cover.
    image.hidden = false;
    title.hidden = true;
    art.dataset.artwork = 'ready';
  }
  image.addEventListener('load', ready);
  image.addEventListener('error', () => showCoverFallback(art));
  art.append(image);
  if (thumbnail) {
    // Lazy images can use the laid-out card width. The first row and older
    // browsers use the card-sized fallback (the regular shelf card is 8rem).
    image.sizes = eager ? '8.5rem' : 'auto, 8.5rem';
    const thumbnailRoot = 'assets/game-thumbnails';
    const small = `${thumbnailRoot}/160/${game.id}.webp`;
    const large = `${thumbnailRoot}/320/${game.id}.webp`;
    const connection = doc.defaultView?.navigator?.connection;
    const compact = connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType);
    const candidates = !compact && artwork.width > 160
      ? `${small} 160w, ${large} ${Math.min(320, artwork.width)}w`
      : `${small} ${Math.min(160, artwork.width)}w`;
    setCardImageSource(image, observer, small, candidates);
  } else {
    image.src = artwork.src;
  }
  // A responsive image can report zero width before the browser has selected
  // its first source. Only an actual error should expose the title fallback.
  if (image.complete) ready();
  return art;
}

function cardsInView(root, bounds) {
  const cards = [];
  for (const track of root.querySelectorAll('.game-track, .provider-track')) {
    const rail = track.getBoundingClientRect();
    const top = Math.max(rail.top, bounds.top), bottom = Math.min(rail.bottom, bounds.bottom);
    const left = Math.max(rail.left, bounds.left), right = Math.min(rail.right, bounds.right);
    if (bottom <= top || right <= left) continue;
    for (const card of track.children) {
      const rect = card.getBoundingClientRect();
      if (rect.top >= bottom) break;
      if (rect.bottom > top && rect.left < right && rect.right > left && card.querySelector('button')) cards.push(card);
    }
  }
  return cards;
}

function showArtworkFallback(image) {
  if (image.naturalWidth || image.hidden) return;
  const art = image.closest('.game-launch__art');
  if (art) {
    showCoverFallback(art);
  } else {
    // A provider tile has no separate text label until its logo is unavailable.
    const name = image.ownerDocument.createElement('span');
    name.textContent = image.alt;
    image.after(name);
    image.hidden = true;
    image.addEventListener('load', () => { name.remove(); image.hidden = false; }, { once: true });
  }
}

export function waitForVisibleCardArtwork(root, { signal, bounds, timeoutMs = 2500 } = {}) {
  if (!root || signal?.aborted) return Promise.resolve([]);
  const view = root.ownerDocument.defaultView;
  const cards = cardsInView(root, bounds || { top: 0, left: 0, bottom: view.innerHeight, right: view.innerWidth });
  const pending = new Set(cards.map(card => card.querySelector('.game-cover, .provider-logo')).filter(Boolean));
  if (!pending.size) return Promise.resolve(cards);

  return new Promise(resolve => {
    const listeners = new AbortController();
    const timer = view.setTimeout(() => finish(true), timeoutMs);
    function finish(showNames = false) {
      listeners.abort();
      view.clearTimeout(timer);
      if (showNames) for (const image of pending) showArtworkFallback(image);
      resolve(signal?.aborted ? [] : cards);
    }
    signal?.addEventListener('abort', () => finish(signal.reason?.name === 'TimeoutError'), { once: true, signal: listeners.signal });
    for (const image of pending) {
      const done = () => {
        if (listeners.signal.aborted) return;
        pending.delete(image);
        if (!pending.size) finish();
      };
      const loaded = () => Promise.resolve(image.decode?.()).catch(() => {}).then(done);
      const failed = () => { showArtworkFallback(image); done(); };
      const options = { once: true, signal: listeners.signal };
      image.addEventListener('load', loaded, options);
      image.addEventListener('error', failed, options);
      image.loading = 'eager';
      loadCardImage(image);
      if (image.complete && image.naturalWidth) loaded();
      else if (image.complete && image.currentSrc) failed();
    }
  });
}

export function revealCards(cards) {
  if (!cards.length) return;
  const doc = cards[0].ownerDocument;
  if (doc.body.dataset.reduceMotion === 'true' || doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  cards.forEach((card, index) => {
    card.animate([
      { opacity: 0, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 180, delay: Math.min(index, 6) * 12, easing: 'ease-out', fill: 'backwards' });
  });
}
