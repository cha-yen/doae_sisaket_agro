export const EXPORT_CROP_META = [
  { name: 'ข้าวขาวดอกมะลิ 105', short: 'ข้าวหอมมะลิ', group: 'สินค้าข้าว' },
  { name: 'หอมแดง', short: 'หอมแดง', group: 'พืชผัก' },
  { name: 'กระเทียม', short: 'กระเทียม', group: 'พืชผัก' },
  { name: 'พริก', short: 'พริก', group: 'พืชผัก' },
  { name: 'ข้าวโพดเลี้ยงสัตว์', short: 'ข้าวโพด', group: 'พืชไร่' },
  { name: 'มันสำปะหลังโรงงาน', short: 'มันสำปะหลัง', group: 'พืชไร่' },
  { name: 'อ้อยโรงงาน', short: 'อ้อยโรงงาน', group: 'พืชไร่' },
  { name: 'ทุเรียน', short: 'ทุเรียน', group: 'ไม้ผล' },
  { name: 'ส้มโอ', short: 'ส้มโอ', group: 'ไม้ผล' },
  { name: 'มะพร้าว', short: 'มะพร้าว', group: 'ไม้ยืนต้น' },
  { name: 'ยางพารา', short: 'ยางพารา', group: 'ไม้ยืนต้น' },
  { name: 'ปาล์มน้ำมัน', short: 'ปาล์มน้ำมัน', group: 'ไม้ยืนต้น' }
];

const GROUP_EXCEL_FILLS = {
  'สินค้าข้าว': { head: 'FFFEF3C7', sub: 'FFFFFBEB' },
  'พืชผัก': { head: 'FFD1FAE5', sub: 'FFECFDF5' },
  'พืชไร่': { head: 'FFFFE4E6', sub: 'FFFFF1F2' },
  'ไม้ผล': { head: 'FFF3E8FF', sub: 'FFFAF5FF' },
  'ไม้ยืนต้น': { head: 'FFE0F2FE', sub: 'FFF0F9FF' }
};

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
};

