
function getScriptProp_(key, defaultVal = '') {
  try {
    return PropertiesService.getScriptProperties().getProperty(key) || defaultVal;
  } catch (err) {
    return defaultVal;
  }
}

const CONFIG = {
  get SPREADSHEET_ID() { return getScriptProp_('SPREADSHEET_ID', ''); },
  get FORM_ID() { return getScriptProp_('FORM_ID', ''); },
  get DEFAULT_FORM_URL() { return getScriptProp_('DEFAULT_FORM_URL', ''); },
  get DASHBOARD_URL() { return getScriptProp_('DASHBOARD_URL', 'https://doae-sisaket-crops.vercel.app/'); },
  TOTAL_DISTRICTS: 22,
  SCRIPT_VERSION: 'v2.16.3',
  get CONTACT_NAME() { return getScriptProp_('CONTACT_NAME', 'นายอนุชิต แสงดี'); },
  get CONTACT_PHONE() { return getScriptProp_('CONTACT_PHONE', '[REDACTED_PHONE]'); },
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

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('📊 ระบบแดชบอร์ด')
      .addItem('🌐 เปิดหน้าเว็บ Dashboard', 'openDashboardDialog')
      .addItem('📝 เปิดแบบฟอร์มบันทึกข้อมูล (Google Forms)', 'openFormDialog')
      .addSeparator()
      .addItem('🔄 ซิงก์ฟอร์มและตรวจสอบตาราง/สูตร (เดือนปัจจุบัน)', 'ensureMonthReady')
      .addItem('🛠️ ซ่อมแซมทุกแท็บและติดตั้งทริกเกอร์อัตโนมัติ', 'setupAndRepairAll')
      .addToUi();
  } catch (err) {}
}
function openDashboardDialog() {
  openUrlDialog_('เปิดหน้าเว็บ Dashboard', CONFIG.DASHBOARD_URL, 'คลิกปุ่มด้านล่างหากหน้าเว็บไม่เปิดขึ้นอัตโนมัติ');
}
function openFormDialog() {
  openUrlDialog_('เปิดแบบฟอร์มบันทึกข้อมูล', getFormPublishedUrl(), 'คลิกปุ่มด้านล่างเพื่อไปยังหน้าแบบฟอร์ม');
}
function openUrlDialog_(title, url, subtitle) {
  const html = HtmlService.createHtmlOutput(
    `<div style="font-family:sans-serif;text-align:center;padding:18px;">
      <p style="color:#475569;font-size:14px;margin-bottom:16px;">${subtitle}</p>
      <a href="${url}" target="_blank" onclick="google.script.host.close()"
         style="display:inline-block;background:#059669;color:#fff;text-decoration:none;padding:10px 22px;border-radius:8px;font-weight:bold;">🚀 เปิดลิงก์ทันที</a>
      <script>window.open(${JSON.stringify(url)}, '_blank');setTimeout(()=>google.script.host.close(),800);</script>
    </div>`
  ).setWidth(360).setHeight(150);
  SpreadsheetApp.getUi().showModalDialog(html, title);
}
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const force = params.force === 'true' || params.force === '1';
  const spreadsheetId = params.spreadsheetId || '';
  const data = getDashboardData(params.month || '', force, spreadsheetId);
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    let payload = {};
    if (e && e.postData && e.postData.contents) {
      try { payload = JSON.parse(e.postData.contents); } catch (err) { payload = e.parameter || {}; }
    } else {
      payload = (e && e.parameter) ? e.parameter : {};
    }
    const result = handleDistrictUpdate_(payload);
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.message })).setMimeType(ContentService.MimeType.JSON);
  }
}

function updateDistrictData(payload) {
  return handleDistrictUpdate_(payload);
}

