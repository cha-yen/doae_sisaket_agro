const OFFICIAL_DISTRICTS = [
  'กันทรลักษ์', 'กันทรารมย์', 'ขุขันธ์', 'ขุนหาญ', 'น้ำเกลี้ยง',
  'โนนคูณ', 'บึงบูรพ์', 'เบญจลักษ์', 'ปรางค์กู่', 'พยุห์',
  'โพธิ์ศรีสุวรรณ', 'ไพรบึง', 'ภูสิงห์', 'เมืองจันทร์', 'เมืองศรีสะเกษ',
  'ยางชุมน้อย', 'ราษีไศล', 'วังหิน', 'ศรีรัตนะ', 'ศิลาลาด',
  'ห้วยทับทัน', 'อุทุมพรพิสัย'
];

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000;
const CYCLE_CLOSED_ERROR = 'ปิดรอบการบันทึกข้อมูลประจำเดือน (เปิดทุกวันที่ 1–25 ของเดือน)';
const NON_CURRENT_MONTH_ERROR = 'ไม่อนุญาตให้แก้ไขข้อมูลรอบเดือนย้อนหลังหรืออนาคต';

export function evaluateUpdateCycleGuard(month, nowDate = new Date()) {
  const baseDate = nowDate instanceof Date ? nowDate : new Date(nowDate);
  const bangkokDate = new Date(baseDate.getTime() + BANGKOK_OFFSET_MS);
  const day = bangkokDate.getUTCDate();
  const currentMonth = `${THAI_MONTHS[bangkokDate.getUTCMonth()]} ${bangkokDate.getUTCFullYear() + 543}`;

  if (day < 1 || day > 25) {
    return {
      allowed: false,
      status: 403,
      error: CYCLE_CLOSED_ERROR,
      currentMonth,
      day
    };
  }

  const targetMonth = typeof month === 'string' ? month.trim() : '';
  if (targetMonth && targetMonth !== currentMonth) {
    return {
      allowed: false,
      status: 403,
      error: NON_CURRENT_MONTH_ERROR,
      currentMonth,
      day
    };
  }

  return {
    allowed: true,
    status: 200,
    error: null,
    currentMonth,
    day
  };
}

export function resolveGasUpdateResponse(responseOk, responseStatus, result) {
  if (!responseOk || result?.status === 'error') {
    const errMessage = result?.message || result?.error || 'ไม่สามารถบันทึกข้อมูลได้';
    const isForbiddenLock =
      result?.code === 403 ||
      errMessage.includes('ปิดรอบ') ||
      errMessage.includes('ไม่อนุญาต') ||
      errMessage.includes('นอกช่วงเวลา');
    const status = isForbiddenLock ? 403 : (responseOk ? 400 : (responseStatus || 502));
    return {
      status,
      body: {
        status: 'error',
        error: errMessage,
        message: errMessage
      }
    };
  }
  return { status: 200, body: result };
}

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

    const requestedMonth = typeof body.month === 'string' ? body.month.trim() : '';
    const guard = evaluateUpdateCycleGuard(requestedMonth);
    if (!guard.allowed) {
      return res.status(guard.status).json({ error: guard.error });
    }

    const payload = {
      action: 'updateDistrict',
      district,
      month: requestedMonth,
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
    const mapped = resolveGasUpdateResponse(response.ok, response.status, result);
    return res.status(mapped.status).json(mapped.body);
  } catch (err) {
    return res.status(502).json({ error: 'Failed to submit update to Google Sheets backend' });
  }
}
