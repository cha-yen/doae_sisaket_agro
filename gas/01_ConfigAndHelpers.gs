function getScriptProp_(key, defaultVal = '') {
  try {
    const props = PropertiesService.getScriptProperties();
    const direct = props.getProperty(key);
    if (direct !== null && direct !== undefined && String(direct).trim() !== '') {
      return String(direct).trim();
    }
    if (typeof props.getProperties === 'function') {
      const target = String(key || '').trim().toUpperCase();
      const all = props.getProperties() || {};
      const matchedKey = Object.keys(all).find(k => String(k || '').trim().toUpperCase() === target);
      if (matchedKey) {
        const val = String(all[matchedKey] || '').trim();
        if (val !== '') return val;
      }
    }
    return defaultVal;
  } catch (err) {
    return defaultVal;
  }
}

const CONFIG = {
  get SPREADSHEET_ID() { return getScriptProp_('SPREADSHEET_ID', ''); },
  get FORM_ID() { return getScriptProp_('FORM_ID', ''); },
  get DEFAULT_FORM_URL() { return getScriptProp_('DEFAULT_FORM_URL', ''); },
  get DASHBOARD_URL() { return getScriptProp_('DASHBOARD_URL', 'https://doae-sisaket-agro.vercel.app/'); },
  TOTAL_DISTRICTS: 22,
  SCRIPT_VERSION: 'v2.25.4',
  PLANTING_SURVEY_SHEET: 'ข้อมูลสำรวจการเพาะปลูก',
  get CONTACT_NAME() { return getScriptProp_('CONTACT_NAME', '') || getScriptProp_('ADMIN_CONTACT_NAME', ''); },
  get CONTACT_PHONE() { return getScriptProp_('CONTACT_PHONE', '') || getScriptProp_('ADMIN_CONTACT_PHONE', ''); },
  get CONTACT_UNIT() { return getScriptProp_('CONTACT_UNIT', 'กลุ่มยุทธศาสตร์และสารสนเทศ'); },
  OFFICE_NAME: 'สำนักงานเกษตรจังหวัดศรีสะเกษ'
};

function extractFormIdFromUrl_(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.indexOf('/forms/d/e/') !== -1) return '';
  const match = url.match(/\/forms\/d\/([a-zA-Z0-9_-]+)/) || url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return (match && match[1] !== 'e') ? match[1] : '';
}

function ensureSheetDimensions_(sheet, minRows = 35, minCols = 32) {
  if (!sheet) return;
  try {
    const currentCols = sheet.getMaxColumns();
    if (currentCols < minCols) {
      sheet.insertColumnsAfter(currentCols, minCols - currentCols);
    }
  } catch (err) {}
  try {
    const currentRows = sheet.getMaxRows();
    if (currentRows < minRows) {
      sheet.insertRowsAfter(currentRows, minRows - currentRows);
    }
  } catch (err) {}
}

function getSpreadsheet_(customIdParam) {
  const customId = (customIdParam && customIdParam.trim()) ? customIdParam.trim() : CONFIG.SPREADSHEET_ID;
  if (customId && customId.trim() !== '') {
    return SpreadsheetApp.openById(customId.trim());
  }
  return SpreadsheetApp.getActiveSpreadsheet();
}

function getForm_(customSpreadsheetId) {
  let formId = CONFIG.FORM_ID;
  if (formId && formId.trim() !== '') {
    try { return FormApp.openById(formId.trim()); } catch (err) {}
  }
  try {
    const ss = getSpreadsheet_(customSpreadsheetId);
    const formUrl = ss.getFormUrl() || CONFIG.DEFAULT_FORM_URL;
    if (formUrl) {
      const extId = extractFormIdFromUrl_(formUrl);
      if (extId) {
        try { return FormApp.openById(extId); } catch (e) {}
      }
      const form = FormApp.openByUrl(formUrl);
      if (form) {
        try {
          const realId = form.getId();
          if (realId && realId !== formId) {
            try { PropertiesService.getScriptProperties().setProperty('FORM_ID', realId); } catch (e) {}
            try { return FormApp.openById(realId); } catch (e) {}
          }
        } catch (e) {}
        return form;
      }
    }
  } catch (err) {}
  return null;
}
const SHEET = {
  TITLE_ROW: 2, GROUP_ROW: 3, CROP_ROW: 4, UNIT_ROW: 5,
  FIRST_DATA_ROW: 6,
  FIRST_CROP_COL: 3,
  LAST_CROP_COL: 26,
  TOTAL_AREA_COL: 27,
  TOTAL_HH_COL: 28,
  TIMESTAMP_COL: 29,
  REPORTER_NAME_COL: 30,
  REPORTER_PHONE_COL: 31,
  NOTE_COL: 32
};
const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];
const CROPS = [
  { name: 'ข้าวขาวดอกมะลิ 105', group: 'สินค้าข้าว', groupTitle: 'กลุ่มสินค้าข้าว' },
  { name: 'หอมแดง',             group: 'พืชผัก',     groupTitle: 'กลุ่มพืชผัก' },
  { name: 'กระเทียม',           group: 'พืชผัก',     groupTitle: 'กลุ่มพืชผัก' },
  { name: 'พริก',               group: 'พืชผัก',     groupTitle: 'กลุ่มพืชผัก' },
  { name: 'ข้าวโพดเลี้ยงสัตว์',   group: 'พืชไร่',     groupTitle: 'กลุ่มพืชไร่' },
  { name: 'มันสำปะหลังโรงงาน',   group: 'พืชไร่',     groupTitle: 'กลุ่มพืชไร่' },
  { name: 'อ้อยโรงงาน',          group: 'พืชไร่',     groupTitle: 'กลุ่มพืชไร่' },
  { name: 'ทุเรียน',             group: 'ไม้ผล',      groupTitle: 'กลุ่มไม้ผล' },
  { name: 'ส้มโอ',               group: 'ไม้ผล',      groupTitle: 'กลุ่มไม้ผล' },
  { name: 'มะพร้าว',             group: 'ไม้ยืนต้น',   groupTitle: 'กลุ่มไม้ยืนต้น' },
  { name: 'ยางพารา',             group: 'ไม้ยืนต้น',   groupTitle: 'กลุ่มไม้ยืนต้น' },
  { name: 'ปาล์มน้ำมัน',          group: 'ไม้ยืนต้น',   groupTitle: 'กลุ่มไม้ยืนต้น' }
];