function handleDistrictUpdate_(payload) {
  const districtName = (payload.district || '').trim();
  const monthName = (payload.month || getCurrentMonthSheetName()).trim();
  const reporterName = (payload.reporterName || '').trim();
  const reporterPhone = (payload.reporterPhone || '').trim();
  const cropsInput = payload.crops || {};
  const customSpreadsheetId = (payload.spreadsheetId || '').trim();

  if (!districtName) throw new Error('ไม่ระบุชื่ออำเภอ');

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sheet = createMonthlySheet(monthName, customSpreadsheetId);
    const target = getDistrictRows_(sheet).find(d => d.name === districtName);
    if (!target) throw new Error('ไม่พบข้อมูลอำเภอ: ' + districtName);

    const width = CROPS.length * 2;
    const newValues = [];
    CROPS.forEach(c => {
      const cData = cropsInput[c.name] || {};
      newValues.push(parseNum_(cData.area), parseNum_(cData.hh));
    });

    sheet.getRange(target.row, SHEET.FIRST_CROP_COL, 1, width).setValues([newValues]);

    const nowFormatted = formatThaiDateTime_(new Date());
    const formattedPhone = formatThaiPhone_(reporterPhone);
    sheet.getRange(target.row, SHEET.TIMESTAMP_COL).setValue(nowFormatted);
    sheet.getRange(target.row, SHEET.REPORTER_NAME_COL).setValue(reporterName || '-');
    sheet.getRange(target.row, SHEET.REPORTER_PHONE_COL).setNumberFormat('@').setValue(formattedPhone || '-');
    sheet.getRange(target.row, SHEET.NOTE_COL).setValue('Dashboard');

    enforceStandardFormulas_(sheet);
    SpreadsheetApp.flush();
    clearMonthCache_(monthName, customSpreadsheetId);
    if (monthName === getCurrentMonthSheetName()) {
      syncForm_(monthName, getRemainingDistricts_(sheet));
    }

    return { status: 'success', district: districtName, month: monthName, submittedAt: nowFormatted, scriptVersion: CONFIG.SCRIPT_VERSION };
  } finally {
    lock.releaseLock();
  }
}

function getDistrictRows_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < SHEET.FIRST_DATA_ROW) return [];
  const abVals = sheet.getRange(SHEET.FIRST_DATA_ROW, 1, lastRow - SHEET.FIRST_DATA_ROW + 1, 2).getValues();
  const exclude = ['รวม', 'รวมทั้งสิ้น', 'รวมทั้งจังหวัด', 'อำเภอ', 'ลำดับ', 'ลำดับที่', 'เฉลี่ย', 'เป้าหมาย'];
  const rows = [];
  for (let i = 0; i < abVals.length; i++) {
    const seq = abVals[i][0];
    const name = abVals[i][1] ? abVals[i][1].toString().trim() : '';
    const hasSeq = seq !== '' && seq !== null && !isNaN(Number(seq));
    if (name && !exclude.some(ex => name.startsWith(ex)) && (hasSeq || rows.length < CONFIG.TOTAL_DISTRICTS)) {
      rows.push({ row: SHEET.FIRST_DATA_ROW + i, name: name });
    }
  }
  return rows;
}
function ensureSheetStructure_(sheet) {
  if (!sheet) return;
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  sheet.getRange(2, 1, 4, 1).setValues([['ลำดับที่'], [''], [''], ['']]);
  sheet.getRange(2, 2, 4, 1).setValues([['อำเภอ'], [''], [''], ['']]);
  sheet.getRange(SHEET.TITLE_ROW, SHEET.FIRST_CROP_COL).setValue('ชนิดพืช');
  let groupStartCol = SHEET.FIRST_CROP_COL;
  for (let i = 0; i < CROPS.length; i++) {
    const col = SHEET.FIRST_CROP_COL + i * 2;
    const cropRange = sheet.getRange(SHEET.CROP_ROW, col, 1, 2);
    if (!cropRange.isPartOfMerge()) cropRange.merge();
    sheet.getRange(SHEET.CROP_ROW, col).setValue(CROPS[i].name);
    sheet.getRange(SHEET.UNIT_ROW, col, 1, 2).setValues([['ไร่', 'ครัวเรือน']]);
    if (i === CROPS.length - 1 || CROPS[i + 1].groupTitle !== CROPS[i].groupTitle) {
      const grpRange = sheet.getRange(SHEET.GROUP_ROW, groupStartCol, 1, (col + 1) - groupStartCol + 1);
      if (!grpRange.isPartOfMerge()) grpRange.merge();
      sheet.getRange(SHEET.GROUP_ROW, groupStartCol).setValue(CROPS[i].groupTitle);
      groupStartCol = col + 2;
    }
  }
  const totHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.TOTAL_AREA_COL, 2, 2);
  if (!totHeader.isPartOfMerge()) totHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.TOTAL_AREA_COL).setValue('รวมทั้งสิ้น');
  sheet.getRange(SHEET.UNIT_ROW, SHEET.TOTAL_AREA_COL, 1, 2).setValues([['ไร่', 'ครัวเรือน']]);
  const tsHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.TIMESTAMP_COL, 3, 1);
  if (!tsHeader.isPartOfMerge()) tsHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.TIMESTAMP_COL).setValue('วัน-เวลาที่ส่ง');

  const nameHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.REPORTER_NAME_COL, 3, 1);
  if (!nameHeader.isPartOfMerge()) nameHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.REPORTER_NAME_COL).setValue('ผู้บันทึกข้อมูล');

  const phoneHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.REPORTER_PHONE_COL, 3, 1);
  if (!phoneHeader.isPartOfMerge()) phoneHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.REPORTER_PHONE_COL).setValue('เบอร์โทรศัพท์');

  const noteHeader = sheet.getRange(SHEET.GROUP_ROW, SHEET.NOTE_COL, 3, 1);
  if (!noteHeader.isPartOfMerge()) noteHeader.merge();
  sheet.getRange(SHEET.GROUP_ROW, SHEET.NOTE_COL).setValue('หมายเหตุ');
  sheet.getRange(2, 1, 4, SHEET.NOTE_COL).setHorizontalAlignment('center').setVerticalAlignment('middle').setFontWeight('bold');
  enforceStandardFormulas_(sheet);
}
function enforceStandardFormulas_(sheet) {
  const distRows = getDistrictRows_(sheet);
  if (distRows.length === 0) return;
  const firstRow = distRows[0].row;
  const lastRow = distRows[distRows.length - 1].row;
  const totalRow = lastRow + 1;
  ensureSheetDimensions_(sheet, totalRow + 2, SHEET.NOTE_COL);
  const areaCols = ['C', 'E', 'G', 'I', 'K', 'M', 'O', 'Q', 'S', 'U', 'W', 'Y'];
  const hhCols = ['D', 'F', 'H', 'J', 'L', 'N', 'P', 'R', 'T', 'V', 'X', 'Z'];
  const rowFormulas = [];
  for (let r = firstRow; r <= lastRow; r++) {
    rowFormulas.push([
      `=SUM(${areaCols.map(c => c + r).join(',')})`,
      `=SUM(${hhCols.map(c => c + r).join(',')})`
    ]);
  }
  sheet.getRange(firstRow, SHEET.TOTAL_AREA_COL, rowFormulas.length, 2).setFormulas(rowFormulas);
  sheet.getRange(totalRow, 1, 1, 2).setValues([['', 'รวมทั้งสิ้น']]).setFontWeight('bold');
  const colLetters = ['C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z','AA','AB'];
  sheet.getRange(totalRow, SHEET.FIRST_CROP_COL, 1, colLetters.length)
    .setFormulas([colLetters.map(col => `=SUM(${col}${firstRow}:${col}${lastRow})`)])
    .setFontWeight('bold');
}

