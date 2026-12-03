// Local storage layer (IndexedDB). No server, no account. Designed so a sync layer can be added later:
// every record has a stable string id, created/updated timestamps, and an `owner` field ('local').
const DB_NAME = 'captionmate';
const DB_VERSION = 1;
const STORES = ['items', 'projects', 'templates'];
let dbp = null;

function open() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) return reject(new Error('no-indexeddb'));
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const s of STORES) {
        if (!db.objectStoreNames.contains(s)) {
          const os = db.createObjectStore(s, { keyPath: 'id' });
          os.createIndex('updated', 'updated');
          if (s === 'items') { os.createIndex('kind', 'kind'); os.createIndex('projectId', 'projectId'); }
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('idb-open-failed'));
    req.onblocked = () => reject(new Error('idb-blocked'));
  });
  dbp.catch(() => { dbp = null; });
  return dbp;
}

function tx(store, mode, fn) {
  return open().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    let result;
    const r = fn(t.objectStore(store));
    if (r && 'onsuccess' in r) r.onsuccess = () => { result = r.result; };
    t.oncomplete = () => resolve(result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error('tx-aborted'));
  }));
}

export const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export async function isAvailable() {
  try { await open(); return true; } catch { return false; }
}
export const put = (store, rec) => {
  const now = Date.now();
  rec = { owner: 'local', created: now, ...rec, id: rec.id || uid(store[0]), updated: now };
  return tx(store, 'readwrite', (s) => s.put(rec)).then(() => rec);
};
export const get = (store, id) => tx(store, 'readonly', (s) => s.get(id));
export const all = (store) => tx(store, 'readonly', (s) => s.getAll()).then((r) => (r || []).sort((a, b) => b.updated - a.updated));
export const del = (store, id) => tx(store, 'readwrite', (s) => s.delete(id));
export const clear = (store) => tx(store, 'readwrite', (s) => s.clear());

export async function deleteProject(id) {
  const items = await all('items');
  for (const it of items) if (it.projectId === id) await del('items', it.id);
  await del('projects', id);
}

// ---- backup (never includes API keys) ----
const blobToDataUrl = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
export async function exportAll() {
  const out = { app: 'CaptionMate', version: 1, exported: new Date().toISOString(), items: [], projects: await all('projects'), templates: await all('templates'), prefs: {} };
  for (const it of await all('items')) {
    const c = { ...it };
    if (c.blob instanceof Blob) { c.blobData = await blobToDataUrl(c.blob); delete c.blob; }
    out.items.push(c);
  }
  for (const k of Object.keys(localStorage)) if (k.startsWith('cm_pref_')) out.prefs[k] = localStorage.getItem(k);
  return out;
}
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const okId = (x) => typeof x === 'string' && x.length > 0 && x.length <= 80;
const okImg = (u) => typeof u === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u) && u.length < 12e6;
/** Validate a backup completely before writing anything, so a damaged or hostile file changes nothing. */
export function validateBackup(data) {
  if (!isObj(data) || data.app !== 'CaptionMate' || data.version !== 1 || !Array.isArray(data.items)) throw new Error('bad-backup');
  if (data.items.length > 5000 || (data.projects || []).length > 500 || (data.templates || []).length > 500) throw new Error('bad-backup');
  if (data.projects !== undefined && !Array.isArray(data.projects)) throw new Error('bad-backup');
  if (data.templates !== undefined && !Array.isArray(data.templates)) throw new Error('bad-backup');
  for (const x of [...data.items, ...(data.projects || []), ...(data.templates || [])]) if (!isObj(x) || !okId(x.id)) throw new Error('bad-backup');
  for (const it of data.items) if (it.blobData !== undefined && !okImg(it.blobData)) throw new Error('bad-backup');
  if (data.prefs !== undefined && !isObj(data.prefs)) throw new Error('bad-backup');
  for (const [k, v] of Object.entries(data.prefs || {})) {
    if (!/^cm_pref_[a-z0-9_]{1,40}$/i.test(k) || typeof v !== 'string' || v.length > 20000) throw new Error('bad-backup');
    try { JSON.parse(v); } catch { throw new Error('bad-backup'); }
  }
  return true;
}
export async function importAll(data) {
  validateBackup(data);
  for (const p of data.projects || []) await put('projects', { ...p, updated: undefined });
  for (const t of data.templates || []) await put('templates', t);
  for (const it of data.items) {
    const c = { ...it };
    if (c.blobData) { c.blob = await (await fetch(c.blobData)).blob(); delete c.blobData; }
    await put('items', c);
  }
  for (const [k, v] of Object.entries(data.prefs || {})) localStorage.setItem(k, v);
}
export async function wipeAll() {
  for (const s of STORES) await clear(s);
  for (const k of Object.keys(localStorage)) if (k.startsWith('cm_')) localStorage.removeItem(k);
  for (const k of Object.keys(sessionStorage)) if (k.startsWith('cm_')) sessionStorage.removeItem(k);
}
export async function usage() {
  try { const e = await navigator.storage.estimate(); return e; } catch { return null; }
}

// ---- preferences (non-secret) ----
export const pref = {
  get(k, d) { try { const v = localStorage.getItem('cm_pref_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('cm_pref_' + k, JSON.stringify(v)); } catch { /* storage blocked */ } },
};
