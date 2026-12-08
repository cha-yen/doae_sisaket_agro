import { ENV_KEYS, readOptionalEnv } from './_envConfig.js';
import { buildWaterPayload } from '../src/shared/utils/waterFormat.js';

async function fetchJson(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`Upstream HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchSisaketWater(env = null) {
  const endpoints = [
    { key: ENV_KEYS.THAIWATER_DAM_API_URL, field: 'damRaw' },
    { key: ENV_KEYS.RID_RESERVOIR_API_URL, field: 'ridRaw' },
    { key: ENV_KEYS.THAIWATER_WATERLEVEL_API_URL, field: 'waterlevelRaw' },
    { key: ENV_KEYS.THAIWATER_RAIN_24H_API_URL, field: 'rainRaw' }
  ];

  const missingEnvKeys = [];
  const configured = [];
  for (const ep of endpoints) {
    const url = readOptionalEnv(env, ep.key);
    if (!url) missingEnvKeys.push(ep.key);
    else configured.push({ ...ep, url });
  }

  if (configured.length === 0) {
    const err = new Error('Water API URLs are not configured in .env');
    err.code = 'ENV_MISSING';
    throw err;
  }

  const settled = await Promise.allSettled(configured.map(ep => fetchJson(ep.url, 10000)));
  const rawMap = { damRaw: null, ridRaw: null, waterlevelRaw: null, rainRaw: null };
  let successCount = 0;

  settled.forEach((result, idx) => {
    if (result.status === 'fulfilled') {
      rawMap[configured[idx].field] = result.value;
      successCount += 1;
    }
  });

  if (successCount === 0) {
    throw new Error('All configured water API endpoints failed');
  }

  return buildWaterPayload({ ...rawMap, missingEnvKeys }, new Date());
}
