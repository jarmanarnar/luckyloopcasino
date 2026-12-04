import bundled from './merchandising-layout.js';
import { canEditLocalCatalog } from './catalog-editor-access.js';

export function createMerchandisingTransport() {
  const location = globalThis.location;
  const local = location && canEditLocalCatalog(location.hostname);
  const endpoint = local ? new URL('api/catalog-layout', location.href) : null;
  async function load() {
    if (endpoint) {
      try {
        const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(3000) });
        if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
          const snapshot = await response.json();
          if (snapshot.writable === true && Number.isSafeInteger(snapshot.revision)) return snapshot;
        }
      } catch { /* The static build can always browse its bundled layout. */ }
    }
    return { ...bundled, writable: false };
  }
  async function save(revision, layout) {
    if (!endpoint) throw new Error('Catalog editing requires the local demo server.');
    const response = await fetch(endpoint, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ revision, layout }),
    });
    if (!response.ok) {
      const error = new Error(response.status === 409 ? 'The catalog changed in another editor.' : 'Could not save the catalog.');
      error.status = response.status;
      throw error;
    }
    return response.json();
  }
  return { bundled, load, save };
}
