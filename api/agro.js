import { SISAKET_DISTRICTS_22 } from '../src/shared/constants/districts22.js';
import { buildWeatherPayload } from '../src/shared/utils/weatherFormat.js';

export async function fetchSisaketWeather() {
  const lats = SISAKET_DISTRICTS_22.map(d => d.lat).join(',');
  const lons = SISAKET_DISTRICTS_22.map(d => d.lon).join(',');
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', lats);
  url.searchParams.set('longitude', lons);
  url.searchParams.set('current', 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m');
  url.searchParams.set('daily', 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max');
  url.searchParams.set('timezone', 'Asia/Bangkok');
  url.searchParams.set('forecast_days', '7');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }
    const raw = await response.json();
    return buildWeatherPayload(raw, SISAKET_DISTRICTS_22, new Date());
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const type = String(req.query?.type || 'weather').trim().toLowerCase();
  if (type !== 'weather') {
    return res.status(400).json({ error: 'Unsupported agro data type' });
  }

  try {
    const payload = await fetchSisaketWeather();
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
    return res.status(200).json(payload);
  } catch (err) {
    return res.status(502).json({ error: 'Failed to fetch Sisaket weather data' });
  }
}
