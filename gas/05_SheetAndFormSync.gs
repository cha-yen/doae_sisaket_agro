function getDistrictRows_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < SHEET.FIRST_DATA_ROW) return [];
  const abVals = sheet.getRange(SHEET.FIRST_DATA_ROW, 1, lastRow - SHEET.FIRST_DATA_ROW + 1, 2).getValues();
  const exclude = ['รวม', 'รวมทั้งสิ้น', 'รวมทั้งจังหวัด', 'อำเภอ', 'ลำดับ', 'ลำดับที่', 'เฉลี่ย', 'เป้าหมาย'];
  const rows = [];
  for (let i = 0; i < abVals.length; i++) {
    const seq = abVals[i][0];
    const seqStr = (seq !== null && seq !== undefined) ? seq.toString().trim() : '';
    const name = abVals[i][1] ? abVals[i][1].toString().trim() : '';
    if (seqStr && exclude.some(ex => seqStr.startsWith(ex))) continue;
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
  const totalLabelRange = sheet.getRange(totalRow, 1, 1, 2);
  if (!totalLabelRange.isPartOfMerge()) totalLabelRange.merge();
  sheet.getRange(totalRow, 1).setValue('รวม');
  totalLabelRange.setHorizontalAlignment('center').setVerticalAlignment('middle').setFontWeight('bold');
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
  const officer = (CONFIG.CONTACT_NAME || 'เจ้าหน้าที่ผู้ดูแลระบบ').trim();
  const unit = (CONFIG.CONTACT_UNIT || 'กลุ่มยุทธศาสตร์และสารสนเทศ').trim();
  const phone = formatThaiPhone_(CONFIG.CONTACT_PHONE);
  return phone ? `${officer} (${unit}) โทร. ${phone}` : `${officer} (${unit})`;
}

function formatDashboardUrl_() {
  const dashUrl = (CONFIG.DASHBOARD_URL || 'https://doae-sisaket-agro.vercel.app/').trim();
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
  if (!form) {
    logEvent_('WARN', 'syncForm_', 'ไม่พบ Google Form ที่เชื่อมโยง (ตรวจสอบ FORM_ID / DEFAULT_FORM_URL)');
    return;
  }
  const now = new Date();
  const isOpen = isSubmissionCycleOpen_(now);
  const day = Number(Utilities.formatDate(now, 'Asia/Bangkok', 'd'));

  try {
    const cleanTitle = form.getTitle().replace(/\s*\([^)]*\)\s*$/, '').trim();
    form.setTitle(`${cleanTitle} (${monthYear})`);
  } catch (e) {
    logEvent_('WARN', 'syncForm_', 'setTitle: ' + e.message);
  }
  const descText = buildFormDescription_(monthYear);
  try {
    form.setDescription(descText);
  } catch (err1) {
    try {
      Utilities.sleep(500);
      form.setDescription(descText);
    } catch (err2) {
      logEvent_('WARN', 'syncForm_', 'setDescription: ' + err2.message);
    }
  }
  try { form.setConfirmationMessage(buildConfirmationMessage_(monthYear)); } catch (e) {
    logEvent_('WARN', 'syncForm_', 'setConfirmationMessage: ' + e.message);
  }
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
    const contactPhone = CONFIG.CONTACT_PHONE ? formatThaiPhone_(CONFIG.CONTACT_PHONE) : '';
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
function setupForm() {
  ensureMonthReady();
  try {
    const props = PropertiesService.getScriptProperties().getProperties() || {};
    const form = getForm_();
    const expectedContact = formatContactInfo_();
    const currentDesc = form && typeof form.getDescription === 'function' ? String(form.getDescription() || '') : '';
    const diag = {
      scriptVersion: CONFIG.SCRIPT_VERSION,
      propertyKeys: Object.keys(props),
      contactNameSet: Boolean(CONFIG.CONTACT_NAME),
      contactPhoneSet: Boolean(CONFIG.CONTACT_PHONE),
      formFound: Boolean(form),
      formId: form && typeof form.getId === 'function' ? form.getId() : '',
      formTitle: form && typeof form.getTitle === 'function' ? form.getTitle() : '',
      descriptionSynced: Boolean(currentDesc && currentDesc.indexOf(expectedContact) !== -1)
    };
    Logger.log('setupForm diagnostic: ' + JSON.stringify(diag));
  } catch (e) {
    Logger.log('setupForm diagnostic error: ' + e.message);
  }
}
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
