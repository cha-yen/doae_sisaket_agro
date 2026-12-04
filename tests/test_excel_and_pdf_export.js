import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🧪 Running TDD tests: Multi-Tab ExcelJS Export (PDPA Safe) & Balanced 3-Page PDF Layout (v2.14.0)...\n');

const exportExcelPath = path.join(__dirname, '..', 'src', 'modules', 'crops', 'utils', 'exportExcel.js');
assert(fs.existsSync(exportExcelPath), 'src/modules/crops/utils/exportExcel.js must exist');

const { sanitizeMonthPayload, buildMultiMonthWorkbook, EXPORT_CROP_META } = await import('../src/modules/crops/utils/exportExcel.js');

assert.strictEqual(EXPORT_CROP_META.length, 12, 'EXPORT_CROP_META must cover all 12 economic crops');

const sampleReportedDistrict = {
  name: 'กันทรลักษ์',
  reported: true,
  totalArea: 422460,
  totalHH: 37150,
  submittedAt: '10 พ.ย. 2569 09:30 น.',
  reporterName: 'นายสมชาย รักชาติ',
  reporterPhone: '081-234-5678',
  channel: 'Google Forms',
  note: 'ข้อมูลทดสอบลับเฉพาะเจ้าหน้าที่',
  partialInfo: null,
  crops: Object.fromEntries(
    EXPORT_CROP_META.map((c, idx) => [
      c.name,
      idx === 0 ? { area: 297951.25, hh: 25024 } : { area: 0, hh: 0 }
    ])
  )
};

const sampleUnreportedDistrict = {
  name: 'กันทรารมย์',
  reported: false,
  totalArea: 0,
  totalHH: 0,
  submittedAt: '',
  reporterName: 'นางสาวความลับ',
  reporterPhone: '099-999-9999',
  channel: 'Dashboard',
  note: 'ห้ามหลุดออกไฟล์',
  crops: Object.fromEntries(EXPORT_CROP_META.map(c => [c.name, { area: 0, hh: 0 }]))
};

const sanitizedNov = sanitizeMonthPayload('พฤศจิกายน 2569', {
  currentMonth: 'พฤศจิกายน 2569',
  formUrl: 'https://docs.google.com/forms/secret',
  districts: [sampleReportedDistrict, sampleUnreportedDistrict]
});

const sanitizedJson = JSON.stringify(sanitizedNov);
assert(!sanitizedJson.includes('นายสมชาย รักชาติ'), 'Sanitized payload must NEVER include reporterName');
assert(!sanitizedJson.includes('081-234-5678'), 'Sanitized payload must NEVER include reporterPhone');
assert(!sanitizedJson.includes('099-999-9999'), 'Sanitized payload must NEVER include unreported phone');
assert(!sanitizedJson.includes('ข้อมูลทดสอบลับเฉพาะเจ้าหน้าที่'), 'Sanitized payload must NEVER include note');
assert(!sanitizedJson.includes('ห้ามหลุดออกไฟล์'), 'Sanitized payload must NEVER include secret note');
assert(!sanitizedJson.includes('Google Forms'), 'Sanitized payload must NEVER include channel');
assert(!sanitizedJson.includes('10 พ.ย. 2569'), 'Sanitized payload must NEVER include submittedAt');
assert(!sanitizedJson.includes('docs.google.com'), 'Sanitized payload must NEVER include formUrl');
assert.strictEqual(sanitizedNov.monthName, 'พฤศจิกายน 2569');
assert.strictEqual(sanitizedNov.districts.length, 2);
console.log('✅ Test 1 Passed: sanitizeMonthPayload strips 100% of sensitive PDPA/metadata fields');

const sanitizedDec = sanitizeMonthPayload('ธันวาคม 2569', {
  currentMonth: 'ธันวาคม 2569',
  districts: [sampleUnreportedDistrict]
});

const workbook = await buildMultiMonthWorkbook([sanitizedDec, sanitizedNov]);
assert.strictEqual(workbook.worksheets.length, 2, 'Workbook must contain 1 worksheet tab per month');
assert.strictEqual(workbook.worksheets[0].name, 'ธันวาคม 2569', 'Tab 1 must be ธันวาคม 2569');
assert.strictEqual(workbook.worksheets[1].name, 'พฤศจิกายน 2569', 'Tab 2 must be พฤศจิกายน 2569');

