export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const gasUrl = process.env.GAS_API_URL;
  if (!gasUrl) {
    return res.status(500).json({ error: 'GAS_API_URL is not configured' });
  }

  try {
    const month = req.query?.month || '';
    const force = req.query?.force === 'true';
    const spreadsheetId = process.env.SPREADSHEET_ID;

    const targetUrl = new URL(gasUrl);
    targetUrl.searchParams.set('action', 'api');
    if (month) targetUrl.searchParams.set('month', month);
    if (force) targetUrl.searchParams.set('force', 'true');
    if (spreadsheetId) targetUrl.searchParams.set('spreadsheetId', spreadsheetId);

    const response = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      redirect: 'follow'
    });

    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();

    if (contentType.includes('text/html') || text.trim().startsWith('<!doctype') || text.trim().startsWith('<html')) {
      return res.status(502).json({
        error: 'Google Apps Script returned HTML instead of JSON. Ensure "Who has access" is set to "Anyone" and deploy a new version.'
      });
    }

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Backend response error' });
    }

    const data = JSON.parse(text);
    if (data && Array.isArray(data.districts)) {
      data.districts.forEach(d => {
        if (!d) return;
        delete d.reporterName;
        delete d.reporterPhone;
        delete d.channel;
        delete d.note;
      });
    }
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({ error: 'Failed to communicate with Google Sheets backend' });
  }
}
