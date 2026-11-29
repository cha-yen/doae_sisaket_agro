const OFFICIAL_DISTRICTS = [
  'กันทรลักษ์', 'กันทรารมย์', 'ขุขันธ์', 'ขุนหาญ', 'น้ำเกลี้ยง',
  'โนนคูณ', 'บึงบูรพ์', 'เบญจลักษ์', 'ปรางค์กู่', 'พยุห์',
  'โพธิ์ศรีสุวรรณ', 'ไพรบึง', 'ภูสิงห์', 'เมืองจันทร์', 'เมืองศรีสะเกษ',
  'ยางชุมน้อย', 'ราษีไศล', 'วังหิน', 'ศรีรัตนะ', 'ศิลาลาด',
  'ห้วยทับทัน', 'อุทุมพรพิสัย'
];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const gasUrl = process.env.GAS_API_URL;
  if (!gasUrl) {
    return res.status(500).json({ error: 'GAS_API_URL is not configured' });
  }

  try {
    const body = req.body || {};
    const district = typeof body.district === 'string' ? body.district.trim() : '';

    if (!district || !OFFICIAL_DISTRICTS.includes(district)) {
      return res.status(400).json({ error: 'Invalid or missing official district name' });
    }

    const payload = {
      action: 'updateDistrict',
      district,
      month: typeof body.month === 'string' ? body.month.trim() : '',
      crops: body.crops || {},
      reporterName: typeof body.reporterName === 'string' ? body.reporterName.trim() : '',
      reporterPhone: typeof body.reporterPhone === 'string' ? body.reporterPhone.trim() : '',
      channel: 'Dashboard',
      spreadsheetId: process.env.SPREADSHEET_ID || ''
    };

    const response = await fetch(gasUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload),
      redirect: 'follow'
    });

    const result = await response.json();
    return res.status(200).json(result);
  } catch (err) {
    return res.status(502).json({ error: 'Failed to submit update to Google Sheets backend' });
  }
}
