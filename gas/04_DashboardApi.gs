function openDashboardDialog() {
  openUrlDialog_('เปิดหน้าเว็บ Dashboard', CONFIG.DASHBOARD_URL, 'คลิกปุ่มด้านล่างเพื่อเปิดหน้าเว็บ Dashboard ในแท็บใหม่');
}
function openFormDialog() {
  openUrlDialog_('เปิดแบบฟอร์มบันทึกข้อมูล', getFormPublishedUrl(), 'คลิกปุ่มด้านล่างเพื่อเปิดแบบฟอร์ม Google Forms ในแท็บใหม่');
}
function openUrlDialog_(title, url, subtitle) {
  const safeUrl = String(url || '').replace(/"/g, '&quot;');
  const html = HtmlService.createHtmlOutput(
    `<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;600;700&display=swap" rel="stylesheet"><style>*{box-sizing:border-box;font-family:"Noto Sans Thai",sans-serif;}body{margin:0;padding:20px 18px;background:#ffffff;text-align:center;color:#0f172a;}</style></head><body>
      <p style="color:#475569;font-size:13.5px;margin:0 0 18px;line-height:1.5;">${subtitle}</p>
      <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" onclick="setTimeout(()=>google.script.host.close(),180)"
         style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;padding:11px 26px;border-radius:999px;font-weight:700;font-size:13.5px;box-shadow:0 8px 20px -6px rgba(5,150,105,.45);">🚀 เปิดลิงก์ในแท็บใหม่</a>
    </body></html>`
  ).setWidth(380).setHeight(145);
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
    const action = (payload.action || 'updateDistrict').toString().trim();
    if (action !== 'updateDistrict') {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        code: 400,
        message: 'ไม่รองรับคำสั่งที่ร้องขอ'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    const now = new Date();
    if (!isSubmissionCycleOpen_(now)) {
      logEvent_('WARN', 'doPost', 'ปิดรอบการบันทึกข้อมูลประจำเดือน (วันที่ 1-25)');
      return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        code: 403,
        message: 'ปิดรอบการบันทึกข้อมูลประจำเดือน (เปิดทุกวันที่ 1–25 ของเดือน)'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    const currentMonth = getThaiMonthName_(now);
    const targetMonth = (payload.month || '').toString().trim();
    if (targetMonth && targetMonth !== currentMonth) {
      logEvent_('WARN', 'doPost', 'ไม่อนุญาตให้แก้ไขข้อมูลนอกรอบเดือนปัจจุบัน: ' + targetMonth);
      return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        code: 403,
        message: 'ไม่อนุญาตให้แก้ไขข้อมูลรอบเดือนย้อนหลังหรืออนาคต'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    payload.month = currentMonth;
    const result = handleDistrictUpdate_(payload);
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.message })).setMimeType(ContentService.MimeType.JSON);
  }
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
  const cacheKey = 'dash_v8_' + prefix + '_' + selectedMonth;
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
        hh: d.totalHH,
        reported: Boolean(d.reported)
      };
    });
    history.push({
      month: mName,
      area: mParsed.totalArea,
      hh: mParsed.totalHH,
      reportedDistricts: mParsed.reportedDistricts,
      districts: distMap
    });
  });
  const plantingSurvey = getPlantingSurveyForMonth_(ss, selectedMonth);
  const result = {
    scriptVersion: CONFIG.SCRIPT_VERSION,
    months, currentMonth: sheet.getName(), formUrl: getFormPublishedUrl(customSpreadsheetId),
    totalDistricts: parsed.districts.length || CONFIG.TOTAL_DISTRICTS,
    reportedDistricts: parsed.reportedDistricts,
    totalArea: parsed.totalArea, totalHH: parsed.totalHH,
    totalCropsSurveyed: CROPS.length, activeCropsCount: parsed.activeCropsCount,
    districts: parsed.districts, cropTotals: parsed.cropTotals,
    groupTotals: parsed.groupTotals, history, plantingSurvey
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