const SUMMARY_BORDER = {
  top: { style: 'medium', color: { argb: 'FF64748B' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'double', color: { argb: 'FF475569' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
};

function colIndexToLetter(colNum) {
  let letter = '';
  let n = colNum;
  while (n > 0) {
    const rem = (n - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
}

function sanitizeSheetName(rawName, usedNames) {
  const cleaned = String(rawName || 'รายงาน')
    .replace(/[\\/*?:[\]]/g, '')
    .trim()
    .slice(0, 31) || 'รายงาน';
  let finalName = cleaned;
  let suffix = 2;
  while (usedNames.has(finalName)) {
    const tag = ` (${suffix})`;
    finalName = cleaned.slice(0, 31 - tag.length) + tag;
    suffix++;
  }
  usedNames.add(finalName);
  return finalName;
}

function neutralizeExcelText(rawText) {
  const cleaned = String(rawText || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned) return '';
  if (/^[=+\-@]/.test(cleaned)) {
    return `'${cleaned}`;
  }
  return cleaned;
}

export function sanitizeMonthPayload(monthName, rawMonthData) {
  const safeMonthName = neutralizeExcelText(monthName || rawMonthData?.currentMonth || 'รายงานประจำเดือน') || 'รายงานประจำเดือน';
  const rawDistricts = Array.isArray(rawMonthData?.districts) ? rawMonthData.districts : [];

  const districts = rawDistricts.map(d => {
    const isReported = Boolean(d?.reported);
    const crops = {};
    EXPORT_CROP_META.forEach(c => {
      if (isReported) {
        const rawArea = Number(d?.crops?.[c.name]?.area);
        const rawHH = Number(d?.crops?.[c.name]?.hh);
        crops[c.name] = {
          area: Number.isFinite(rawArea) && rawArea >= 0 ? Math.round(rawArea * 100) / 100 : 0,
          hh: Number.isFinite(rawHH) && rawHH >= 0 ? Math.round(rawHH) : 0
        };
      } else {
        crops[c.name] = { area: null, hh: null };
      }
    });
    return {
      name: neutralizeExcelText(d?.name || ''),
      reported: isReported,
      crops
    };
  });

  return {
    monthName: safeMonthName,
    districts
  };
}

export async function buildMultiMonthWorkbook(sanitizedMonths) {
  const ExcelJSModule = await import('exceljs');
  const ExcelJS = ExcelJSModule.default || ExcelJSModule;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ';
  workbook.created = new Date();
  workbook.modified = new Date();

  const usedNames = new Set();
  const datasets = Array.isArray(sanitizedMonths) ? sanitizedMonths : [];

  datasets.forEach(dataset => {
    const sheetName = sanitizeSheetName(dataset.monthName, usedNames);
    const ws = workbook.addWorksheet(sheetName, {
      views: [{ state: 'frozen', xSplit: 1, ySplit: 6 }],
      pageSetup: {
        paperSize: 9,
        orientation: 'landscape',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 1,
        horizontalCentered: true,
        margins: {
          left: 0.25,
          right: 0.25,
          top: 0.35,
          bottom: 0.35,
          header: 0.2,
          footer: 0.2
        }
      }
    });

    const totalCols = 1 + EXPORT_CROP_META.length * 2 + 2;
    const lastColLetter = colIndexToLetter(totalCols);

    ws.mergeCells(`A1:${lastColLetter}1`);
    const titleCell = ws.getCell('A1');
    titleCell.value = `รายงานสถานการณ์พืชเศรษฐกิจ 12 ชนิด จังหวัดศรีสะเกษ ประจำเดือน${dataset.monthName}`;
    titleCell.font = { name: 'Sarabun', size: 15, bold: true, color: { argb: 'FF065F46' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(1).height = 28;

    ws.mergeCells(`A2:${lastColLetter}2`);
    const subCell = ws.getCell('A2');
    subCell.value = `สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร · ครอบคลุม ${dataset.districts.length} อำเภอ (ข้อมูลสาธารณะ: พื้นที่เพาะปลูกและจำนวนครัวเรือนเกษตรกร)`;
    subCell.font = { name: 'Sarabun', size: 10.5, italic: false, color: { argb: 'FF475569' } };
    subCell.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(2).height = 20;

    ws.getRow(3).height = 6;

    ws.mergeCells('A4:A6');
    const distHead = ws.getCell('A4');
    distHead.value = 'อำเภอ';
    distHead.font = { name: 'Sarabun', size: 11, bold: true, color: { argb: 'FF0F172A' } };
    distHead.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
    distHead.alignment = { vertical: 'middle', horizontal: 'center' };
    distHead.border = THIN_BORDER;

    const groupSpans = [];
    EXPORT_CROP_META.forEach((c, idx) => {
      const startCol = 2 + idx * 2;
      const lastSpan = groupSpans[groupSpans.length - 1];
      if (lastSpan && lastSpan.group === c.group) {
        lastSpan.endCol = startCol + 1;
      } else {
        groupSpans.push({ group: c.group, startCol, endCol: startCol + 1 });
      }
    });

    groupSpans.forEach(span => {
      const startL = colIndexToLetter(span.startCol);
      const endL = colIndexToLetter(span.endCol);
      ws.mergeCells(`${startL}4:${endL}4`);
      const cell = ws.getCell(`${startL}4`);
      const colors = GROUP_EXCEL_FILLS[span.group] || { head: 'FFE2E8F0', sub: 'FFF8FAFC' };
      cell.value = span.group;
      cell.font = { name: 'Sarabun', size: 11, bold: true, color: { argb: 'FF0F172A' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.head } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      for (let col = span.startCol; col <= span.endCol; col++) {
        ws.getCell(4, col).border = THIN_BORDER;
      }
    });

    const totalAreaCol = 2 + EXPORT_CROP_META.length * 2;
    const totalHHCol = totalAreaCol + 1;
    const totalStartL = colIndexToLetter(totalAreaCol);
    const totalEndL = colIndexToLetter(totalHHCol);
    ws.mergeCells(`${totalStartL}4:${totalEndL}5`);
    const totalHead = ws.getCell(`${totalStartL}4`);
    totalHead.value = 'รวมทั้งสิ้น';
    totalHead.font = { name: 'Sarabun', size: 11, bold: true, color: { argb: 'FF0F172A' } };
    totalHead.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
    totalHead.alignment = { vertical: 'middle', horizontal: 'center' };
    for (let r = 4; r <= 5; r++) {
      for (let c = totalAreaCol; c <= totalHHCol; c++) {
        ws.getCell(r, c).border = THIN_BORDER;
      }
    }

    EXPORT_CROP_META.forEach((c, idx) => {
      const areaCol = 2 + idx * 2;
      const hhCol = areaCol + 1;
      const areaL = colIndexToLetter(areaCol);
      const hhL = colIndexToLetter(hhCol);
      const colors = GROUP_EXCEL_FILLS[c.group] || { head: 'FFE2E8F0', sub: 'FFF8FAFC' };

      ws.mergeCells(`${areaL}5:${hhL}5`);
      const cropCell = ws.getCell(`${areaL}5`);
      cropCell.value = c.short;
      cropCell.font = { name: 'Sarabun', size: 10, bold: true, color: { argb: 'FF1E293B' } };
      cropCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors.sub } };
      cropCell.alignment = { vertical: 'middle', horizontal: 'center' };
      ws.getCell(5, areaCol).border = THIN_BORDER;
      ws.getCell(5, hhCol).border = THIN_BORDER;

      const areaUnitCell = ws.getCell(6, areaCol);
      areaUnitCell.value = 'ไร่';
      areaUnitCell.font = { name: 'Sarabun', size: 9.5, bold: true, color: { argb: 'FF047857' } };
      areaUnitCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      areaUnitCell.alignment = { vertical: 'middle', horizontal: 'center' };
      areaUnitCell.border = THIN_BORDER;

      const hhUnitCell = ws.getCell(6, hhCol);
      hhUnitCell.value = 'ครัวเรือน';
      hhUnitCell.font = { name: 'Sarabun', size: 9.5, bold: true, color: { argb: 'FF334155' } };
      hhUnitCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      hhUnitCell.alignment = { vertical: 'middle', horizontal: 'center' };
      hhUnitCell.border = THIN_BORDER;
    });

    const totalAreaUnit = ws.getCell(6, totalAreaCol);
    totalAreaUnit.value = 'ไร่';
    totalAreaUnit.font = { name: 'Sarabun', size: 9.5, bold: true, color: { argb: 'FF047857' } };
    totalAreaUnit.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
    totalAreaUnit.alignment = { vertical: 'middle', horizontal: 'center' };
    totalAreaUnit.border = THIN_BORDER;

    const totalHHUnit = ws.getCell(6, totalHHCol);
    totalHHUnit.value = 'ครัวเรือน';
    totalHHUnit.font = { name: 'Sarabun', size: 9.5, bold: true, color: { argb: 'FF0F172A' } };
    totalHHUnit.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
    totalHHUnit.alignment = { vertical: 'middle', horizontal: 'center' };
    totalHHUnit.border = THIN_BORDER;

    ws.getRow(4).height = 22;
    ws.getRow(5).height = 20;
    ws.getRow(6).height = 19;

    const firstDataRow = 7;
    const areaColLetters = EXPORT_CROP_META.map((_, idx) => colIndexToLetter(2 + idx * 2));
    const hhColLetters = EXPORT_CROP_META.map((_, idx) => colIndexToLetter(3 + idx * 2));

    let hasAnyReported = false;
    const colAreaSums = new Array(EXPORT_CROP_META.length).fill(0);
    const colHHSums = new Array(EXPORT_CROP_META.length).fill(0);

    dataset.districts.forEach((d, dIdx) => {
      const rowNum = firstDataRow + dIdx;
      const row = ws.getRow(rowNum);
      row.height = 19;
      const rowFill = dIdx % 2 === 1
        ? { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } }
        : { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };

      const nameCell = row.getCell(1);
      nameCell.value = d.name;
      nameCell.font = { name: 'Sarabun', size: 10, bold: true, color: { argb: 'FF1E293B' } };
      nameCell.fill = rowFill;
      nameCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      nameCell.border = THIN_BORDER;

      if (d.reported) {
        hasAnyReported = true;
      }

      let rowAreaSum = 0;
      let rowHHSum = 0;

      EXPORT_CROP_META.forEach((c, cIdx) => {
        const areaCol = 2 + cIdx * 2;
        const hhCol = areaCol + 1;
        const areaCell = row.getCell(areaCol);
        const hhCell = row.getCell(hhCol);
        areaCell.fill = rowFill;
        hhCell.fill = rowFill;
        areaCell.border = THIN_BORDER;
        hhCell.border = THIN_BORDER;

        if (!d.reported) {
          areaCell.value = '-';
          areaCell.font = { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
          areaCell.alignment = { vertical: 'middle', horizontal: 'center' };

          hhCell.value = '-';
          hhCell.font = { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
          hhCell.alignment = { vertical: 'middle', horizontal: 'center' };
        } else {
          const areaVal = d.crops?.[c.name]?.area ?? 0;
          const hhVal = d.crops?.[c.name]?.hh ?? 0;
          rowAreaSum += areaVal;
          rowHHSum += hhVal;
          colAreaSums[cIdx] += areaVal;
          colHHSums[cIdx] += hhVal;

          areaCell.value = areaVal;
          areaCell.numFmt = areaVal % 1 !== 0 ? '#,##0.00' : '#,##0';
          areaCell.font = areaVal > 0
            ? { name: 'Sarabun', size: 10, bold: true, color: { argb: 'FF059669' } }
            : { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
          areaCell.alignment = { vertical: 'middle', horizontal: areaVal > 0 ? 'right' : 'center' };

          hhCell.value = hhVal;
          hhCell.numFmt = '#,##0';
          hhCell.font = hhVal > 0
            ? { name: 'Sarabun', size: 10, bold: true, color: { argb: 'FF334155' } }
            : { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
          hhCell.alignment = { vertical: 'middle', horizontal: hhVal > 0 ? 'right' : 'center' };
        }
      });

      const totAreaCell = row.getCell(totalAreaCol);
      const totHHCell = row.getCell(totalHHCol);
      const totalBg = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
      totAreaCell.fill = totalBg;
      totHHCell.fill = totalBg;
      totAreaCell.border = THIN_BORDER;
      totHHCell.border = THIN_BORDER;

      if (!d.reported) {
        totAreaCell.value = '-';
        totAreaCell.font = { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
        totAreaCell.alignment = { vertical: 'middle', horizontal: 'center' };

        totHHCell.value = '-';
        totHHCell.font = { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
        totHHCell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else {
        const roundedRowArea = Math.round(rowAreaSum * 100) / 100;
        totAreaCell.value = {
          formula: `SUM(${areaColLetters.map(l => `${l}${rowNum}`).join(',')})`,
          result: roundedRowArea
        };
        totAreaCell.numFmt = roundedRowArea % 1 !== 0 ? '#,##0.00' : '#,##0';
        totAreaCell.font = roundedRowArea > 0
          ? { name: 'Sarabun', size: 10, bold: true, color: { argb: 'FF047857' } }
          : { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
        totAreaCell.alignment = { vertical: 'middle', horizontal: roundedRowArea > 0 ? 'right' : 'center' };

        totHHCell.value = {
          formula: `SUM(${hhColLetters.map(l => `${l}${rowNum}`).join(',')})`,
          result: rowHHSum
        };
        totHHCell.numFmt = '#,##0';
        totHHCell.font = rowHHSum > 0
          ? { name: 'Sarabun', size: 10, bold: true, color: { argb: 'FF0F172A' } }
          : { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
        totHHCell.alignment = { vertical: 'middle', horizontal: rowHHSum > 0 ? 'right' : 'center' };
      }
    });

    const lastDataRow = firstDataRow + Math.max(0, dataset.districts.length - 1);
    const summaryRowNum = firstDataRow + dataset.districts.length;
    const summaryRow = ws.getRow(summaryRowNum);
    summaryRow.height = 22;

    const sumLabelCell = summaryRow.getCell(1);
    sumLabelCell.value = `รวมทั้งจังหวัด (${dataset.districts.length} อำเภอ)`;
    sumLabelCell.font = { name: 'Sarabun', size: 10.5, bold: true, color: { argb: 'FF0F172A' } };
    sumLabelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
    sumLabelCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    sumLabelCell.border = SUMMARY_BORDER;

    const summaryFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
    const grandFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };

    EXPORT_CROP_META.forEach((_, cIdx) => {
      const areaCol = 2 + cIdx * 2;
      const hhCol = areaCol + 1;
      const areaL = colIndexToLetter(areaCol);
      const hhL = colIndexToLetter(hhCol);
      const areaCell = summaryRow.getCell(areaCol);
      const hhCell = summaryRow.getCell(hhCol);
      areaCell.fill = summaryFill;
      hhCell.fill = summaryFill;
      areaCell.border = SUMMARY_BORDER;
      hhCell.border = SUMMARY_BORDER;

      if (!hasAnyReported) {
        areaCell.value = '-';
        areaCell.font = { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
        areaCell.alignment = { vertical: 'middle', horizontal: 'center' };

        hhCell.value = '-';
        hhCell.font = { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
        hhCell.alignment = { vertical: 'middle', horizontal: 'center' };
      } else {
        const colArea = Math.round(colAreaSums[cIdx] * 100) / 100;
        const colHH = colHHSums[cIdx];

        areaCell.value = {
          formula: `SUM(${areaL}${firstDataRow}:${areaL}${lastDataRow})`,
          result: colArea
        };
        areaCell.numFmt = colArea % 1 !== 0 ? '#,##0.00' : '#,##0';
        areaCell.font = colArea > 0
          ? { name: 'Sarabun', size: 10, bold: true, color: { argb: 'FF047857' } }
          : { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
        areaCell.alignment = { vertical: 'middle', horizontal: colArea > 0 ? 'right' : 'center' };

        hhCell.value = {
          formula: `SUM(${hhL}${firstDataRow}:${hhL}${lastDataRow})`,
          result: colHH
        };
        hhCell.numFmt = '#,##0';
        hhCell.font = colHH > 0
          ? { name: 'Sarabun', size: 10, bold: true, color: { argb: 'FF0F172A' } }
          : { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
        hhCell.alignment = { vertical: 'middle', horizontal: colHH > 0 ? 'right' : 'center' };
      }
    });

    const grandAreaCell = summaryRow.getCell(totalAreaCol);
    const grandHHCell = summaryRow.getCell(totalHHCol);
    grandAreaCell.fill = grandFill;
    grandHHCell.fill = grandFill;
    grandAreaCell.border = SUMMARY_BORDER;
    grandHHCell.border = SUMMARY_BORDER;

    if (!hasAnyReported) {
      grandAreaCell.value = '-';
      grandAreaCell.font = { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
      grandAreaCell.alignment = { vertical: 'middle', horizontal: 'center' };

      grandHHCell.value = '-';
      grandHHCell.font = { name: 'Sarabun', size: 10, color: { argb: 'FF94A3B8' } };
      grandHHCell.alignment = { vertical: 'middle', horizontal: 'center' };
    } else {
      const grandArea = Math.round(colAreaSums.reduce((a, b) => a + b, 0) * 100) / 100;
      const grandHH = colHHSums.reduce((a, b) => a + b, 0);
      const totAreaL = colIndexToLetter(totalAreaCol);
      const totHHL = colIndexToLetter(totalHHCol);

      grandAreaCell.value = {
        formula: `SUM(${totAreaL}${firstDataRow}:${totAreaL}${lastDataRow})`,
        result: grandArea
      };
      grandAreaCell.numFmt = grandArea % 1 !== 0 ? '#,##0.00' : '#,##0';
      grandAreaCell.font = { name: 'Sarabun', size: 10.5, bold: true, color: { argb: 'FF047857' } };
      grandAreaCell.alignment = { vertical: 'middle', horizontal: 'right' };

      grandHHCell.value = {
        formula: `SUM(${totHHL}${firstDataRow}:${totHHL}${lastDataRow})`,
        result: grandHH
      };
      grandHHCell.numFmt = '#,##0';
      grandHHCell.font = { name: 'Sarabun', size: 10.5, bold: true, color: { argb: 'FF0F172A' } };
      grandHHCell.alignment = { vertical: 'middle', horizontal: 'right' };
    }

    const footerRowNum = summaryRowNum + 2;
    ws.mergeCells(`A${footerRowNum}:${lastColLetter}${footerRowNum}`);
    const footerCell = ws.getCell(`A${footerRowNum}`);
    footerCell.value = 'แหล่งข้อมูล: กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ · © 2569 กรมส่งเสริมการเกษตร';
    footerCell.font = { name: 'Sarabun', size: 9.5, italic: true, color: { argb: 'FF64748B' } };
    footerCell.alignment = { vertical: 'middle', horizontal: 'left' };

    ws.getColumn(1).width = 22;
    EXPORT_CROP_META.forEach((_, idx) => {
      const areaCol = 2 + idx * 2;
      const hhCol = areaCol + 1;
      ws.getColumn(areaCol).width = idx === 0 ? 14 : 11.5;
      ws.getColumn(hhCol).width = idx === 0 ? 11.5 : 9.5;
    });
    ws.getColumn(totalAreaCol).width = 15;
    ws.getColumn(totalHHCol).width = 12;
  });

  return workbook;
}

export async function exportAllMonthsToExcel({
  months = [],
  currentData = null,
  fetchMonthDataset,
  fileName = 'รายงานพืชเศรษฐกิจ_12_ชนิด_ศรีสะเกษ.xlsx'
}) {
  const uniqueMonths = Array.from(
    new Set(
      (Array.isArray(months) && months.length > 0
        ? months
        : [currentData?.currentMonth].filter(Boolean))
    )
  );

  const sanitizedList = [];
  for (const monthName of uniqueMonths) {
    let rawDataset = null;
    if (currentData && currentData.currentMonth === monthName && Array.isArray(currentData.districts)) {
      rawDataset = currentData;
    } else if (typeof fetchMonthDataset === 'function') {
      rawDataset = await fetchMonthDataset(monthName);
    }
    if (rawDataset && Array.isArray(rawDataset.districts)) {
      sanitizedList.push(sanitizeMonthPayload(monthName, rawDataset));
    }
  }

  if (sanitizedList.length === 0 && currentData && Array.isArray(currentData.districts)) {
    sanitizedList.push(sanitizeMonthPayload(currentData.currentMonth, currentData));
  }

  const workbook = await buildMultiMonthWorkbook(sanitizedList);
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return { tabCount: sanitizedList.length, fileName };
}
