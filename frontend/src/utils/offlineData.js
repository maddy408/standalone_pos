import api from '../config/api';
import { cacheList, getCachedList, enqueueOutboxItem, newUuid, getPendingOutboxItemsByType } from '../db/db';
import { refreshPendingCount } from '../db/syncService';

/**
 * Online-first read with an offline fallback: try the server, cache whatever
 * comes back, and if the request can't even reach the server (no response —
 * genuine offline, not a 4xx/5xx from an online server) fall back to the
 * last cached copy instead of leaving the screen blank.
 *
 * @param {string} path - API path, e.g. '/suppliers'
 * @param {string} storeName - IndexedDB store to cache into (see db.js GENERIC_STORES)
 * @param {object} [params] - query params for the GET
 * @param {(data: any) => any[]} [extract] - pulls the array out of the response when it isn't the body itself
 */
export async function fetchWithCache(path, storeName, params = {}, extract = (d) => d) {
  try {
    const { data } = await api.get(path, { params });
    const rows = extract(data);
    const list = Array.isArray(rows) ? rows : [];
    if (list.length > 0) await cacheList(storeName, list);
    return { data: list, offline: false };
  } catch (err) {
    if (err.response) throw err; // a real server error while online — don't mask it with stale cache
    const cached = await getCachedList(storeName);
    return { data: cached, offline: true };
  }
}

/**
 * Online-first write with an offline queue fallback, generalizing the
 * pattern already used in POS.jsx to every create/record-payment screen.
 * Only a genuine network failure (no `err.response`) gets queued — a 4xx/5xx
 * from a reachable server is a real validation error and must surface as one.
 *
 * @param {string} type - sync operation type understood by SyncController::push()
 * @param {object} payload - must include a `uuid` the server can dedupe on
 * @param {() => Promise<any>} onlineCall - the normal axios call, e.g. () => api.post('/suppliers', payload)
 */
export async function submitOffline(type, payload, onlineCall) {
  try {
    const { data } = await onlineCall();
    return { data, offline: false };
  } catch (err) {
    if (err.response) throw err;
    const clientId = payload.uuid || newUuid();
    const queuedPayload = { ...payload, uuid: clientId };
    await enqueueOutboxItem({ client_id: clientId, type, payload: queuedPayload });
    refreshPendingCount();
    return { data: queuedPayload, offline: true };
  }
}

/**
 * Prepends not-yet-synced outbox rows of one `type` onto a list so a
 * record created offline shows up immediately instead of only appearing
 * after the next successful sync. Each row gets `_pendingSync: true` and
 * `id: <outbox client_id>` (a uuid, not a server id) so list keys/renders
 * work before the row has a real id — callers must disable row actions
 * that need a server id (edit/delete/view-ledger) while `_pendingSync` is set.
 *
 * @param {string} type - same sync operation type passed to submitOffline
 * @param {any[]} list - the server/cached rows already resolved for this screen
 */
export async function withPendingRows(type, list) {
  const pending = await getPendingOutboxItemsByType(type);
  if (pending.length === 0) return list;
  const pendingRows = pending.map((item) => ({
    ...item.payload,
    id: item.payload.id ?? item.client_id,
    _pendingSync: true,
    _clientId: item.client_id,
  }));
  return [...pendingRows, ...(Array.isArray(list) ? list : [])];
}
