import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import {
  detectCropNameStrict,
  formatThaiAsOfDate,
  parseAllDistrictsCumulativeRows,
  buildDistrictComparison,
  buildCropOverviewComparison
} from '../src/modules/crops/utils/plantingSurvey.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing Planting Survey Monthly vs Total Split & Thai Date Standard (TDD v2.21.0) ---');

assert.strictEqual(detectCropNameStrict('รายงานการผลิต_หอมแดง_ปี2569_02122569-1515.xlsx'), 'หอมแดง');
assert.strictEqual(detectCropNameStrict('รายงานการผลิต_ข้าวหอมมะลิ_ปี2569.xlsx'), 'ข้าวขาวดอกมะลิ 105');
assert.strictEqual(detectCropNameStrict('รายงานการผลิต_มะม่วง_ปี2569.xlsx'), null, 'Must return null for crops outside the 12 official crops');

assert.strictEqual(formatThaiAsOfDate('02/12/2569 15:15 น.'), '2 ธ.ค. 2569 เวลา 15:15 น.');
assert.strictEqual(formatThaiAsOfDate('02/12/2026 09:05'), '2 ธ.ค. 2569 เวลา 09:05 น.');
assert.strictEqual(formatThaiAsOfDate('02/12/2569'), '2 ธ.ค. 2569');
assert.strictEqual(formatThaiAsOfDate('2 ธ.ค. 2569 เวลา 15:15 น.'), '2 ธ.ค. 2569 เวลา 15:15 น.');
console.log('✓ detectCropNameStrict & formatThaiAsOfDate unified Thai date-time standard verified');

const sampleXlsxPath = 'C:/Users/prapr/.gemini/antigravity/brain/085fd01f-bcd2-4fbd-afad-fdcdf6dedab3/.user_uploaded/media_1796199389647_d83b5970.xlsx';
let allDistRows = [
  ['ภาพรวมการผลิตทั้งจังหวัด · ทุกอำเภอในตารางเดียว · หอมแดง ปีการผลิต 2569 (รายสัปดาห์)'],
  [],
  ['อำเภอ', 'รายการ', 'ก.ย. 69 ส.4', 'ต.ค. 69 ส.1', 'ต.ค. 69 ส.2', 'ต.ค. 69 ส.3', 'ต.ค. 69 ส.4', 'พ.ย. 69 ส.1', 'พ.ย. 69 ส.2', 'พ.ย. 69 ส.3', 'พ.ย. 69 ส.4', 'ธ.ค. 69 ส.1', 'รวม'],
  ['กันทรารมย์', 'เกษตรกร (ราย)', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 981],
  ['', 'ปลูก (ไร่)', 0, 178, 600, 541, 844, 94, 225, 312, 20, 0, 2814],
  ['ขุขันธ์', 'เกษตรกร (ราย)', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 14],
  ['', 'ปลูก (ไร่)', 0, 0, 0, 0, 0, 0, 0, 0, 20, 0, 20],
  ['พยุห์', 'เกษตรกร (ราย)', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 68],
  ['', 'ปลูก (ไร่)', 0, 0, 15, 41, 24, 10, 0, 0, 0, 0, 90],
  ['เมืองศรีสะเกษ', 'เกษตรกร (ราย)', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10],
  ['', 'ปลูก (ไร่)', 0, 0, 0, 0, 0, 10, 0, 0, 0, 0, 10],
  ['ยางชุมน้อย', 'เกษตรกร (ราย)', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5073],
  ['', 'ปลูก (ไร่)', 1023, 2445, 5440, 0, 9928, 384, 144, 593, 0, 0, 19957],
  ['ราษีไศล', 'เกษตรกร (ราย)', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 838],
  ['', 'ปลูก (ไร่)', 0, 8, 310, 967, 500, 500, 500, 500, 500, 0, 3785],
  ['วังหิน', 'เกษตรกร (ราย)', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 42],
  ['', 'ปลูก (ไร่)', 0, 0, 0, 0, 0, 31, 0, 0, 0, 0, 31],
  ['ภาพรวมทั้งจังหวัด', 'ปลูก (ไร่)', 1023, 2631, 6365, 1549, 11296, 1029, 869, 1405, 540, 0, 26707]
];
let metaAsOfDate = '02/12/2569 15:15 น.';