workbook.worksheets.forEach(ws => {
  assert.strictEqual(ws.pageSetup.orientation, 'landscape', `Sheet ${ws.name} must use landscape orientation`);
  assert.strictEqual(ws.pageSetup.fitToWidth, 1, `Sheet ${ws.name} must fit to 1 page wide`);
  assert(ws.views && ws.views[0] && ws.views[0].state === 'frozen', `Sheet ${ws.name} must have frozen panes`);
  ws.eachRow(row => {
    row.eachCell(cell => {
      const str = String(cell.value && typeof cell.value === 'object' ? (cell.value.formula || cell.value.result || '') : (cell.value ?? ''));
      assert(!str.includes('นายสมชาย'), 'Workbook cells must NEVER contain reporterName');
      assert(!str.includes('081-234-5678'), 'Workbook cells must NEVER contain reporterPhone');
      assert(!str.includes('ข้อมูลทดสอบลับ'), 'Workbook cells must NEVER contain note');
      assert(!str.includes('Google Forms'), 'Workbook cells must NEVER contain channel');
    });
  });
});

const decWs = workbook.getWorksheet('ธันวาคม 2569');
assert.strictEqual(decWs.getCell('B7').value, '-', 'Unreported district crop cell in Dec tab must display "-"');
assert.strictEqual(decWs.getCell('Z7').value, '-', 'Unreported district total area cell in Dec tab must display "-"');
assert.strictEqual(decWs.getCell('AA7').value, '-', 'Unreported district total hh cell in Dec tab must display "-"');
assert.strictEqual(decWs.getCell('B8').value, '-', 'Unreported month summary row in Dec tab must display "-"');
assert.strictEqual(decWs.getCell('Z8').value, '-', 'Unreported month grand area cell in Dec tab must display "-"');
assert.strictEqual(decWs.getCell('AA8').value, '-', 'Unreported month grand hh cell in Dec tab must display "-"');

const novWs = workbook.getWorksheet('พฤศจิกายน 2569');
assert.strictEqual(novWs.getCell('B7').value, 297951.25, 'Reported crop area must be stored as numeric value');
assert.strictEqual(novWs.getCell('C7').value, 25024, 'Reported crop hh must be stored as numeric value');
assert.strictEqual(novWs.getCell('D7').value, 0, 'Reported unplanted crop must be stored as numeric 0');
assert(novWs.getCell('Z7').value && typeof novWs.getCell('Z7').value === 'object' && String(novWs.getCell('Z7').value.formula).startsWith('SUM('), 'Reported row total area must use Excel SUM formula');
assert(novWs.getCell('AA7').value && typeof novWs.getCell('AA7').value === 'object' && String(novWs.getCell('AA7').value.formula).startsWith('SUM('), 'Reported row total hh must use Excel SUM formula');
assert.strictEqual(novWs.getCell('B8').value, '-', 'Unreported district row inside Nov tab must display "-"');
assert(novWs.getCell('B9').value && typeof novWs.getCell('B9').value === 'object' && String(novWs.getCell('B9').value.formula).startsWith('SUM('), 'Summary footer row in Nov tab must use Excel SUM formula');
console.log('✅ Test 2 Passed: Multi-tab ExcelJS workbook builds with tabs per month, SUM formulas, 0 vs - consistency, frozen panes, landscape print setup, and zero PII');

