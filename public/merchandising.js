import { createMerchandisingTransport } from './merchandising-transport.js';
export { getNewArrivalGames } from './catalog-arrivals.js';

const christmasPicks = [
  'hacksaw-1396', 'relax-santa-s-stack', 'christmasapotsv1', 'dearsanta0000000',
  'avatarux-big-catch-xmas', 'christmasmorning', 'santavsrudolf000', 'christmasnanzav1',
  'christmascatchv1', 'jinglebellsbonan', 'dazzlemechrr96f1', 'fruitshopchristm',
];
const storageSignal = 'copcoin.catalog-layout.changed';

function validIds(input, allowed) {
  return [...new Set(Array.isArray(input) ? input : [])].filter(id => allowed.has(id));
}

function collectionTitle(value) {
  return typeof value === 'string' ? value.trim().slice(0, 80) : '';
}

function listOr(input, fallback) {
  return Array.isArray(input) ? input : fallback;
}

export function createMerchandising({
  games, families, collections, topPickIds, transport = createMerchandisingTransport(),
  eventTarget = globalThis.window,
}) {
  const knownGames = new Set(games.map(game => game.id));
  const familyGames = new Map(families.map(family => [
    family.id, new Set(family.gameIds ?? family.games.map(game => game.id)),
  ]));
  const initial = [
    { id: 'top-picks', title: 'Top Picks', kind: 'manual', gameIds: topPickIds },
    { id: 'new-arrivals', title: 'New Arrivals', kind: 'arrivals', gameIds: [] },
    { id: 'christmas-special', title: 'Christmas Special', kind: 'manual', gameIds: christmasPicks },
    ...collections.map(collection => ({
      id: collection.id, title: collection.title, kind: collection.id === 'megaways' ? 'rule' : 'manual',
      gameIds: collection.gameIds ?? collection.games.map(game => game.id),
    })),
  ];
  const initialById = new Map(initial.map(item => [item.id, item]));
  const initialRows = [
    { id: 'top-picks' }, { id: 'christmas-special' }, { id: 'new-arrivals' }, { id: 'popular' },
    ...families, { id: 'providers' },
    ...collections.map(item => ({ id: item.id, visible: false })),
  ].map(({ id, visible = true }) => ({ id, visible }));
  const initialFeatured = Object.fromEntries([...familyGames].map(([id, allowed]) =>
    [id, validIds(topPickIds, allowed)]));

  function normalize(raw) {
    const input = raw && typeof raw === 'object' ? raw : {};
    const saved = listOr(input.collections, []);
    const savedById = new Map(saved.filter(item => typeof item?.id === 'string').map(item => [item.id, item]));
    const editable = initial.map(item => {
      const selected = item.kind === 'manual' ? savedById.get(item.id)?.gameIds : null;
      return { ...item, builtin: true, gameIds: validIds(listOr(selected, item.gameIds), knownGames) };
    });
    const customRows = [];
    for (const [id, item] of savedById) {
      if (!/^custom-[a-z0-9-]{1,72}$/.test(id) || initialById.has(id)) continue;
      const title = collectionTitle(item.title);
      if (!title) continue;
      editable.push({ id, title, kind: 'manual', builtin: false, gameIds: validIds(item.gameIds, knownGames) });
      customRows.push({ id, visible: true });
    }
    const remaining = new Map([...initialRows, ...customRows].map(row => [row.id, row]));
    const rows = [];
    for (const row of listOr(input.rows, [])) {
      if (!remaining.has(row?.id)) continue;
      rows.push({ id: row.id, visible: typeof row.visible === 'boolean' ? row.visible : remaining.get(row.id).visible });
      remaining.delete(row.id);
    }
    const featured = Object.fromEntries([...familyGames].map(([id, allowed]) =>
      [id, validIds(listOr(input.featured?.[id], initialFeatured[id]), allowed)]));
    // Older layouts ranked the full catalog using their saved Top Picks.
    const previousGlobalOrder = listOr(savedById.get('top-picks')?.gameIds, topPickIds);
    featured.all = validIds(listOr(input.featured?.all, previousGlobalOrder), knownGames);
    return { featured, collections: editable, rows: [...rows, ...remaining.values()] };
  }

  let revision = transport.bundled.revision;
  let layout = normalize(transport.bundled.layout);
  let writable = false;
  let queue = Promise.resolve();
  const listeners = new Set();

  function apply(snapshot) {
    const changed = revision !== snapshot.revision || writable !== snapshot.writable;
    revision = snapshot.revision;
    writable = snapshot.writable;
    if (changed) {
      layout = normalize(snapshot.layout);
      for (const listener of listeners) listener();
    }
    return structuredClone(layout);
  }

  function serialize(operation) {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
  }

  function load() {
    return serialize(async () => apply(await transport.load()));
  }

  function update(change) {
    return serialize(async () => {
      // Apply edits to the latest shared revision. The server rejects a racing write.
      const draft = apply(await transport.load());
      if (!writable) throw new Error('Catalog editing is available in the local demo.');
      change(draft);
      const clean = normalize(draft);
      let saved;
      try {
        saved = await transport.save(revision, clean);
      } catch (error) {
        if (error.status === 409) apply(await transport.load());
        throw error;
      }
      const result = apply(saved);
      try { eventTarget?.localStorage.setItem(storageSignal, String(revision)); } catch {}
      return result;
    });
  }

  function refresh() { load().catch(() => {}); }
  eventTarget?.addEventListener('focus', refresh);
  eventTarget?.addEventListener('storage', event => { if (event.key === storageSignal) refresh(); });

  return {
    read: () => structuredClone(layout),
    get writable() { return writable; },
    load,
    update,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async createCollection(value) {
      const title = collectionTitle(value);
      if (!title) throw new Error('Enter a collection name.');
      const id = 'custom-' + crypto.randomUUID();
      await update(draft => {
        draft.collections.push({ id, title, kind: 'manual', builtin: false, gameIds: [] });
        draft.rows.push({ id, visible: true });
      });
      return id;
    },
  };
}
