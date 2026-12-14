import { SISAKET_DISTRICTS_22 } from '../src/shared/constants/districts22.js';
import { buildWeatherPayload } from '../src/shared/utils/weatherFormat.js';
import { buildAirQualityPayload, buildGistdaAirQualityPayload } from '../src/shared/utils/airQualityFormat.js';
import { ENV_KEYS, readOptionalEnv, requireEnv } from './_envConfig.js';
import { fetchSisaketWater } from './_agroWater.js';
import { fetchSisaketMarket } from './_agroMarket.js';
import { getMarketCachePolicy, MARKET_FREQUENCIES } from '../src/shared/utils/marketFormat.js';

export const SUPPORTED_AGRO_TYPES = new Set(['weather', 'environment', 'gistda', 'water', 'market']);

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`Upstream HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchSisaketWeather(env = null) {
  const baseUrl = requireEnv(env, ENV_KEYS.OPEN_METEO_WEATHER_URL);
  const apiKey = readOptionalEnv(env, ENV_KEYS.OPEN_METEO_API_KEY);
  const lats = SISAKET_DISTRICTS_22.map(d => d.lat).join(',');
  const lons = SISAKET_DISTRICTS_22.map(d => d.lon).join(',');
  const url = new URL(baseUrl);
  url.searchParams.set('latitude', lats);
  url.searchParams.set('longitude', lons);
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m');
  url.searchParams.set('hourly', 'temperature_2m,precipitation_probability,precipitation,weather_code');
  url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max');
  url.searchParams.set('timezone', 'Asia/Bangkok');
  url.searchParams.set('forecast_days', '7');
  if (apiKey) url.searchParams.set('apikey', apiKey);

  const raw = await fetchJsonWithTimeout(url.toString(), 8000);
  return buildWeatherPayload(raw, SISAKET_DISTRICTS_22, new Date());
}

export async function fetchSisaketEnvironment(env = null) {
  const baseUrl = requireEnv(env, ENV_KEYS.OPEN_METEO_AIR_QUALITY_URL);
  const apiKey = readOptionalEnv(env, ENV_KEYS.OPEN_METEO_API_KEY);
  const lats = SISAKET_DISTRICTS_22.map(d => d.lat).join(',');
  const lons = SISAKET_DISTRICTS_22.map(d => d.lon).join(',');
  const url = new URL(baseUrl);
  url.searchParams.set('latitude', lats);
  url.searchParams.set('longitude', lons);
  url.searchParams.set('current', 'pm2_5,pm10,us_aqi');
  url.searchParams.set('hourly', 'pm2_5,pm10,us_aqi');
  url.searchParams.set('timezone', 'Asia/Bangkok');
  url.searchParams.set('past_days', '1');
  url.searchParams.set('forecast_days', '2');
  if (apiKey) url.searchParams.set('apikey', apiKey);

  const raw = await fetchJsonWithTimeout(url.toString(), 8000);
  return buildAirQualityPayload(raw, SISAKET_DISTRICTS_22, new Date());
}

export async function fetchSisaketGistdaPm25(env = null) {
  const baseUrl = requireEnv(env, ENV_KEYS.GISTDA_PM25_API_URL);
  const url = new URL(baseUrl);
  if (!url.searchParams.has('pv_idn')) {
    url.searchParams.set('pv_idn', '33');
  }
  const raw = await fetchJsonWithTimeout(url.toString(), 9000);
  if (!Array.isArray(raw?.data) || raw.data.length === 0) {
    const err = new Error('GISTDA_PM25_API_URL returned no district records — verify getPm25byAmphoe in .env.example');
    err.code = 'ENV_MISSING';
    throw err;
  }
  return buildGistdaAirQualityPayload(raw, SISAKET_DISTRICTS_22, new Date());
}

export async function fetchAgroByType(type, env = null, options = {}) {
  if (type === 'environment') return fetchSisaketEnvironment(env);
  if (type === 'gistda') return fetchSisaketGistdaPm25(env);
  if (type === 'water') return fetchSisaketWater(env);
  if (type === 'market') return fetchSisaketMarket(env, options.frequency);
  return fetchSisaketWeather(env);
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const type = String(req.query?.type || 'weather').trim().toLowerCase();
  if (!SUPPORTED_AGRO_TYPES.has(type)) {
    return res.status(400).json({ error: 'Unsupported agro data type' });
  }
  const frequency = String(req.query?.frequency || 'daily').trim().toLowerCase();
  if (type === 'market' && !MARKET_FREQUENCIES.includes(frequency)) {
    return res.status(400).json({ error: 'Unsupported market frequency' });
  }
  const forceRefresh = type === 'market' && String(req.query?.refresh || '') === '1';

  try {
    const payload = await fetchAgroByType(type, process.env, { frequency });
    if (type === 'market') {
      const cachePolicy = getMarketCachePolicy(frequency, forceRefresh);
      res.setHeader('Cache-Control', cachePolicy.browser);
      if (cachePolicy.cdn) {
        res.setHeader('CDN-Cache-Control', cachePolicy.cdn);
        res.setHeader('Vercel-CDN-Cache-Control', cachePolicy.cdn);
      }
    } else {
      res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
    }
    return res.status(200).json(payload);
  } catch (err) {
    if (err?.code === 'ENV_MISSING') {
      return res.status(500).json({ error: err.message });
    }
    return res.status(502).json({ error: 'Failed to fetch Sisaket agro data' });
  }
}
