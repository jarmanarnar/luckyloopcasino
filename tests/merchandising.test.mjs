import assert from 'node:assert/strict';
import test from 'node:test';
import { createMerchandising, getNewArrivalGames } from '../public/merchandising.js';

function server() {
  let snapshot = { revision: 0, layout: null };
  return {
    bundled: { ...snapshot },
    load: async () => ({ ...structuredClone(snapshot), writable: true }),
    save: async (revision, layout) => {
      assert.equal(revision, snapshot.revision);
      snapshot = { revision: revision + 1, layout: structuredClone(layout) };
      return { ...structuredClone(snapshot), writable: true };
    },
  };
}

function store(transport) {
  return createMerchandising({
    games: [{ id: 'slot1' }, { id: 'slot2' }, { id: 'card' }],
    families: [{ id: 'slots', gameIds: ['slot1', 'slot2'] }, { id: 'table', gameIds: ['card'] }],
    collections: [{ id: 'fruit', title: 'Fruit Games', gameIds: ['slot2'] }],
    topPickIds: ['slot2', 'card'],
    eventTarget: null,
    transport,
  });
}

test('shared editorial choices persist across clients, support deliberate empty selections, and never pin a game outside its family', async () => {
  const transport = server();
  const editor = store(transport);
  const viewer = store(transport);
  assert.deepEqual(editor.read().featured, { slots: ['slot2'], table: ['card'], all: ['slot2', 'card'] });
  await editor.update(draft => {
    draft.featured.slots = ['slot1', 'card', 'missing', 'slot1'];
    draft.featured.table = [];
    draft.featured.all = ['slot1', 'unknown', 'slot1'];
    draft.collections.find(item => item.id === 'top-picks').gameIds = [];
    draft.rows.reverse().forEach(row => { row.visible = false; });
  });
  await viewer.load();
  const state = viewer.read();
  assert.deepEqual(state.featured, { slots: ['slot1'], table: [], all: ['slot1'] });
  assert.deepEqual(state.collections.find(item => item.id === 'top-picks').gameIds, []);
  assert.ok(state.rows.every(row => !row.visible));
  assert.equal(state.rows[0].id, 'fruit');
  assert.ok(state.rows.some(row => row.id === 'providers'));
});

test('a saved catalog keeps its previous global order while future collection edits are independent', async () => {
  const transport = server();
  const legacy = store(transport).read();
  delete legacy.featured.all;
  legacy.collections.find(item => item.id === 'top-picks').gameIds = ['card'];
  await transport.save(0, legacy);
  const editor = store(transport);
  assert.deepEqual((await editor.load()).featured.all, ['card']);
  await editor.update(draft => { draft.collections.find(item => item.id === 'top-picks').gameIds = ['slot2']; });
  assert.deepEqual(editor.read().featured.all, ['card']);
  await editor.update(draft => { draft.featured.all = []; });
  assert.deepEqual((await store(transport).load()).featured.all, []);
});

test('custom collections keep a stable link through renames, preserve manual order and remove their lobby row on deletion', async () => {
  const editor = store(server());
  const id = await editor.createCollection('  Slots  ');
  assert.match(id, /^custom-/);
  assert.ok(editor.read().rows.some(row => row.id === id && row.visible));
  await editor.update(draft => {
    const item = draft.collections.find(item => item.id === id);
    item.title = 'After Hours';
    item.gameIds = ['card', 'slot2', 'card'];
  });
  assert.deepEqual(editor.read().collections.find(item => item.id === id), {
    id, title: 'After Hours', builtin: false, kind: 'manual', gameIds: ['card', 'slot2'],
  });
  await editor.update(draft => { draft.collections = draft.collections.filter(item => item.id !== id); });
  assert.ok(editor.read().rows.every(row => row.id !== id));
  await assert.rejects(editor.createCollection('  '), /name/);
});

test('Popular is a system lobby row and older layouts preserve its position and visibility without exposing it as a collection', async () => {
  const transport = server();
  const previous = store(transport).read();
  assert.ok(previous.rows.some(row => row.id === 'popular' && row.visible));
  previous.collections.push({ id: 'popular', title: 'Popular', kind: 'popular', builtin: true, gameIds: [] });
  previous.rows = [{ id: 'popular', visible: false }, ...previous.rows.filter(row => row.id !== 'popular')];
  await transport.save(0, previous);
  const editor = store(transport);
  const layout = await editor.load();
  assert.ok(layout.collections.every(item => item.id !== 'popular'));
  assert.deepEqual(layout.rows[0], { id: 'popular', visible: false });
  assert.deepEqual(layout.featured, previous.featured);
});

test('edits are replayed against latest server state and concurrent operations on one store are serialized', async () => {
  const transport = server();
  const first = store(transport);
  const second = store(transport);
  await first.update(draft => { draft.featured.table = []; });
  const ids = await Promise.all([second.createCollection('First'), second.createCollection('Second')]);
  assert.ok(ids.every(id => second.read().collections.some(item => item.id === id)));
  assert.deepEqual(second.read().featured.table, []);
});

test('read-only and failed writes never present unsaved edits as shared', async () => {
  const transport = server();
  const editor = store(transport);
  transport.save = async () => { throw Object.assign(new Error('conflict'), { status: 409 }); };
  await assert.rejects(editor.update(draft => { draft.featured.slots = []; }), /conflict/);
  assert.deepEqual(editor.read().featured.slots, ['slot2']);
  transport.load = async () => ({ ...transport.bundled, writable: false });
  await assert.rejects(editor.createCollection('Unpublished'), /local demo/);
  assert.equal(editor.writable, false);
});

test('new arrivals rank catalog imports, use the verified batch and exclude unknown addition dates', () => {
  const batch = { id: 'relax-money-plane' };
  const preceding = { id: 'older', catalogAddedAt: '2026-01-01' };
  const future = { id: 'more-recent', catalogAddedAt: '2026-12-03' };
  assert.deepEqual(getNewArrivalGames([
    { id: 'unknown', releaseDate: '2027-01-05' }, preceding, batch, future, { id: 'relax-made-up' },
  ]), [future, batch, preceding]);
  const allDated = Array.from({ length: 40 }, (_, id) => ({ id, catalogAddedAt: '2026-10-01' }));
  assert.deepEqual(getNewArrivalGames(allDated), allDated.slice(0, 35));
});