const { readAppBundle, readChartsBundle } = await import('./_sourceLoader.js');
const indexCss = fs.readFileSync(path.join(__dirname, '..', 'src', 'shared', 'styles', 'index.css'), 'utf8');
assert(indexCss.includes('print-color-adjust: exact'), 'index.css must enforce exact print colors');
assert(indexCss.includes('break-before: page') || indexCss.includes('page-break-before: always'), 'index.css must define explicit page breaks for balanced 3-page PDF');
assert(indexCss.includes('#smartReportTable'), 'index.css must style #smartReportTable specifically for A4 landscape single-page fit');
assert(indexCss.includes('.print-root'), 'index.css must override .print-root background to pure white #ffffff in @media print');
assert(!indexCss.includes('border-bottom: 2px solid #059669'), 'index.css must NOT include green divider line under print header');
assert(indexCss.includes('border: none !important'), 'index.css must remove outer card border on .print-table-page so Page 3 has single table frame');
assert(indexCss.includes('.print-table-outer'), 'index.css must define .print-table-outer for crisp clipped rounded corners');
assert(indexCss.includes('.print-table-scroll'), 'index.css must define .print-table-scroll separate from .print-table-outer');
assert(indexCss.includes('border: 1px solid #cbd5e1 !important'), 'index.css must use crisp #cbd5e1 outer border for Page 3 PDF table');
assert(indexCss.includes('border-radius: 12px !important'), 'index.css must set 12px rounded corners on .print-table-outer');
assert(indexCss.includes('padding: 2px !important'), 'index.css must add 2px safe print padding on main to prevent edge shaving');
assert(indexCss.includes('font-size: 5.9pt !important'), 'index.css must scale #smartReportTable to 5.9pt so 27 columns never overflow right border');

const appJsx = readAppBundle();
assert(appJsx.includes('exportAllMonthsToExcel'), 'App.jsx must use exportAllMonthsToExcel for unified multi-tab export');
assert(appJsx.includes('onExportExcel={handleExportExcel}'), 'App.jsx must pass handleExportExcel to DataTableSection');
assert(appJsx.includes('print-only-header'), 'App.jsx must include print-only official DOAE executive header');
assert(appJsx.includes('print-root'), 'App.jsx must tag root container with print-root for pure-white print background');
assert(appJsx.includes('handlePrintPDF'), 'App.jsx must use handlePrintPDF for coordinated ECharts print');

const loaderJsx = fs.readFileSync(path.join(__dirname, '..', 'src', 'shared', 'components', 'ScreenLoaderOverlay.jsx'), 'utf8');
assert(loaderJsx.includes('no-print'), 'ScreenLoaderOverlay must carry no-print class so it never prints in PDF');

const chartsJsx = readChartsBundle();
assert(chartsJsx.includes('beforeprint'), 'ChartsSection must handle beforeprint to resize charts cleanly for PDF');
assert(chartsJsx.includes('print-page-break'), 'ChartsSection must mark page 2 boundary with print-page-break');
assert(chartsJsx.includes('grid: { left: 30, right: 16'), 'overviewBarOption must use grid.left: 30 so rotated left-most crop label is never clipped');
assert(!chartsJsx.includes('resize({ width: w'), 'ChartsSection must NEVER pass numeric { width: w, height: h } to ECharts resize() because ZRender permanently locks SVGPainter dimensions');
assert(chartsJsx.includes("resize({ width: 'auto', height: 'auto', animation: { duration: 0 } })"), 'ChartsSection must always use auto width/height in resize() so charts restore 100% full width after Print Preview');
assert(chartsJsx.includes('restoreChartSize') && chartsJsx.includes('cancelAnimationFrame(restoreRaf)') && chartsJsx.includes('clearTimeout(restoreTimer)'), 'ChartsSection must restore chart dimensions via rAF + fallback timer on afterprint and clean up on unmount');

const tableJsx = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'DataTableSection.jsx'), 'utf8');
assert(tableJsx.includes('print-table-page'), 'DataTableSection must mark page 3 boundary with print-table-page');
assert(tableJsx.includes('print-table-outer') && tableJsx.includes('print-table-scroll'), 'DataTableSection must separate print-table-outer and print-table-scroll wrappers');
assert(tableJsx.includes('onExportExcel'), 'DataTableSection must accept onExportExcel prop');
assert(!tableJsx.includes('XLSX.utils.table_to_book'), 'DataTableSection must no longer use raw unstyled table_to_book');
console.log('✅ Test 3 Passed: Balanced 3-page A4 Landscape PDF rules, print header, ECharts beforeprint sync, and unified ExcelJS export verified');

console.log('\n🎉 ALL MULTI-TAB EXCELJS & 3-PAGE PDF EXPORT TESTS PASSED 100%!');