const THAI_SHORT_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
function formatThaiAsOfDate_(val) {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    return formatThaiDateTime_(val);
  }
  const str = val.toString().trim();
  const slashMatch = str.match(new RegExp('^(\\d{1,2})/(\\d{1,2})/(\\d{4})(?:\\s+(?:เวลา\\s*)?(\\d{1,2}:\\d{2})(?:\\s*น\\.?)?)?$'));
  if (slashMatch) {
    const day = Number(slashMatch[1]);
    const mIdx = Number(slashMatch[2]) - 1;
    let yr = Number(slashMatch[3]);
    if (yr < 2400) yr += 543;
    const hhmm = slashMatch[4] || '';
    if (mIdx >= 0 && mIdx < 12) {
      return hhmm ? `${day} ${THAI_SHORT_MONTHS[mIdx]} ${yr} เวลา ${hhmm} น.` : `${day} ${THAI_SHORT_MONTHS[mIdx]} ${yr}`;
    }
  }
  return str;
}
function normalizeThaiMonthCell_(val) {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    const mIdx = val.getMonth();
    let yr = val.getFullYear();
    if (yr < 2400) yr += 543;
    return THAI_MONTHS[mIdx] + ' ' + yr;
  }
  const str = val.toString().trim();
  const parsedDate = new Date(str);
  if (/^[A-Za-z]{3}\s+[A-Za-z]{3}\s+\d{1,2}\s+\d{4}/.test(str) && !isNaN(parsedDate.getTime())) {
    const mIdx = parsedDate.getMonth();
    let yr = parsedDate.getFullYear();
    if (yr < 2400) yr += 543;
    return THAI_MONTHS[mIdx] + ' ' + yr;
  }
  return str;
}