function isRowReported_(cropRowValues) {
  return cropRowValues.some(val => {
    if (val === '' || val === null || val === undefined) return false;
    const str = val.toString().replace(/,/g, '').trim();
    return str !== '' && !isNaN(Number(str));
  });
}
function getRemainingDistricts_(sheet) {
  const distRows = getDistrictRows_(sheet);
  if (distRows.length === 0) return [];
  const firstRow = distRows[0].row;
  const cropMatrix = sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, distRows[distRows.length - 1].row - firstRow + 1, CROPS.length * 2).getValues();
  return distRows.filter(d => !isRowReported_(cropMatrix[d.row - firstRow])).map(d => d.name);
}
function getTemplateSheet_(ss) {
  return ss.getSheetByName('Template') ||
         ss.getSheetByName('Templates') ||
         ss.getSheetByName('template') ||
         ss.getSheetByName('templates') ||
         ss.getSheets()[0];
}
function createMonthlySheet(sheetName, customSpreadsheetId) {
  const ss = getSpreadsheet_(customSpreadsheetId);
  let sheet = ss.getSheetByName(sheetName);
  if (sheet) {
    ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
    return sheet;
  }
  const template = getTemplateSheet_(ss);
  if (template) ensureSheetDimensions_(template, 35, SHEET.NOTE_COL);
  sheet = template.copyTo(ss).setName(sheetName);
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  const distRows = getDistrictRows_(sheet);
  if (distRows.length > 0) {
    const firstRow = distRows[0].row;
    const count = distRows[distRows.length - 1].row - firstRow + 1;
    if (count > 0) {
      sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, count, CROPS.length * 2).clearContent();
      sheet.getRange(firstRow, SHEET.TIMESTAMP_COL, count, 4).clearContent();
    }
  }
  ensureSheetStructure_(sheet);
  syncForm_(sheetName, getRemainingDistricts_(sheet));
  return sheet;
}
function fillBlankWithZeroForCompletedMonth_(sheet) {
  if (!sheet) return;
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  const distRows = getDistrictRows_(sheet);
  if (distRows.length === 0) return;
  const firstRow = distRows[0].row;
  const count = distRows[distRows.length - 1].row - firstRow + 1;
  if (count <= 0) return;
  const range = sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, count, CROPS.length * 2);
  const matrix = range.getValues();
  let changed = false;
  matrix.forEach(row => {
    if (isRowReported_(row)) {
      row.forEach((val, idx) => {
        if (val === '' || val === null) { row[idx] = 0; changed = true; }
      });
    }
  });
  if (changed) range.setValues(matrix);
}

