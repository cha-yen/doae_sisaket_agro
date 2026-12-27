export const CROPS_CACHE_PREFIX = 'doae_sisaket_cache_v7_';
export const CROPS_CACHE_TS_PREFIX = 'doae_sisaket_cache_ts_v7_';
export const CROPS_FRESH_MS = 60 * 1000;
const LEGACY_CACHE_RE = /^doae_sisaket_cache_(?:ts_)?v([1-6])_/;

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return null;
}

function listStorageKeys(store) {
  if (!store || typeof store.length !== 'number' || typeof store.key !== 'function') return [];
  const keys = [];
  for (let i = 0; i < store.length; i++) {
    const k = store.key(i);
    if (typeof k === 'string') keys.push(k);
  }
  return keys;
}

export function pruneLegacyCropsCache(storage = null) {
  const store = resolveStorage(storage);
  if (!store || typeof store.removeItem !== 'function') return 0;
  let removed = 0;
  try {
    for (const k of listStorageKeys(store)) {
      if (LEGACY_CACHE_RE.test(k)) {
        store.removeItem(k);
        removed++;
      }
    }
  } catch {}
  return removed;
}

function evictOldestCropsMonth(store, keepSuffix) {
  if (!store || typeof store.removeItem !== 'function') return false;
  let oldestSuffix = null;
  let oldestTs = Infinity;
  for (const k of listStorageKeys(store)) {
    if (!k.startsWith(CROPS_CACHE_PREFIX)) continue;
    const suffix = k.slice(CROPS_CACHE_PREFIX.length);
    if (suffix === keepSuffix) continue;
    const ts = Number(store.getItem(CROPS_CACHE_TS_PREFIX + suffix)) || 0;
    if (ts < oldestTs) {
      oldestTs = ts;
      oldestSuffix = suffix;
    }
  }
  if (!oldestSuffix) return false;
  store.removeItem(CROPS_CACHE_PREFIX + oldestSuffix);
  store.removeItem(CROPS_CACHE_TS_PREFIX + oldestSuffix);
  return true;
}

export function readCropsCache(monthName = '', nowMs = Date.now(), storage = null, normalizeFn = null) {
  const store = resolveStorage(storage);
  if (!store) return { data: null, ts: 0, ageMs: Infinity, isFresh: false };

  const suffix = monthName || 'latest';
  try {
    const raw = store.getItem(CROPS_CACHE_PREFIX + suffix);
    if (!raw) return { data: null, ts: 0, ageMs: Infinity, isFresh: false };
    const parsed = JSON.parse(raw);
    const normalized = typeof normalizeFn === 'function' ? normalizeFn(parsed) : parsed;
    if (!normalized || !Array.isArray(normalized.districts)) {
      return { data: null, ts: 0, ageMs: Infinity, isFresh: false };
    }
    const rawTs = store.getItem(CROPS_CACHE_TS_PREFIX + suffix);
    const ts = Number(rawTs) || 0;
    const ageMs = ts > 0 ? Math.max(0, nowMs - ts) : Infinity;
    return {
      data: normalized,
      ts,
      ageMs,
      isFresh: ageMs < CROPS_FRESH_MS
    };
  } catch {
    return { data: null, ts: 0, ageMs: Infinity, isFresh: false };
  }
}

export function writeCropsCache(monthName = '', cleanData, nowMs = Date.now(), storage = null) {
  const store = resolveStorage(storage);
  if (!store || !cleanData) return;

  const suffix = monthName || 'latest';
  const payload = JSON.stringify(cleanData);
  const tsStr = String(nowMs);
  const saveEntries = () => {
    store.setItem(CROPS_CACHE_PREFIX + suffix, payload);
    store.setItem(CROPS_CACHE_TS_PREFIX + suffix, tsStr);
    if (!monthName && cleanData.currentMonth) {
      store.setItem(CROPS_CACHE_PREFIX + cleanData.currentMonth, payload);
      store.setItem(CROPS_CACHE_TS_PREFIX + cleanData.currentMonth, tsStr);
    }
  };
  try {
    saveEntries();
  } catch {
    try {
      pruneLegacyCropsCache(store);
      evictOldestCropsMonth(store, suffix);
      saveEntries();
    } catch {}
  }
}