function getThaiMonthName_(dateObj) {
  const d = dateObj || new Date();
  if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.formatDate === 'function') {
    const monthIndex = Number(Utilities.formatDate(d, 'Asia/Bangkok', 'M')) - 1;
    const buddhistYear = Number(Utilities.formatDate(d, 'Asia/Bangkok', 'yyyy')) + 543;
    return `${THAI_MONTHS[monthIndex]} ${buddhistYear}`;
  }
  const th = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  return `${THAI_MONTHS[th.getUTCMonth()]} ${th.getUTCFullYear() + 543}`;
}
function getCurrentMonthSheetName() {
  return getThaiMonthName_(new Date());
}
function getNextMonthSheetName() {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return `${THAI_MONTHS[nextMonth.getMonth()]} ${nextMonth.getFullYear() + 543}`;
}
function isMonthlySheetName_(name) {
  const parts = (name || '').trim().split(/\s+/);
  return parts.length === 2 && THAI_MONTHS.includes(parts[0]) && /^\d{4}$/.test(parts[1]);
}
function getAvailableMonths(customSpreadsheetId) {
  const ss = getSpreadsheet_(customSpreadsheetId);
  if (!ss) return [];
  const months = ss.getSheets()
    .map(s => s.getName().trim()).filter(isMonthlySheetName_);
  return months.sort((a, b) => {
    const [mA, yA] = a.split(/\s+/), [mB, yB] = b.split(/\s+/);
    return Number(yA) !== Number(yB) ? Number(yB) - Number(yA) : THAI_MONTHS.indexOf(mB) - THAI_MONTHS.indexOf(mA);
  });
}
function parseNum_(val) {
  if (val === '' || val === null || val === undefined) return 0;
  const num = Number(val.toString().replace(/,/g, '').trim());
  return isNaN(num) ? 0 : num;
}
function extractValueFromResponses(responses, cropKeyword, unitKeyword) {
  for (let key in responses) {
    if (key.indexOf(cropKeyword) !== -1 && key.indexOf(unitKeyword) !== -1) return parseNum_(responses[key][0]);
  }
  return 0;
}
function extractTextFromResponses_(responses, keywords, excludeKeywords) {
  if (!responses || !Array.isArray(keywords)) return '';
  const excludes = Array.isArray(excludeKeywords) ? excludeKeywords : [];
  for (let key in responses) {
    const keyLower = key.toLowerCase();
    const isExcluded = excludes.some(ex => keyLower.indexOf(ex.toLowerCase()) !== -1);
    if (isExcluded) continue;
    const isMatched = keywords.some(kw => keyLower.indexOf(kw.toLowerCase()) !== -1);
    if (isMatched) {
      const rawVal = Array.isArray(responses[key]) ? responses[key][0] : responses[key];
      const cleaned = (rawVal === null || rawVal === undefined) ? '' : rawVal.toString().trim().replace(/\s+/g, ' ');
      if (cleaned) return cleaned;
    }
  }
  return '';
}
function formatThaiPhone_(raw) {
  if (raw === null || raw === undefined) return '';
  const text = raw.toString().trim();
  if (!text || text === '-') return '';
  const digits = text.replace(/\D/g, '');
  if (digits.length === 10 && digits.charAt(0) === '0') {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  }
  if (digits.length === 9 && digits.charAt(0) === '0') {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 9)}`;
  }
  return text;
}
function formatThaiDateTime_(dateObj) {
  const d = dateObj || new Date();
  const day = Utilities.formatDate(d, 'Asia/Bangkok', 'd');
  const mm = Utilities.formatDate(d, 'Asia/Bangkok', 'M');
  const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const monthStr = thaiMonths[Number(mm) - 1];
  const hhmm = Utilities.formatDate(d, 'Asia/Bangkok', 'HH:mm');
  const yyyy = Number(Utilities.formatDate(d, 'Asia/Bangkok', 'yyyy')) + 543;
  return `${day} ${monthStr} ${yyyy} เวลา ${hhmm} น.`;
}
function getFormPublishedUrl(customSpreadsheetId) {
  try {
    const form = getForm_(customSpreadsheetId);
    if (form) return form.getPublishedUrl();
    if (CONFIG.DEFAULT_FORM_URL) return CONFIG.DEFAULT_FORM_URL;
    const formId = CONFIG.FORM_ID || extractFormIdFromUrl_(CONFIG.DEFAULT_FORM_URL);
    return formId ? `https://docs.google.com/forms/d/${formId}/viewform` : '';
  } catch (e) {
    if (CONFIG.DEFAULT_FORM_URL) return CONFIG.DEFAULT_FORM_URL;
    const formId = CONFIG.FORM_ID || extractFormIdFromUrl_(CONFIG.DEFAULT_FORM_URL);
    return formId ? `https://docs.google.com/forms/d/${formId}/viewform` : '';
  }
}
function clearMonthCache_(monthName, customSpreadsheetId) {
  try {
    const cache = CacheService.getScriptCache();
    const prefix = (customSpreadsheetId || 'def');
    const months = getAvailableMonths(customSpreadsheetId);
    cache.remove('dash_v8_' + prefix + '_' + monthName);
    cache.remove('dash_v7_' + prefix + '_' + monthName);
    cache.remove('dash_v6_' + prefix + '_' + monthName);
    cache.remove('dash_v5_' + prefix + '_' + monthName);
    months.forEach(m => {
      cache.remove('dash_v8_' + prefix + '_' + m);
      cache.remove('dash_v7_' + prefix + '_' + m);
      cache.remove('dash_v6_' + prefix + '_' + m);
      cache.remove('dash_v5_' + prefix + '_' + m);
      cache.remove('dash_v4_' + prefix + '_' + m);
      cache.remove('dash_v2_' + prefix + '_' + m);
    });
  } catch (e) {}
}
function logEvent_(level, source, message) {
  try {
    const ss = getSpreadsheet_();
    if (!ss) return;
    let logSheet = ss.getSheetByName('Log');
    if (!logSheet) {
      logSheet = ss.insertSheet('Log');
      logSheet.appendRow(['วัน-เวลา', 'ระดับ', 'ฟังก์ชัน', 'รายละเอียด']);
      logSheet.hideSheet();
    }
    logSheet.appendRow([formatThaiDateTime_(new Date()), level, source, message]);
  } catch (e) {}
}
