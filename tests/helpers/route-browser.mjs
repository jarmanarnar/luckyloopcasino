export function routeBrowser(hash = '', state = null, storage = new Map()) {
  const listeners = new Map(), frames = new Map();
  let frameId = 0, index = 0;
  const entries = [{ url: new URL(`https://example.com/luckyloopcasino/${hash}`), state }];
  const emit = name => { for (const fn of listeners.get(name) || []) fn(); };
  const scope = {
    scrollX: 0, scrollY: 0,
    sessionStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    location: { get href() { return entries[index].url.href; }, get hash() { return entries[index].url.hash; } },
    history: {
      get state() { return entries[index].state; },
      replaceState(state, _title, url) { entries[index] = { state, url: new URL(url, entries[index].url) }; },
      pushState(state, _title, url) {
        const target = new URL(url, entries[index].url);
        entries.splice(index + 1); entries.push({ state, url: target }); index++;
      },
      back() { move(-1); },
    },
    addEventListener(name, fn) { if (!listeners.has(name)) listeners.set(name, []); listeners.get(name).push(fn); },
    requestAnimationFrame(fn) { frames.set(++frameId, fn); return frameId; },
    cancelAnimationFrame(id) { frames.delete(id); },
    scrollTo({ left, top }) { scope.scrollX = left; scope.scrollY = top; emit('scroll'); },
  };
  function move(direction) {
    const target = index + direction;
    if (target < 0 || target >= entries.length) return;
    index = target; emit('popstate'); emit('hashchange');
  }
  return { scope, move, entries, emit,
    flush() { const pending = [...frames.values()]; frames.clear(); pending.forEach(fn => fn()); },
    scroll(y) { scope.scrollY = y; emit('scroll'); },
    manualHash(hash) {
      const url = new URL(hash, scope.location.href);
      entries.splice(index + 1); entries.push({ url, state: null }); index++;
      emit('hashchange');
    },
  };
}