function isSubmissionCycleOpen_(dateObj) {
  const d = dateObj || new Date();
  const day = Number(Utilities.formatDate(d, 'Asia/Bangkok', 'd'));
  return day >= 1 && day <= 25;
}

function formatContactInfo_() {
  const officer = (CONFIG.CONTACT_NAME || 'นายอนุชิต แสงดี').trim();
  const unit = (CONFIG.CONTACT_UNIT || 'กลุ่มยุทธศาสตร์และสารสนเทศ').trim();
  const phone = (CONFIG.CONTACT_PHONE || '[REDACTED_PHONE]').trim();
  return `${officer} (${unit}) โทร. ${phone}`;
}

function formatDashboardUrl_() {
  const dashUrl = (CONFIG.DASHBOARD_URL || 'https://doae-sisaket-crops.vercel.app/').trim();
  return dashUrl ? `ตรวจสอบและอัปเดตข้อมูลแดชบอร์ด: ${dashUrl}` : '';
}

function buildConfirmationMessage_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const curMonth = monthYear || getCurrentMonthSheetName();
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${curMonth}`;
  const statusMsg = 'บันทึกข้อมูลเรียบร้อยแล้ว ขอขอบคุณเจ้าหน้าที่ผู้รับผิดชอบระดับอำเภอทุกท่านที่ให้ความอนุเคราะห์ข้อมูล';
  const dashLine = formatDashboardUrl_();
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n\n${statusMsg}\n\n${dashLine}\n\n${contactLine}`;
}

function buildClosedMessageBeforeFifth_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${monthYear}`;
  const statusMsg = `ระบบจะเปิดรับข้อมูลในวันที่ 1 ${monthYear} เวลา 00:00 น.`;
  const dashLine = formatDashboardUrl_();
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n\n${statusMsg}\n\n${dashLine}\n\n${contactLine}`;
}

function buildClosedMessageCompletedAll_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${monthYear}`;
  const nextMonthName = getNextMonthSheetName();
  const statusMsg = `ขณะนี้เจ้าหน้าที่ผู้รับผิดชอบระดับอำเภอ ได้รายงานข้อมูลครบถ้วนทั้ง ${CONFIG.TOTAL_DISTRICTS} อำเภอเรียบร้อยแล้ว ขอขอบคุณทุกท่านครับ`;
  const nextMsg = `ระบบจะเปิดรับข้อมูลรอบถัดไป (ประจำเดือน ${nextMonthName}) ในวันที่ 1 ${nextMonthName} เวลา 00:00 น.`;
  const dashLine = formatDashboardUrl_();
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n\n${statusMsg}\n\n${nextMsg}\n\n${dashLine}\n\n${contactLine}`;
}

function buildClosedMessageAfterTwentyFifth_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${monthYear}`;
  const nextMonthName = getNextMonthSheetName();
  const statusMsg = `สิ้นสุดระยะเวลารับข้อมูลประจำเดือน ${monthYear} แล้ว`;
  const nextMsg = `ระบบจะเปิดรับข้อมูลรอบถัดไป (ประจำเดือน ${nextMonthName}) ในวันที่ 1 ${nextMonthName} เวลา 00:00 น.`;
  const dashLine = formatDashboardUrl_();
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n\n${statusMsg}\n\n${nextMsg}\n\n${dashLine}\n\n${contactLine}`;
}

function buildClosedMessage_(monthYear, isBeforeFifth) {
  return isBeforeFifth ? buildClosedMessageBeforeFifth_(monthYear) : buildClosedMessageAfterTwentyFifth_(monthYear);
}

function buildFormDescription_(monthYear) {
  const office = CONFIG.OFFICE_NAME || 'สำนักงานเกษตรจังหวัดศรีสะเกษ';
  const reportTitle = `แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน ${monthYear}`;
  const instruction = 'ขอความอนุเคราะห์เจ้าหน้าที่ผู้รับผิดชอบระดับอำเภอ กรอกข้อมูลจำนวนครัวเรือนและพื้นที่เพาะปลูก (ไร่)';
  const note = '(หมายเหตุ: หากพืชชนิดใดไม่มีการเพาะปลูกในพื้นที่ให้ใส่ 0 และพื้นที่เพาะปลูก (ไร่) สามารถกรอกทศนิยมได้สูงสุด 2 ตำแหน่ง)';
  const cycleLine = 'รอบการรับข้อมูล: วันที่ 1 เวลา 00:00 น. ถึงวันที่ 25 เวลา 23:59 น. ของทุกเดือน';
  const contactLine = `ผู้ประสานงาน: ${formatContactInfo_()}`;
  return `${office}\n${reportTitle}\n${instruction}\n\n${note}\n\n${cycleLine}\n\n${contactLine}`;
}

