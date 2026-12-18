export const OFFICIAL_CROPS = [
  'ข้าวขาวดอกมะลิ 105',
  'หอมแดง',
  'กระเทียม',
  'พริก',
  'ข้าวโพดเลี้ยงสัตว์',
  'มันสำปะหลังโรงงาน',
  'อ้อยโรงงาน',
  'ทุเรียน',
  'ส้มโอ',
  'มะพร้าว',
  'ยางพารา',
  'ปาล์มน้ำมัน'
];

export const UPSTREAM_TIMEOUT_MS = 15000;
const MAX_CROP_METRIC_VALUE = 10000000;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const OFFICIAL_CROP_SET = new Set(OFFICIAL_CROPS);
const THAI_MONTH_PARAM_RE = /^[\u0E01-\u0E3A\u0E40-\u0E4E]+\s+\d{4}$/;

export function setSafeResponseHeader(res, key, value) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader(key, value);
  }
}

export function isValidThaiMonthParam(value) {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed === '') return true;
  if (trimmed.length > 40) return false;
  return THAI_MONTH_PARAM_RE.test(trimmed);
}

export function sanitizeExternalHttpsUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function neutralizeSheetFormulaText(value, maxLen = 120) {
  if (typeof value !== 'string') return '';
  const cleaned = value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
  if (!cleaned) return '';
  if (/^[=+\-@]/.test(cleaned)) {
    return `'${cleaned}`;
  }
  return cleaned;
}

export function sanitizeReporterPhone(value, maxLen = 20) {
  if (typeof value !== 'string') return '';
  return value.replace(/[^\d-]/g, '').slice(0, maxLen);
}

export function sanitizeCropsPayload(rawCrops) {
  if (rawCrops === undefined || rawCrops === null) {
    return { valid: true, crops: {} };
  }
  if (typeof rawCrops !== 'object' || Array.isArray(rawCrops)) {
    return { valid: false, error: 'Invalid crops payload structure' };
  }

  const cleanCrops = {};
  const keys = Object.keys(rawCrops);
  if (keys.length > OFFICIAL_CROPS.length) {
    return { valid: false, error: 'Too many crop entries in payload' };
  }

  for (const key of keys) {
    if (FORBIDDEN_KEYS.has(key) || !OFFICIAL_CROP_SET.has(key)) {
      return { valid: false, error: 'Invalid or unsupported crop name' };
    }
    const entry = rawCrops[key];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      return { valid: false, error: 'Invalid crop metric entry' };
    }
    const rawArea = entry.area === '' || entry.area === undefined || entry.area === null ? 0 : Number(entry.area);
    const rawHH = entry.hh === '' || entry.hh === undefined || entry.hh === null ? 0 : Number(entry.hh);
    if (
      !Number.isFinite(rawArea) || rawArea < 0 || rawArea > MAX_CROP_METRIC_VALUE ||
      !Number.isFinite(rawHH) || rawHH < 0 || rawHH > MAX_CROP_METRIC_VALUE
    ) {
      return { valid: false, error: 'Crop metrics must be valid non-negative numbers' };
    }
    cleanCrops[key] = {
      area: Math.round(rawArea * 100) / 100,
      hh: Math.round(rawHH)
    };
  }

  return { valid: true, crops: cleanCrops };
}

export function stripPdpaFields(data) {
  if (!data || typeof data !== 'object') return data;
  if (Array.isArray(data.districts)) {
    data.districts.forEach(d => {
      if (!d || typeof d !== 'object') return;
      delete d.reporterName;
      delete d.reporterPhone;
      delete d.channel;
      delete d.note;
    });
  }
  if (typeof data.formUrl === 'string') {
    data.formUrl = sanitizeExternalHttpsUrl(data.formUrl);
  }
  return data;
}