if (fs.existsSync(sampleXlsxPath)) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(sampleXlsxPath);
  const ws = wb.getWorksheet('ทุกอำเภอ');
  assert(ws, 'Attached Excel must contain worksheet ทุกอำเภอ');
  allDistRows = [];
  for (let r = 1; r <= ws.rowCount; r++) {
    const rowVals = ws.getRow(r).values.slice(1).map(v => {
      if (v && typeof v === 'object') {
        if (v.richText) return v.richText.map(t => t.text).join('');
        if ('result' in v) return v.result;
        return '';
      }
      return v ?? '';
    });
    allDistRows.push(rowVals);
  }
  const ws1 = wb.getWorksheet('รายอำเภอ');
  if (ws1) {
    const r2 = ws1.getRow(2).values.slice(1).join(' ');
    const m = r2.match(/ข้อมูล\s*ณ\s*([0-9/\-\s:.]+น\.?)/);
    if (m) metaAsOfDate = m[1].trim();
  }
  console.log('✓ Loaded real attached Excel worksheet ทุกอำเภอ');
}

const parsedWorkbook = parseAllDistrictsCumulativeRows(allDistRows, {
  fileName: 'รายงานการผลิต_หอมแดง_ปี2569_02122569-1515.xlsx',
  asOfDate: metaAsOfDate
});
assert.strictEqual(parsedWorkbook.crop, 'หอมแดง');
assert.strictEqual(parsedWorkbook.cropYear, '2569');
assert.strictEqual(parsedWorkbook.asOfDate, '2 ธ.ค. 2569 เวลา 15:15 น.', 'asOfDate must be formatted to system Thai date-time standard');
assert.deepStrictEqual(
  parsedWorkbook.availableMonths,
  ['ธันวาคม 2569', 'พฤศจิกายน 2569', 'ตุลาคม 2569', 'กันยายน 2569']
);

const sepData = parsedWorkbook.byMonth['กันยายน 2569'];
assert.strictEqual(sepData.totalArea, 1023, 'Sep monthly area must be 1,023');
assert.strictEqual(sepData.totalCumulativeArea, 26707, 'Sep cumulative crop-year total must be 26,707');

const octData = parsedWorkbook.byMonth['ตุลาคม 2569'];
assert.strictEqual(octData.totalArea, 21841, 'Oct monthly area must be 21,841 (Oct weeks only)');
assert.strictEqual(octData.districts.find(d => d.name === 'ราษีไศล').area, 1785);
assert.strictEqual(octData.totalCumulativeArea, 26707);

const novData = parsedWorkbook.byMonth['พฤศจิกายน 2569'];
assert.strictEqual(novData.totalArea, 3843, 'Nov monthly area must be 3,843 (Nov weeks only)');
assert.strictEqual(novData.districts.find(d => d.name === 'ราษีไศล').area, 2000, 'Nov Rasi Salai monthly area must be 500x4 = 2,000');
assert.strictEqual(novData.districts.find(d => d.name === 'ราษีไศล').cumulativeArea, 3785, 'Rasi Salai crop-year cumulative must be 3,785');
assert.strictEqual(novData.districts.find(d => d.name === 'ยางชุมน้อย').area, 1121);
assert.strictEqual(novData.totalCumulativeArea, 26707, 'Nov crop-year cumulative total must be 26,707');
assert.strictEqual(novData.totalFarmers, 7026);
assert.strictEqual(novData.districts.length, 7, 'Must have 7 active districts and exclude ภาพรวมทั้งจังหวัด');
assert(!novData.districts.some(d => d.name.includes('ภาพรวม')), 'Must exclude ภาพรวมทั้งจังหวัด');

const decData = parsedWorkbook.byMonth['ธันวาคม 2569'];
assert.strictEqual(decData.totalArea, 0, 'Dec monthly area must be 0');
assert.strictEqual(decData.totalCumulativeArea, 26707, 'Dec crop-year cumulative total must remain 26,707');
assert.strictEqual(decData.totalFarmers, 7026);
console.log('✓ parseAllDistrictsCumulativeRows accurately separates monthly area (2,000/3,843) and crop-year total (3,785/26,707)');