function setClosedFormState_(form, closedMessage) {
  if (!form) return;
  try {
    form.setCustomClosedFormMessage(closedMessage);
  } catch (err1) {
    try {
      form.setAcceptingResponses(true);
      Utilities.sleep(500);
      form.setCustomClosedFormMessage(closedMessage);
    } catch (err2) {
      logEvent_('WARN', 'setClosedFormState_', 'setCustomClosedFormMessage: ' + err2.message);
    }
  }
  try {
    Utilities.sleep(500);
    form.setAcceptingResponses(false);
  } catch (err3) {
    logEvent_('WARN', 'setClosedFormState_', 'setAcceptingResponses: ' + err3.message);
  }
}

function syncForm_(monthYear, remainingDistricts) {
  const form = getForm_();
  if (!form) return;
  const now = new Date();
  const isOpen = isSubmissionCycleOpen_(now);
  const day = Number(Utilities.formatDate(now, 'Asia/Bangkok', 'd'));

  try {
    const cleanTitle = form.getTitle().replace(/\s*\([^)]*\)\s*$/, '').trim();
    form.setTitle(`${cleanTitle} (${monthYear})`);
  } catch (e) {}
  try { form.setDescription(buildFormDescription_(monthYear)); } catch (e) {}
  try { form.setConfirmationMessage(buildConfirmationMessage_(monthYear)); } catch (e) {}
  try { form.setAllowResponseEdits(false); form.setShowLinkToRespondAgain(false); } catch (e) {}

  if (remainingDistricts && remainingDistricts.length === 0) {
    setClosedFormState_(form, buildClosedMessageCompletedAll_(monthYear));
    return;
  }

  if (!isOpen) {
    const closedMsg = buildClosedMessageAfterTwentyFifth_(monthYear);
    setClosedFormState_(form, closedMsg);
    return;
  }

  try {
    updateFormDistrictChoices(form, remainingDistricts);
  } catch (e) {
    logEvent_('WARN', 'syncForm_', 'updateFormDistrictChoices: ' + e.message);
  }
  try {
    form.setAcceptingResponses(true);
  } catch (e) {
    logEvent_('WARN', 'syncForm_', 'setAcceptingResponses: ' + e.message);
  }
}
function updateFormDistrictChoices(form, districtList) {
  for (let item of form.getItems(FormApp.ItemType.LIST)) {
    if (item.getTitle().indexOf('อำเภอ') !== -1) {
      item.asListItem().setChoiceValues(districtList.length > 0 ? districtList : ['รายงานครบทุกอำเภอแล้ว']);
      break;
    }
  }
}

