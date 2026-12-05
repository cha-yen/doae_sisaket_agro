import { SISAKET_DISTRICTS_22 } from '../src/shared/constants/districts22.js';
import { buildWeatherPayload } from '../src/shared/utils/weatherFormat.js';
import { buildAirQualityPayload } from '../src/shared/utils/airQualityFormat.js';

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

export async function fetchSisaketWeather() {
  const lats = SISAKET_DISTRICTS_22.map(d => d.lat).join(',');
  const lons = SISAKET_DISTRICTS_22.map(d => d.lon).join(',');
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', lats);
  url.searchParams.set('longitude', lons);
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m');
  url.searchParams.set('hourly', 'temperature_2m,precipitation_probability,precipitation,weather_code');
  url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max');
  url.searchParams.set('timezone', 'Asia/Bangkok');
  url.searchParams.set('forecast_days', '7');

  const raw = await fetchJsonWithTimeout(url.toString(), 8000);
  return buildWeatherPayload(raw, SISAKET_DISTRICTS_22, new Date());
}

export async function fetchSisaketEnvironment() {
  const lats = SISAKET_DISTRICTS_22.map(d => d.lat).join(',');
  const lons = SISAKET_DISTRICTS_22.map(d => d.lon).join(',');
  const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
  url.searchParams.set('latitude', lats);
  url.searchParams.set('longitude', lons);
  url.searchParams.set('current', 'pm2_5,pm10,us_aqi');
  url.searchParams.set('hourly', 'pm2_5,pm10,us_aqi');
  url.searchParams.set('timezone', 'Asia/Bangkok');
  url.searchParams.set('past_days', '1');
  url.searchParams.set('forecast_days', '2');

  const raw = await fetchJsonWithTimeout(url.toString(), 8000);
  return buildAirQualityPayload(raw, SISAKET_DISTRICTS_22, new Date());
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const type = String(req.query?.type || 'weather').trim().toLowerCase();
  if (type !== 'weather' && type !== 'environment') {
    return res.status(400).json({ error: 'Unsupported agro data type' });
  }

  try {
    const payload = type === 'environment'
      ? await fetchSisaketEnvironment()
      : await fetchSisaketWeather();
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
    return res.status(200).json(payload);
  } catch (err) {
    return res.status(502).json({ error: 'Failed to fetch Sisaket agro data' });
  }
}
