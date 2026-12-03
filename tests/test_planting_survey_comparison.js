import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import {
  detectCropNameStrict,
  parseAllDistrictsCumulativeRows,
  buildDistrictComparison,
  buildCropOverviewComparison
} from '../src/utils/plantingSurvey.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing Planting Survey Excel Import (ทุกอำเภอ) & Comparison Card (TDD v2.19.0) ---');

assert.strictEqual(detectCropNameStrict('รายงานการผลิต_หอมแดง_ปี2569_02122569-1515.xlsx'), 'หอมแดง');
assert.strictEqual(detectCropNameStrict('รายงานการผลิต_ข้าวหอมมะลิ_ปี2569.xlsx'), 'ข้าวขาวดอกมะลิ 105');
assert.strictEqual(detectCropNameStrict('รายงานการผลิต_มะม่วง_ปี2569.xlsx'), null, 'Must return null for crops outside the 12 official crops');
console.log('✓ detectCropNameStrict matches 12 official crops and rejects unknown crops');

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
assert.strictEqual(parsedWorkbook.asOfDate, '02/12/2569 15:15 น.');
assert.deepStrictEqual(
  parsedWorkbook.availableMonths,
  ['ธันวาคม 2569', 'พฤศจิกายน 2569', 'ตุลาคม 2569', 'กันยายน 2569'],
  'Must extract all 4 months sorted latest-first'
);

const sepData = parsedWorkbook.byMonth['กันยายน 2569'];
assert.strictEqual(sepData.totalArea, 1023, 'Sep cumulative area must be 1,023');
assert.strictEqual(sepData.districts.length, 1, 'Only ยางชุมน้อย planted by Sep');

const octData = parsedWorkbook.byMonth['ตุลาคม 2569'];
assert.strictEqual(octData.totalArea, 22864, 'Oct cumulative area must be 1,023 + 21,841 = 22,864');

const novData = parsedWorkbook.byMonth['พฤศจิกายน 2569'];
assert.strictEqual(novData.totalArea, 26707, 'Nov cumulative area must be 26,707');
assert.strictEqual(novData.totalFarmers, 7026, 'Nov total farmers must be 7,026');
assert.strictEqual(novData.districts.length, 7, 'Must have 7 active districts and exclude ภาพรวมทั้งจังหวัด');
assert(!novData.districts.some(d => d.name.includes('ภาพรวม')), 'Must exclude ภาพรวมทั้งจังหวัด');

const decData = parsedWorkbook.byMonth['ธันวาคม 2569'];
assert.strictEqual(decData.totalArea, 26707, 'Dec cumulative area must remain 26,707 (not drop to 0 in harvest month)');
assert.strictEqual(decData.totalFarmers, 7026);
console.log('✓ parseAllDistrictsCumulativeRows computes exact cumulative totals per month and excludes ภาพรวมทั้งจังหวัด');

const regDistricts = [
  { name: 'ราษีไศล', crops: { 'หอมแดง': { area: 216.62, hh: 85 } } },
  { name: 'ยางชุมน้อย', crops: { 'หอมแดง': { area: 201, hh: 60 } } },
  { name: 'กันทรารมย์', crops: { 'หอมแดง': { area: 504.61, hh: 128 } } }
];
const plantingSurveyPayload = {
  'หอมแดง': {
    month: 'ธันวาคม 2569',
    cropYear: '2569',
    asOfDate: '02/12/2569 15:15 น.',
    isFallback: false,
    totalArea: 26707,
    totalFarmers: 7026,
    districts: {
      'ยางชุมน้อย': { area: 19957, farmers: 5073 },
      'ราษีไศล': { area: 3785, farmers: 838 },
      'กันทรารมย์': { area: 2814, farmers: 981 },
      'ขุขันธ์': { area: 20, farmers: 14 },
      'พยุห์': { area: 90, farmers: 68 },
      'เมืองศรีสะเกษ': { area: 10, farmers: 10 },
      'วังหิน': { area: 31, farmers: 42 }
    }
  }
};

const overviewAll = buildCropOverviewComparison(regDistricts, 'ALL', plantingSurveyPayload, 'area');
assert.strictEqual(overviewAll.items.length, 1);
assert.strictEqual(overviewAll.items[0].crop, 'หอมแดง');
assert.strictEqual(overviewAll.items[0].regVal, 922.23);
assert.strictEqual(overviewAll.items[0].surveyVal, 26707);
assert.strictEqual(overviewAll.overallPct, 3.45);