function onFormSubmit(e) {
  if (!e || !e.namedValues) return;
  if (!isSubmissionCycleOpen_(new Date())) {
    logEvent_('WARN', 'onFormSubmit', 'ได้รับข้อมูลนอกช่วงเวลารับข้อมูล (วันที่ 1-25)');
    return;
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const responses = e.namedValues;
    const distKey = Object.keys(responses).find(k => k.indexOf('อำเภอ') !== -1);
    const districtName = distKey ? responses[distKey][0].toString().trim() : '';
    if (!districtName) return;
    const currentMonthYear = getCurrentMonthSheetName();
    const sheet = createMonthlySheet(currentMonthYear);
    const target = getDistrictRows_(sheet).find(d => d.name === districtName);
    if (!target) { logEvent_('WARN', 'onFormSubmit', 'ไม่พบอำเภอ: ' + districtName); return; }
    const width = CROPS.length * 2;
    const existingRow = sheet.getRange(target.row, SHEET.FIRST_CROP_COL, 1, width).getValues()[0];
    const existingNote = sheet.getRange(target.row, SHEET.NOTE_COL).getValue().toString().trim();
    const hasAdminData = existingNote.indexOf('จนท.') !== -1 || isRowReported_(existingRow);
    const newValues = [];
    CROPS.forEach((crop, idx) => {
      const formArea = extractValueFromResponses(responses, crop.name, 'ไร่');
      const formHH = extractValueFromResponses(responses, crop.name, 'ครัวเรือน');
      const oldArea = Number(existingRow[idx * 2]) || 0;
      const oldHH = Number(existingRow[idx * 2 + 1]) || 0;
      newValues.push(
        (hasAdminData && formArea === 0 && oldArea > 0) ? oldArea : formArea,
        (hasAdminData && formHH === 0 && oldHH > 0) ? oldHH : formHH
      );
    });
    const formReporterName = extractTextFromResponses_(
      responses,
      ['ชื่อ', 'นามสกุล', 'ผู้บันทึก', 'ผู้รายงาน', 'ผู้กรอก', 'ผู้ส่ง'],
      ['อำเภอ', 'พืช', 'ไร่', 'ครัวเรือน', 'โทร', 'เบอร์']
    );
    const formReporterPhone = formatThaiPhone_(
      extractTextFromResponses_(
        responses,
        ['เบอร์', 'โทร', 'มือถือ', 'ติดต่อ', 'phone'],
        ['ไร่', 'ครัวเรือน']
      )
    );
    sheet.getRange(target.row, SHEET.FIRST_CROP_COL, 1, width).setValues([newValues]);
    sheet.getRange(target.row, SHEET.TIMESTAMP_COL).setValue(formatThaiDateTime_(new Date()));
    sheet.getRange(target.row, SHEET.REPORTER_NAME_COL).setValue(formReporterName || '-');
    sheet.getRange(target.row, SHEET.REPORTER_PHONE_COL).setNumberFormat('@').setValue(formReporterPhone || '-');
    sheet.getRange(target.row, SHEET.NOTE_COL).setValue('Google Forms');
    enforceStandardFormulas_(sheet);
    clearMonthCache_(currentMonthYear);
    syncForm_(currentMonthYear, getRemainingDistricts_(sheet));
  } catch (err) {
    logEvent_('ERROR', 'onFormSubmit', err.message);
    throw err;
  } finally {
    lock.releaseLock();
  }
}
function clearOrphanMetadata_(sheet) {
  if (!sheet) return;
  const distRows = getDistrictRows_(sheet);
  if (distRows.length === 0) return;
  const firstRow = distRows[0].row;
  const lastRow = distRows[distRows.length - 1].row;
  const rowCount = lastRow - firstRow + 1;
  const cropMatrix = sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, rowCount, CROPS.length * 2).getValues();
  const metaMatrix = sheet.getRange(firstRow, SHEET.TIMESTAMP_COL, rowCount, 4).getValues();
  let cleared = false;
  distRows.forEach(d => {
    const idx = d.row - firstRow;
    const hasMeta = metaMatrix[idx].some(v => v !== '' && v !== null && v !== undefined && v.toString().trim() !== '');
    if (!isRowReported_(cropMatrix[idx]) && hasMeta) {
      sheet.getRange(d.row, SHEET.TIMESTAMP_COL, 1, 4).clearContent();
      cleared = true;
    }
  });
  if (cleared) SpreadsheetApp.flush();
}
function onSheetEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  const sheetName = sheet.getName().trim();
  if (!isMonthlySheetName_(sheetName)) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return;
  try {
    const distRows = getDistrictRows_(sheet);
    if (distRows.length === 0) return;
    const firstRow = distRows[0].row;
    const lastRow = distRows[distRows.length - 1].row;
    const totalRow = lastRow + 1;
    const rStart = e.range.getRow(), rEnd = rStart + e.range.getNumRows() - 1;
    const cStart = e.range.getColumn(), cEnd = cStart + e.range.getNumColumns() - 1;
    const touchedTotalCols = cEnd >= SHEET.TOTAL_AREA_COL && cStart <= SHEET.TOTAL_HH_COL && rEnd >= firstRow && rStart <= totalRow;
    const touchedTotalRow = rEnd >= totalRow && rStart <= totalRow && cEnd >= SHEET.FIRST_CROP_COL && cStart <= SHEET.TOTAL_HH_COL;
    if (touchedTotalCols || touchedTotalRow) enforceStandardFormulas_(sheet);
    if (!(cEnd >= SHEET.FIRST_CROP_COL && cStart <= SHEET.LAST_CROP_COL && rEnd >= firstRow && rStart <= lastRow)) return;
    const nowStr = formatThaiDateTime_(new Date());
    const contactPhone = formatThaiPhone_(CONFIG.CONTACT_PHONE || '[REDACTED_PHONE]');
    for (let r = Math.max(firstRow, rStart); r <= Math.min(lastRow, rEnd); r++) {
      const rowVals = sheet.getRange(r, SHEET.FIRST_CROP_COL, 1, CROPS.length * 2).getValues()[0];
      if (isRowReported_(rowVals)) {
        sheet.getRange(r, SHEET.TIMESTAMP_COL).setValue(nowStr);
        sheet.getRange(r, SHEET.REPORTER_NAME_COL).setValue('เจ้าหน้าที่เกษตรจังหวัด');
        sheet.getRange(r, SHEET.REPORTER_PHONE_COL).setNumberFormat('@').setValue(contactPhone || '-');
        sheet.getRange(r, SHEET.NOTE_COL).setValue('เจ้าหน้าที่แก้ไขโดยตรง');
      } else {
        sheet.getRange(r, SHEET.TIMESTAMP_COL, 1, 4).clearContent();
      }
    }
    SpreadsheetApp.flush();
    clearMonthCache_(sheetName);
    if (sheetName === getCurrentMonthSheetName()) {
      syncForm_(sheetName, getRemainingDistricts_(sheet));
    }
  } catch (err) {
    logEvent_('ERROR', 'onSheetEdit', err.message);
  } finally {
    lock.releaseLock();
  }
}