const regDistricts = [
  { name: 'ราษีไศล', crops: { 'หอมแดง': { area: 216.62, hh: 85 } } },
  { name: 'ยางชุมน้อย', crops: { 'หอมแดง': { area: 201, hh: 60 } } },
  { name: 'กันทรารมย์', crops: { 'หอมแดง': { area: 504.61, hh: 128 } } }
];
const plantingSurveyPayload = {
  'หอมแดง': {
    month: 'พฤศจิกายน 2569',
    cropYear: '2569',
    asOfDate: '2 ธ.ค. 2569 เวลา 15:15 น.',
    isFallback: false,
    totalArea: 3843,
    totalCumulativeArea: 26707,
    totalFarmers: 7026,
    districts: {
      'ยางชุมน้อย': { area: 1121, cumulativeArea: 19957, farmers: 5073 },
      'ราษีไศล': { area: 2000, cumulativeArea: 3785, farmers: 838 },
      'กันทรารมย์': { area: 651, cumulativeArea: 2814, farmers: 981 },
      'ขุขันธ์': { area: 20, cumulativeArea: 20, farmers: 14 },
      'พยุห์': { area: 10, cumulativeArea: 90, farmers: 68 },
      'เมืองศรีสะเกษ': { area: 10, cumulativeArea: 10, farmers: 10 },
      'วังหิน': { area: 31, cumulativeArea: 31, farmers: 42 }
    }
  }
};

const overviewAll = buildCropOverviewComparison(regDistricts, 'ALL', plantingSurveyPayload, 'area');
assert.strictEqual(overviewAll.items[0].surveyVal, 26707, 'ภาพรวมทุกพืช must use crop-year total (26,707 rai)');
assert.strictEqual(overviewAll.overallPct, 3.45);

const overviewYCN = buildCropOverviewComparison(regDistricts, 'ยางชุมน้อย', plantingSurveyPayload, 'area');
assert.strictEqual(overviewYCN.items[0].surveyVal, 19957, 'District-filtered ภาพรวมทุกพืช must use cumulativeArea (19,957 rai)');

const cmpDistrict = buildDistrictComparison(regDistricts, 'หอมแดง', plantingSurveyPayload['หอมแดง'], 'cmp_area');
assert.strictEqual(cmpDistrict.totalSurveyArea, 3843, 'รายพืช 22 อำเภอ must use monthly area (3,843 rai)');
const rasiItem = cmpDistrict.items.find(i => i.name === 'ราษีไศล');
assert.strictEqual(rasiItem.surveyArea, 2000, 'รายพืช 22 อำเภอ Rasi Salai must show monthly 2,000 rai');
assert.strictEqual(cmpDistrict.items[0].name, 'ราษีไศล', 'Rasi Salai (2,000 rai) ranks #1 in Nov monthly view');
console.log('✓ buildCropOverviewComparison uses crop-year total (26,707) while buildDistrictComparison uses monthly area (3,843 / 2,000)');

const { readGasBundle, readChartsBundle } = await import('./_sourceLoader.js');
const codeGs = readGasBundle();
const urlDialogMatch = codeGs.match(/function openUrlDialog_\([\s\S]*?function doGet\(/);
assert(urlDialogMatch && !urlDialogMatch[0].includes('window.open(') && !urlDialogMatch[0].includes(',800)'));

const importDialogMatch = codeGs.match(/function buildPlantingSurveyImportHtml_\([\s\S]*?function getOrCreatePlantingSurveySheet_/);
assert(importDialogMatch);
const importDialogCode = importDialogMatch[0];
assert(importDialogCode.includes('background:#ffffff'));
assert(!importDialogCode.includes('ปิดหน้าต่าง'));
assert(importDialogCode.includes('justify-content:center'));
assert(!importDialogCode.includes('<select'));
assert(importDialogCode.includes('ทุกอำเภอ'));
assert(importDialogCode.includes('จะเขียนทับข้อมูลเดิม'));

function createMockSpreadsheet() {
  const sheets = new Map();
  function makeSheet(name) {
    let grid = [];
    return {
      getName: () => name,
      getLastRow: () => grid.length,
      getLastColumn: () => grid.reduce((m, r) => Math.max(m, r.length), 0),
      getMaxRows: () => Math.max(grid.length, 100),
      getMaxColumns: () => 20,
      setFrozenRows: () => {},
      clearContents: () => { grid = []; },
      appendRow: row => { grid.push([...row]); },
      getRange: (r, c, numRows = 1, numCols = 1) => ({
        getValues: () => {
          const out = [];
          for (let i = 0; i < numRows; i++) {
            const srcRow = grid[r - 1 + i] || [];
            const row = [];
            for (let j = 0; j < numCols; j++) {
              row.push(srcRow[c - 1 + j] !== undefined ? srcRow[c - 1 + j] : '');
            }
            out.push(row);
          }
          return out;
        },
        setValues: function(vals) {
          for (let i = 0; i < vals.length; i++) {
            while (grid.length < r - 1 + i + 1) grid.push([]);
            for (let j = 0; j < vals[i].length; j++) {
              grid[r - 1 + i][c - 1 + j] = vals[i][j];
            }
          }
          return this;
        },
        setValue: function(val) {
          while (grid.length < r) grid.push([]);
          grid[r - 1][c - 1] = val;
          return this;
        },
        setFontWeight: function() { return this; },
        setBackground: function() { return this; },
        setFontColor: function() { return this; },
        setHorizontalAlignment: function() { return this; },
        setNumberFormat: function() { return this; }
      }),
      hideSheet: () => {}
    };
  }
  return {
    getSheetByName: name => sheets.get(name) || null,
    insertSheet: name => {
      const s = makeSheet(name);
      sheets.set(name, s);
      return s;
    },
    getSheets: () => Array.from(sheets.values())
  };
}

const mockSS = createMockSpreadsheet();
mockSS.insertSheet('พฤศจิกายน 2569');
mockSS.insertSheet('ธันวาคม 2569');

const gasCtx = {
  SpreadsheetApp: {
    getActiveSpreadsheet: () => mockSS,
    openById: () => mockSS,
    flush: () => {}
  },
  LockService: {
    getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} })
  },
  CacheService: {
    getScriptCache: () => ({ get: () => null, put: () => {}, remove: () => {} })
  },
  PropertiesService: {
    getScriptProperties: () => ({ getProperty: () => '' })
  },
  Utilities: {
    formatDate: (d, tz, fmt) => {
      if (fmt === 'd') return '3';
      if (fmt === 'M') return '12';
      if (fmt === 'HH:mm') return '13:20';
      if (fmt === 'yyyy') return '2026';
      return '2026-12-03';
    }
  }
};
vm.runInNewContext(codeGs, gasCtx);

