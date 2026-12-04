function getOrCreatePlantingSurveySheet_(ss) {
  const sheetName = CONFIG.PLANTING_SURVEY_SHEET;
  let sheet = ss.getSheetByName(sheetName);
  const headers = ['รอบเดือน', 'ชนิดพืช', 'ปีการผลิต', 'ข้อมูล ณ', 'อำเภอ', 'พื้นที่ปลูกรายเดือน (ไร่)', 'เกษตรกร (ครัวเรือน)', 'อัปเดตเมื่อ', 'พื้นที่ปลูกสะสมรวม (ไร่)'];
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.getRange(1, 1, 1, headers.length)
      .setValues([headers])
      .setFontWeight('bold')
      .setBackground('#1d4ed8')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length)
      .setValues([headers])
      .setFontWeight('bold')
      .setBackground('#1d4ed8')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
  }
  return sheet;
}
function savePlantingSurveyImport(items, customSpreadsheetId) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('ไม่พบรายการข้อมูลสำหรับนำเข้า');
  }
  const validCropNames = CROPS.map(c => c.name);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = getSpreadsheet_(customSpreadsheetId);
    if (!ss) throw new Error('ไม่พบสเปรดชีตปลายทาง');
    const sheet = getOrCreatePlantingSurveySheet_(ss);
    const headers = ['รอบเดือน', 'ชนิดพืช', 'ปีการผลิต', 'ข้อมูล ณ', 'อำเภอ', 'พื้นที่ปลูกรายเดือน (ไร่)', 'เกษตรกร (ครัวเรือน)', 'อัปเดตเมื่อ', 'พื้นที่ปลูกสะสมรวม (ไร่)'];
    const lastRow = sheet.getLastRow();
    const existingCols = Math.min(Math.max(sheet.getLastColumn(), 8), headers.length);
    const existingRows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, existingCols).getValues() : [];

    const existingKeyMap = {};
    existingRows.forEach(r => {
      const m = normalizeThaiMonthCell_(r[0]);
      const c = (r[1] || '').toString().trim();
      if (m && c) existingKeyMap[m + '||' + c] = true;
    });

    const replaceKeys = {};
    const nowFormatted = formatThaiDateTime_(new Date());
    const incomingRows = [];
    const summary = [];
    let overwrittenCount = 0;
    let insertedCount = 0;

    items.forEach(item => {
      const month = normalizeThaiMonthCell_(item.month || getCurrentMonthSheetName());
      const crop = (item.crop || '').toString().trim();
      if (!validCropNames.includes(crop)) {
        throw new Error('ไม่พบชนิดพืชในระบบ: ' + crop);
      }
      const cropYear = (item.cropYear || '').toString().trim();
      const asOfDate = formatThaiAsOfDate_(item.asOfDate || '');
      const districts = Array.isArray(item.districts) ? item.districts : [];
      const pairKey = month + '||' + crop;
      if (existingKeyMap[pairKey]) overwrittenCount++;
      else insertedCount++;
      replaceKeys[pairKey] = true;
      let count = 0;
      districts.forEach(d => {
        const dName = (d.name || '').toString().replace(new RegExp('^(อำเภอ|อ\\.)\\s*'), '').trim();
        if (!dName) return;
        const area = parseNum_(d.area);
        const cumulativeArea = (d.cumulativeArea !== undefined && d.cumulativeArea !== null && d.cumulativeArea !== '') ? parseNum_(d.cumulativeArea) : area;
        const farmers = Math.round(parseNum_(d.farmers));
        if (area <= 0 && cumulativeArea <= 0 && farmers <= 0) return;
        incomingRows.push([month, crop, cropYear, asOfDate, dName, area, farmers, nowFormatted, cumulativeArea]);
        count++;
      });
      summary.push({ month, crop, districtsCount: count, overwritten: Boolean(existingKeyMap[pairKey]) });
    });

    const keptRows = [];
    existingRows.forEach(r => {
      const m = normalizeThaiMonthCell_(r[0]);
      const c = (r[1] || '').toString().trim();
      if (!m || !c) return;
      if (replaceKeys[m + '||' + c]) return;
      const areaVal = parseNum_(r[5]);
      const cumVal = (r.length >= 9 && r[8] !== '' && r[8] !== null && r[8] !== undefined) ? parseNum_(r[8]) : areaVal;
      keptRows.push([m, c, (r[2] || '').toString().trim(), formatThaiAsOfDate_(r[3] || ''), (r[4] || '').toString().trim(), areaVal, Math.round(parseNum_(r[6])), (r[7] || '').toString().trim(), cumVal]);
    });

    const finalRows = [headers].concat(keptRows, incomingRows);
    sheet.clearContents();
    if (finalRows.length > 1) {
      sheet.getRange(2, 1, finalRows.length - 1, 1).setNumberFormat('@');
      sheet.getRange(2, 3, finalRows.length - 1, 2).setNumberFormat('@');
      sheet.getRange(2, 8, finalRows.length - 1, 1).setNumberFormat('@');
    }
    sheet.getRange(1, 1, finalRows.length, headers.length).setValues(finalRows);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#1d4ed8')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('center');
    if (finalRows.length > 1) {
      sheet.getRange(2, 6, finalRows.length - 1, 1).setNumberFormat('#,##0.00');
      sheet.getRange(2, 7, finalRows.length - 1, 1).setNumberFormat('#,##0');
      sheet.getRange(2, 9, finalRows.length - 1, 1).setNumberFormat('#,##0.00');
    }
    SpreadsheetApp.flush();
    clearMonthCache_(getCurrentMonthSheetName(), customSpreadsheetId);
    logEvent_('INFO', 'savePlantingSurveyImport', 'Saved ' + summary.length + ' crop import(s) (overwritten: ' + overwrittenCount + ', inserted: ' + insertedCount + '), ' + incomingRows.length + ' district rows');
    return { status: 'success', savedCount: summary.length, overwrittenCount, insertedCount, totalRows: incomingRows.length, summary };
  } finally {
    lock.releaseLock();
  }
}
function compareThaiMonthDesc_(a, b) {
  const pa = (a || '').trim().split(/\s+/);
  const pb = (b || '').trim().split(/\s+/);
  const yA = Number(pa[1]) || 0;
  const yB = Number(pb[1]) || 0;
  if (yA !== yB) return yB - yA;
  return THAI_MONTHS.indexOf(pb[0]) - THAI_MONTHS.indexOf(pa[0]);
}
function getPlantingSurveyForMonth_(ss, selectedMonth) {
  const output = {};
  if (!ss) return output;
  const sheet = ss.getSheetByName(CONFIG.PLANTING_SURVEY_SHEET);
  if (!sheet) return output;
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return output;
  const colCount = Math.min(Math.max(sheet.getLastColumn(), 8), 9);
  const rows = sheet.getRange(2, 1, lastRow - 1, colCount).getValues();
  const byCrop = {};
  rows.forEach(r => {
    const month = normalizeThaiMonthCell_(r[0]);
    const crop = (r[1] || '').toString().trim();
    const cropYear = (r[2] || '').toString().trim();
    const asOfDate = formatThaiAsOfDate_(r[3] || '');
    const district = (r[4] || '').toString().trim();
    const area = parseNum_(r[5]);
    const farmers = Math.round(parseNum_(r[6]));
    const updatedAt = (r[7] || '').toString().trim();
    const cumulativeArea = (colCount >= 9 && r[8] !== '' && r[8] !== null && r[8] !== undefined) ? parseNum_(r[8]) : area;
    if (!month || !crop || !district) return;
    if (!byCrop[crop]) byCrop[crop] = {};
    if (!byCrop[crop][month]) {
      byCrop[crop][month] = {
        month,
        cropYear,
        asOfDate,
        updatedAt,
        totalArea: 0,
        totalCumulativeArea: 0,
        totalFarmers: 0,
        districts: {}
      };
    }
    const bucket = byCrop[crop][month];
    if (cropYear && !bucket.cropYear) bucket.cropYear = cropYear;
    if (asOfDate && !bucket.asOfDate) bucket.asOfDate = asOfDate;
    if (updatedAt) bucket.updatedAt = updatedAt;
    if (!bucket.districts[district]) {
      bucket.districts[district] = { area: 0, cumulativeArea: 0, farmers: 0 };
    }
    bucket.districts[district].area = Number((bucket.districts[district].area + area).toFixed(2));
    bucket.districts[district].cumulativeArea = Number((bucket.districts[district].cumulativeArea + cumulativeArea).toFixed(2));
    bucket.districts[district].farmers += farmers;
    bucket.totalArea = Number((bucket.totalArea + area).toFixed(2));
    bucket.totalCumulativeArea = Number((bucket.totalCumulativeArea + cumulativeArea).toFixed(2));
    bucket.totalFarmers += farmers;
  });

  Object.keys(byCrop).forEach(crop => {
    const monthMap = byCrop[crop];
    if (selectedMonth && monthMap[selectedMonth]) {
      output[crop] = Object.assign({}, monthMap[selectedMonth], { isFallback: false });
      return;
    }
    const priorMonths = Object.keys(monthMap)
      .filter(m => !selectedMonth || compareThaiMonthDesc_(m, selectedMonth) >= 0)
      .sort(compareThaiMonthDesc_);
    if (priorMonths.length > 0) {
      output[crop] = Object.assign({}, monthMap[priorMonths[0]], { isFallback: true });
    }
  });
  return output;
}