const overviewYCN = buildCropOverviewComparison(regDistricts, 'ยางชุมน้อย', plantingSurveyPayload, 'area');
assert.strictEqual(overviewYCN.items[0].regVal, 201);
assert.strictEqual(overviewYCN.items[0].surveyVal, 19957);
assert.strictEqual(overviewYCN.items[0].coveragePct, 1.01);

const cmpDistrict = buildDistrictComparison(regDistricts, 'หอมแดง', plantingSurveyPayload['หอมแดง'], 'cmp_area');
assert.strictEqual(cmpDistrict.items.length, 7);
assert.strictEqual(cmpDistrict.items[0].name, 'ยางชุมน้อย');
console.log('✓ buildCropOverviewComparison (province + district scope) & buildDistrictComparison work accurately');

const codeGs = fs.readFileSync(path.join(ROOT, 'Code.gs'), 'utf-8');
const urlDialogMatch = codeGs.match(/function openUrlDialog_\([\s\S]*?function doGet\(/);
assert(urlDialogMatch, 'openUrlDialog_ must exist in Code.gs');
assert(!urlDialogMatch[0].includes('window.open('), 'openUrlDialog_ must NOT call blocked window.open()');
assert(!urlDialogMatch[0].includes(',800)'), 'openUrlDialog_ must NOT auto-close after 800ms before user clicks');
console.log('✓ openUrlDialog_ uses direct user-click anchor without popup-blocker window.open()');

const importDialogMatch = codeGs.match(/function buildPlantingSurveyImportHtml_\([\s\S]*?function getOrCreatePlantingSurveySheet_/);
assert(importDialogMatch, 'openPlantingSurveyImportDialog must exist in Code.gs');
const importDialogCode = importDialogMatch[0];
assert(importDialogCode.includes('background:#ffffff') || importDialogCode.includes('background:#fff'), 'Import dialog must have pure white background');
assert(!importDialogCode.includes('ปิดหน้าต่าง'), 'Import dialog must NOT include redundant ปิดหน้าต่าง button');
assert(importDialogCode.includes('justify-content:center'), 'Import dialog save button must be centered');
assert(!importDialogCode.includes('<select'), 'Import dialog must NOT use native <select> dropdown');
assert(importDialogCode.includes('ทุกอำเภอ'), 'Import dialog must read from worksheet ทุกอำเภอ');
assert(importDialogCode.includes('จะเขียนทับข้อมูลเดิม'), 'Import dialog must show overwrite badge for existing (month, crop)');
console.log('✓ openPlantingSurveyImportDialog matches all visual & UX requirements (white bg, centered save, locked crop, custom month dropdown, ทุกอำเภอ)');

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
      if (fmt === 'd') return '2';
      if (fmt === 'M') return '12';
      if (fmt === 'HH:mm') return '22:00';
      if (fmt === 'yyyy') return '2026';
      return '2026-12-02';
    }
  }
};
vm.runInNewContext(codeGs, gasCtx);

const firstRes = gasCtx.savePlantingSurveyImport([
  {
    month: 'ธันวาคม 2569',
    crop: 'หอมแดง',
    cropYear: '2569',
    asOfDate: '01/12/2569 09:00 น.',
    districts: [{ name: 'ยางชุมน้อย', area: 18000, farmers: 4800 }]
  }
]);
assert.strictEqual(firstRes.insertedCount, 1);
assert.strictEqual(firstRes.overwrittenCount, 0);

const existingKeys = gasCtx.getExistingPlantingSurveyKeys_();
assert(existingKeys.includes('ธันวาคม 2569||หอมแดง'), 'getExistingPlantingSurveyKeys_ must report existing month||crop keys');

const overwriteRes = gasCtx.savePlantingSurveyImport([
  {
    month: 'ธันวาคม 2569',
    crop: 'หอมแดง',
    cropYear: '2569',
    asOfDate: '02/12/2569 15:15 น.',
    districts: [
      { name: 'ยางชุมน้อย', area: 19957, farmers: 5073 },
      { name: 'ราษีไศล', area: 3785, farmers: 838 }
    ]
  }
]);
assert.strictEqual(overwriteRes.overwrittenCount, 1, 'Re-importing same (month, crop) must count as overwrite');
assert.strictEqual(overwriteRes.insertedCount, 0);
const surveySheet = mockSS.getSheetByName('ข้อมูลสำรวจการเพาะปลูก');
assert.strictEqual(surveySheet.getLastRow(), 3, 'Must overwrite in-place with zero duplicate rows (1 header + 2 district rows)');

