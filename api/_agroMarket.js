import { ENV_KEYS, requireEnv } from './_envConfig.js';
import { extractMarketPriceFeeds, buildMarketPayload, MARKET_FREQUENCIES } from '../src/shared/utils/marketFormat.js';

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

export async function fetchSisaketMarket(env = null, frequency = 'daily') {
  const selectedFrequency = MARKET_FREQUENCIES.includes(frequency) ? frequency : 'daily';
  const catalogBaseUrl = requireEnv(env, ENV_KEYS.OAE_CATALOG_API_URL);
  const catalogUrl = new URL(catalogBaseUrl);
  if (!catalogUrl.searchParams.has('q')) catalogUrl.searchParams.set('q', 'ราคา');
  if (!catalogUrl.searchParams.has('rows')) catalogUrl.searchParams.set('rows', '50');

  const catalogRaw = await fetchJson(catalogUrl.toString(), 10000);
  const feeds = extractMarketPriceFeeds(catalogRaw)
    .filter(feed => feed.frequencyKey === selectedFrequency);
  const priceFeedResults = [];

  for (let index = 0; index < feeds.length; index += 5) {
    const batch = feeds.slice(index, index + 5);
    const settled = await Promise.allSettled(
      batch.map(async feed => {
        const json = await fetchJson(feed.url, 8000);
        const rows = Array.isArray(json?.data) ? json.data : (Array.isArray(json) ? json : []);
        return { feed, rows };
      })
    );
    settled.forEach(result => {
      if (result.status === 'fulfilled') priceFeedResults.push(result.value);
    });
  }

  return buildMarketPayload(
    { catalogRaw, priceFeedResults, frequency: selectedFrequency },
    new Date()
  );
}