assert.strictEqual(gasCtx.formatThaiAsOfDate_('02/12/2569 15:15 น.'), '2 ธ.ค. 2569 เวลา 15:15 น.');
assert.strictEqual(gasCtx.normalizeThaiMonthCell_(new Date(2569, 10, 1, 7, 0, 0)), 'พฤศจิกายน 2569');

gasCtx.savePlantingSurveyImport([
  {
    month: 'พฤศจิกายน 2569',
    crop: 'หอมแดง',
    cropYear: '2569',
    asOfDate: '02/12/2569 15:15 น.',
    districts: [
      { name: 'ราษีไศล', area: 2000, cumulativeArea: 3785, farmers: 838 },
      { name: 'ยางชุมน้อย', area: 1121, cumulativeArea: 19957, farmers: 5073 }
    ]
  }
]);

const novRes = gasCtx.getPlantingSurveyForMonth_(mockSS, 'พฤศจิกายน 2569');
assert(novRes['หอมแดง'], 'Must return พฤศจิกายน 2569 data');
assert.strictEqual(novRes['หอมแดง'].isFallback, false);
assert.strictEqual(novRes['หอมแดง'].asOfDate, '2 ธ.ค. 2569 เวลา 15:15 น.', 'Code.gs must store and return Thai standard date-time format');
assert.strictEqual(novRes['หอมแดง'].totalArea, 3121, 'Must sum monthly area');
assert.strictEqual(novRes['หอมแดง'].totalCumulativeArea, 23742, 'Must sum cumulative area');
assert.strictEqual(novRes['หอมแดง'].districts['ราษีไศล'].area, 2000);
assert.strictEqual(novRes['หอมแดง'].districts['ราษีไศล'].cumulativeArea, 3785);

const decCarry = gasCtx.getPlantingSurveyForMonth_(mockSS, 'ธันวาคม 2569');
assert(decCarry['หอมแดง'], 'Dec without its own import must carry forward latest prior month (Nov)');
assert.strictEqual(decCarry['หอมแดง'].isFallback, true);
assert.strictEqual(decCarry['หอมแดง'].month, 'พฤศจิกายน 2569');
assert.strictEqual(decCarry['หอมแดง'].districts['ราษีไศล'].area, 2000);

const octEmpty = gasCtx.getPlantingSurveyForMonth_(mockSS, 'ตุลาคม 2569');
assert.strictEqual(Object.keys(octEmpty).length, 0, 'Must NEVER pull future Nov data backward into Oct');