function ensureMonthReady() {
  const months = getAvailableMonths();
  const currentMonthYear = getCurrentMonthSheetName();
  const ss = getSpreadsheet_();
  const template = getTemplateSheet_(ss);
  if (template) ensureSheetDimensions_(template, 35, SHEET.NOTE_COL);
  months.forEach(m => {
    const s = ss.getSheetByName(m);
    if (s) {
      ensureSheetDimensions_(s, 35, SHEET.NOTE_COL);
      if (m !== currentMonthYear) fillBlankWithZeroForCompletedMonth_(s);
    }
  });
  const sheet = createMonthlySheet(currentMonthYear);
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  ensureSheetStructure_(sheet);
  clearOrphanMetadata_(sheet);
  SpreadsheetApp.flush();
  syncForm_(currentMonthYear, getRemainingDistricts_(sheet));
  clearMonthCache_(currentMonthYear);
}
function createNewMonthCycle() { ensureMonthReady(); }
function setupForm() { ensureMonthReady(); }
function installAllTriggers() {
  const ss = getSpreadsheet_();
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('onFormSubmit').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('onSheetEdit').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('ensureMonthReady').timeBased().everyDays(1).atHour(0).create();
}
function setupAndRepairAll() {
  const ss = getSpreadsheet_();
  const template = getTemplateSheet_(ss);
  if (template) {
    ensureSheetDimensions_(template, 35, SHEET.NOTE_COL);
    ensureSheetStructure_(template);
  }
  getAvailableMonths().forEach(m => {
    const s = ss.getSheetByName(m);
    if (s) {
      ensureSheetDimensions_(s, 35, SHEET.NOTE_COL);
      ensureSheetStructure_(s);
    }
  });
  ensureMonthReady();
  installAllTriggers();
}