assert.strictEqual(gasCtx.normalizeThaiMonthCell_(new Date(2569, 10, 1, 7, 0, 0)), 'พฤศจิกายน 2569', 'Must normalize BE Date object from Google Sheets back to พฤศจิกายน 2569');
assert.strictEqual(gasCtx.normalizeThaiMonthCell_(new Date(2026, 10, 1, 7, 0, 0)), 'พฤศจิกายน 2569', 'Must normalize CE Date object back to พฤศจิกายน 2569');
assert.strictEqual(gasCtx.normalizeThaiMonthCell_('ธันวาคม 2569'), 'ธันวาคม 2569', 'Must preserve plain Thai month string');

const strictDec = gasCtx.getPlantingSurveyForMonth_(mockSS, 'ธันวาคม 2569');
assert(strictDec['หอมแดง'], 'Strict Month Match must return หอมแดง for ธันวาคม 2569');
assert.strictEqual(strictDec['หอมแดง'].isFallback, false);
const strictNov = gasCtx.getPlantingSurveyForMonth_(mockSS, 'พฤศจิกายน 2569');
assert.strictEqual(Object.keys(strictNov).length, 0, 'Strict Month Match must NOT pull Dec data when viewing พฤศจิกายน 2569');
console.log('✓ Code.gs savePlantingSurveyImport, normalizeThaiMonthCell_, and Strict Month Match verified');

const chartsSrc = fs.readFileSync(path.join(ROOT, 'src', 'ChartsSection.jsx'), 'utf-8');
assert(chartsSrc.includes('id="sec-comparison"'), 'ChartsSection must render dedicated #sec-comparison card');
assert(chartsSrc.includes('ภาพรวมทุกพืช'), '#sec-comparison must use unified ภาพรวมทุกพืช scope dropdown');
assert(chartsSrc.includes('ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ครัวเรือน)') && chartsSrc.includes('ข้อมูลสำรวจการเพาะปลูก (ครัวเรือน)'), '#sec-comparison must standardize farmer unit to ครัวเรือน across both datasets');
assert(!chartsSrc.includes('ข้อมูลสำรวจการเพาะปลูก (ราย)'), '#sec-comparison must not mix ราย when standardized to ครัวเรือน');
assert(!chartsSrc.includes('>พื้นที่ (ไร่)<') && !chartsSrc.includes('>เกษตรกร (ราย)<'), '#sec-comparison unit switch must use concise ไร่ / ครัวเรือน matching Donut & Trend');
assert(chartsSrc.includes('ประจำเดือน') && chartsSrc.includes('ข้อมูล ณ'), '#sec-comparison must show both selected month and asOfDate verification timestamp');
assert(!chartsSrc.includes('คลิกที่แท่งพืชเพื่อเจาะลึกรายอำเภอ'), 'Must remove strikethrough subtitle click hint');
assert(!chartsSrc.includes('คลิกที่แท่งเพื่อดูรายละเอียดรายอำเภอ'), 'Must remove strikethrough tooltip click hint');
assert(!/<EChartBox[^>]*onClick=/.test(chartsSrc), 'All EChartBox charts must have onClick removed so navigation is strictly dropdown-driven');
const deepDiveJsxMatch = chartsSrc.match(/id="sec-deepdive"[\s\S]*?(?:id="sec-comparison"|<\/div>\s*\);\s*}\);)/);
assert(deepDiveJsxMatch && !deepDiveJsxMatch[0].includes('เทียบพื้นที่ (ไร่)'), '#sec-deepdive must stay clean registration-only without crammed comparison toggle');
console.log('✓ ChartsSection enforces Strict Month Match labels, unified ไร่/ครัวเรือน units, and zero chart clicks');

const filesToCheckZeroComments = [
  path.join(ROOT, 'Code.gs'),
  path.join(ROOT, 'src', 'utils', 'plantingSurvey.js'),
  path.join(ROOT, 'src', 'ChartsSection.jsx'),
  path.join(ROOT, 'src', 'App.jsx')
];
for (const fp of filesToCheckZeroComments) {
  const txt = fs.readFileSync(fp, 'utf-8');
  assert(!/^\s*\/\/|^\s*\/\*|\*\//m.test(txt), `Zero comments rule violated in ${path.basename(fp)}`);
}
console.log('✓ Zero comments rule verified across all modified source files');

console.log('\n--- ALL v2.19.0 PLANTING SURVEY & COMPARISON TESTS PASSED ---');
