import { ENV_KEYS, requireEnv, readOptionalEnv } from './_envConfig.js';
import {
  UPSTREAM_TIMEOUT_MS,
  isValidThaiMonthParam,
  stripPdpaFields,
  setSafeResponseHeader
} from './_security.js';

export default async function handler(req, res) {
  setSafeResponseHeader(res, 'X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let gasUrl;
  try {
    gasUrl = requireEnv(null, ENV_KEYS.GAS_API_URL);
  } catch {
    return res.status(500).json({ error: 'GAS_API_URL is not configured' });
  }

  try {
    const rawMonth = req.query?.month || '';
    if (!isValidThaiMonthParam(rawMonth)) {
      return res.status(400).json({ error: 'Invalid month query parameter' });
    }
    const month = typeof rawMonth === 'string' ? rawMonth.trim() : '';
    const force = req.query?.force === 'true';
    const spreadsheetId = readOptionalEnv(null, ENV_KEYS.SPREADSHEET_ID);

    const targetUrl = new URL(gasUrl);
    targetUrl.searchParams.set('action', 'api');
    if (month) targetUrl.searchParams.set('month', month);
    if (force) targetUrl.searchParams.set('force', 'true');
    if (spreadsheetId) targetUrl.searchParams.set('spreadsheetId', spreadsheetId);

    const response = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      redirect: 'follow',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
    });

    const contentType = response.headers?.get?.('content-type') || '';
    const text = await response.text();

    if (contentType.includes('text/html') || text.trim().startsWith('<!doctype') || text.trim().startsWith('<html')) {
      return res.status(502).json({ error: 'Upstream data service unavailable' });
    }

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Backend response error' });
    }

    const data = stripPdpaFields(JSON.parse(text));
    if (data && Array.isArray(data.districts)) {
      data.districts.forEach(d => {
        if (!d || typeof d !== 'object') return;
        delete d.reporterName;
        delete d.reporterPhone;
        delete d.channel;
        delete d.note;
      });
    }
    setSafeResponseHeader(
      res,
      'Cache-Control',
      force ? 'no-store' : 's-maxage=60, stale-while-revalidate=300'
    );
    return res.status(200).json(data);
  } catch (err) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      return res.status(504).json({ error: 'Upstream data service timed out' });
    }
    return res.status(502).json({ error: 'Failed to communicate with data service' });
  }
}