function getDashboardData(targetMonth, forceRefresh, customSpreadsheetId) {
  const currentMonth = getCurrentMonthSheetName();
  const ss = getSpreadsheet_(customSpreadsheetId);
  if (ss && !ss.getSheetByName(currentMonth)) {
    createMonthlySheet(currentMonth, customSpreadsheetId);
  }
  const months = getAvailableMonths(customSpreadsheetId);
  const selectedMonth = (targetMonth && months.includes(targetMonth)) ? targetMonth : (months[0] || currentMonth);
  const cache = CacheService.getScriptCache();
  const prefix = (customSpreadsheetId || 'def');
  const cacheKey = 'dash_v5_' + prefix + '_' + selectedMonth;
  if (!forceRefresh) {
    const cached = cache.get(cacheKey);
    if (cached) return JSON.parse(cached);
  }
  const sheet = ss.getSheetByName(selectedMonth) || createMonthlySheet(currentMonth, customSpreadsheetId);
  ensureSheetDimensions_(sheet, 35, SHEET.NOTE_COL);
  const parsed = parseMonthlySheetData_(sheet);
  const chronologicalMonths = [...months].reverse();
  const history = [];
  chronologicalMonths.forEach(mName => {
    const mSheet = ss.getSheetByName(mName);
    if (!mSheet) return;
    const mParsed = (mName === sheet.getName()) ? parsed : parseMonthlySheetData_(mSheet);
    if (mParsed.reportedDistricts === 0 && chronologicalMonths.length > 1) return;
    const distMap = {};
    mParsed.districts.forEach(d => {
      distMap[d.name] = {
        area: d.totalArea,
        hh: d.totalHH
      };
    });
    history.push({
      month: mName,
      area: mParsed.totalArea,
      hh: mParsed.totalHH,
      districts: distMap
    });
  });
  const result = {
    scriptVersion: CONFIG.SCRIPT_VERSION,
    months, currentMonth: sheet.getName(), formUrl: getFormPublishedUrl(customSpreadsheetId),
    totalDistricts: parsed.districts.length || CONFIG.TOTAL_DISTRICTS,
    reportedDistricts: parsed.reportedDistricts,
    totalArea: parsed.totalArea, totalHH: parsed.totalHH,
    totalCropsSurveyed: CROPS.length, activeCropsCount: parsed.activeCropsCount,
    districts: parsed.districts, cropTotals: parsed.cropTotals,
    groupTotals: parsed.groupTotals, history
  };
  try { cache.put(cacheKey, JSON.stringify(result), 180); } catch (e) {}
  return result;
}
function parseMonthlySheetData_(sheet) {
  const distRows = getDistrictRows_(sheet);
  const cropTotals = CROPS.map(c => ({ name: c.name, group: c.group, totalArea: 0, totalHH: 0 }));
  const districts = [];
  let totalArea = 0, totalHH = 0, reportedCount = 0;
  if (distRows.length > 0) {
    const firstRow = distRows[0].row;
    const rowCount = distRows[distRows.length - 1].row - firstRow + 1;
    const matrix = sheet.getRange(firstRow, SHEET.FIRST_CROP_COL, rowCount, CROPS.length * 2).getValues();
    const metaMatrix = sheet.getRange(firstRow, SHEET.TIMESTAMP_COL, rowCount, 4).getValues();
    const unitRow = sheet.getRange(SHEET.UNIT_ROW, SHEET.FIRST_CROP_COL, 1, 2).getValues()[0];
    let isCol0Area = true;
    if (unitRow[0] && unitRow[0].toString().trim().indexOf('ครัวเรือน') !== -1) {
      isCol0Area = false;
    }
    distRows.forEach(d => {
      const rIdx = d.row - firstRow;
      const row = matrix[rIdx];
      const isReported = isRowReported_(row);
      let dArea = 0, dHH = 0;
      const cropValues = {};
      CROPS.forEach((c, idx) => {
        let val1 = parseNum_(row[idx * 2]);
        let val2 = parseNum_(row[idx * 2 + 1]);
        let area = isCol0Area ? val1 : val2;
        let hh = isCol0Area ? val2 : val1;
        if (hh % 1 !== 0 && area % 1 === 0) {
          const tmp = area;
          area = hh;
          hh = tmp;
        }
        cropValues[c.name] = { hh, area };
        dHH += hh; dArea += area;
        cropTotals[idx].totalHH += hh; cropTotals[idx].totalArea += area;
      });
      if (dHH % 1 !== 0 && dArea % 1 === 0) {
        const tmp = dArea;
        dArea = dHH;
        dHH = tmp;
      }
      if (isReported) reportedCount++;
      totalArea += dArea; totalHH += dHH;

      const rawTs = metaMatrix[rIdx][0];
      const rawName = metaMatrix[rIdx][1];
      const rawPhone = metaMatrix[rIdx][2];
      const rawChannel = metaMatrix[rIdx][3];

      const submittedAt = rawTs ? rawTs.toString().trim() : '';
      const reporterName = rawName ? rawName.toString().trim() : '';
      const reporterPhone = rawPhone ? rawPhone.toString().trim() : '';
      const channel = rawChannel ? rawChannel.toString().trim() : '';

      districts.push({
        name: d.name,
        reported: isReported,
        totalArea: dArea,
        totalHH: dHH,
        crops: cropValues,
        submittedAt: submittedAt,
        reporterName: reporterName,
        reporterPhone: reporterPhone,
        channel: channel,
        note: channel
      });
    });
  }
  const groupTotals = {};
  CROPS.forEach((c, idx) => {
    if (!groupTotals[c.group]) groupTotals[c.group] = { area: 0, hh: 0 };
    groupTotals[c.group].area += cropTotals[idx].totalArea;
    groupTotals[c.group].hh += cropTotals[idx].totalHH;
  });
  const activeCropsCount = cropTotals.filter(c => c.totalArea > 0 || c.totalHH > 0).length;
  return { districts, cropTotals, groupTotals, totalArea, totalHH, reportedDistricts: reportedCount, activeCropsCount };
}

function getCurrentMonthSheetName() {
  const now = new Date();
  return `${THAI_MONTHS[now.getMonth()]} ${now.getFullYear() + 543}`;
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
    cache.remove('dash_v5_' + prefix + '_' + monthName);
    months.forEach(m => {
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