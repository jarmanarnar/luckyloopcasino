import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { bundleApplication, bundleIndexStyles, preloadApplication } from './build-static.mjs';

export async function createPreviewAssets(source) {
  const assets = new Map();
  const watchers = new Map();
  let generation = 0, builtGeneration = -1, inFlight;
  function watchDirectory(directory) {
    if (watchers.has(directory)) return;
    const watcher = watch(directory, { persistent: false }, (_, filename) => {
      if (!filename || /\.(?:css|js|html)$/i.test(filename)) generation++;
    });
    watchers.set(directory, watcher);
  }
  async function refresh() {
    const buildGeneration = generation;
    const html = await readFile(path.join(source, 'index.html'), 'utf8');
    const [scripts, styles] = await Promise.all([
      bundleApplication(source, source),
      bundleIndexStyles(html, source, source),
    ]);
    for (const input of [...scripts.inputs, ...styles.inputs]) {
      watchDirectory(path.dirname(path.resolve(source, input)));
    }
    // Keep old content-hashed chunks available to tabs opened before an edit.
    for (const file of [...scripts.files, styles.file].filter(Boolean)) {
      assets.set(path.basename(file.path), Buffer.from(file.contents));
    }
    assets.set('index.html', Buffer.from(preloadApplication(styles.html, scripts.appChunk)));
    builtGeneration = buildGeneration;
  }
  function close() {
    for (const watcher of watchers.values()) watcher.close();
    assets.clear();
  }
  watchDirectory(source);
  try { await refresh(); } catch (error) { close(); throw error; }
  async function get(relative) {
    if (relative === 'index.html' && builtGeneration !== generation) {
      inFlight ??= refresh().catch(error => {
        // A multi-file edit can briefly leave imports unresolved. Keep serving
        // the complete previous preview until a new bundle is ready.
        console.warn('Preview rebuild failed; serving the previous build.', error.message);
      }).finally(() => { inFlight = undefined; });
      await inFlight;
    }
    return assets.get(relative) ?? null;
  }
  return { get, close };
}
