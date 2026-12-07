export const CROPS_CACHE_PREFIX = 'doae_sisaket_cache_v7_';
export const CROPS_CACHE_TS_PREFIX = 'doae_sisaket_cache_ts_v7_';
export const CROPS_FRESH_MS = 60 * 1000;

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return null;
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
  try {
    store.setItem(CROPS_CACHE_PREFIX + suffix, payload);
    store.setItem(CROPS_CACHE_TS_PREFIX + suffix, tsStr);
    if (!monthName && cleanData.currentMonth) {
      store.setItem(CROPS_CACHE_PREFIX + cleanData.currentMonth, payload);
      store.setItem(CROPS_CACHE_TS_PREFIX + cleanData.currentMonth, tsStr);
    }
  } catch {}
}