gasCtx.savePlantingSurveyImport([
  {
    month: 'ธันวาคม 2569',
    crop: 'หอมแดง',
    cropYear: '2569',
    asOfDate: '10/12/2569 11:00 น.',
    districts: [
      { name: 'ราษีไศล', area: 450, cumulativeArea: 4235, farmers: 850 }
    ]
  }
]);
const decExact = gasCtx.getPlantingSurveyForMonth_(mockSS, 'ธันวาคม 2569');
assert.strictEqual(decExact['หอมแดง'].isFallback, false, 'Once Dec is imported, must switch to Dec exact data');
assert.strictEqual(decExact['หอมแดง'].districts['ราษีไศล'].area, 450, 'Must show Dec monthly area ONLY (never stack Nov + Dec)');
assert.strictEqual(decExact['หอมแดง'].asOfDate, '10 ธ.ค. 2569 เวลา 11:00 น.');
const novStill = gasCtx.getPlantingSurveyForMonth_(mockSS, 'พฤศจิกายน 2569');
assert.strictEqual(novStill['หอมแดง'].districts['ราษีไศล'].area, 2000, 'Nov data must remain untouched');
console.log('✓ Code.gs 9-column storage, formatThaiAsOfDate_, and Backward-Only Carry-Forward Fallback verified');

const chartsSrc = readChartsBundle();
const cmpCardSrc = fs.readFileSync(path.join(ROOT, 'src', 'modules', 'crops', 'components', 'ComparisonChartCard.jsx'), 'utf-8');
assert(chartsSrc.includes('id="sec-comparison"'));
assert(chartsSrc.includes('ภาพรวมทุกพืช'));
assert(chartsSrc.includes('ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ครัวเรือน)') && chartsSrc.includes('ข้อมูลสำรวจการเพาะปลูก (ครัวเรือน)'));
assert(!chartsSrc.includes('ข้อมูลสำรวจการเพาะปลูก (ราย)'));
assert(!chartsSrc.includes('>พื้นที่ (ไร่)<') && !chartsSrc.includes('>เกษตรกร (ราย)<'));
assert(!chartsSrc.includes('ประจำเดือน ${activeMonthLabel}'), 'Must remove strikethrough ประจำเดือน prefix from tooltip');
assert(!chartsSrc.includes('· ประจำเดือน ${data.currentMonth}'), 'Must remove strikethrough ประจำเดือน prefix from summary pill');
assert(chartsSrc.includes('ข้อมูล ณ '), 'Must keep ข้อมูล ณ verification date-time');
assert(!/<EChartBox[^>]*onClick=/.test(chartsSrc), 'All EChartBox charts must have onClick removed');
assert(!cmpCardSrc.includes('สัดส่วน'), 'Comparison tooltips must NOT display สัดส่วน percentage');
assert(!cmpCardSrc.includes('coveragePct') && !cmpCardSrc.includes('coverageAreaPct') && !cmpCardSrc.includes('coverageFarmersPct'), 'Comparison charts must NOT render coverage percentages on bar labels or tooltips');
assert(cmpCardSrc.includes('ส่วนต่าง'), 'Comparison tooltips must keep clean ส่วนต่าง (+/-) summary');
const cmpSectionBlock = cmpCardSrc.substring(cmpCardSrc.indexOf('id="sec-comparison"'));
assert(!cmpSectionBlock.includes('overallPct') && !cmpSectionBlock.includes('overallAreaPct') && !cmpSectionBlock.includes('overallFarmersPct'), 'Comparison summary pill must NOT render any single percentage badge');
console.log('✓ ChartsSection removes all percentages from #sec-comparison (pill, bar labels, tooltips) while preserving ส่วนต่าง and ข้อมูล ณ');

const filesToCheckZeroComments = [
  path.join(ROOT, 'src', 'modules', 'crops', 'utils', 'plantingSurvey.js'),
  path.join(ROOT, 'src', 'modules', 'crops', 'components', 'ComparisonChartCard.jsx'),
  path.join(ROOT, 'src', 'modules', 'crops', 'CropsModule.jsx'),
  path.join(ROOT, 'src', 'App.jsx')
];
for (const fp of filesToCheckZeroComments) {
  const txt = fs.readFileSync(fp, 'utf-8');
  assert(!/^\s*\/\/|^\s*\/\*|\*\//m.test(txt), `Zero comments rule violated in ${path.basename(fp)}`);
}
console.log('✓ Zero comments rule verified across all modified source files');

console.log('\n--- ALL v2.21.0 PLANTING SURVEY TESTS PASSED ---');
