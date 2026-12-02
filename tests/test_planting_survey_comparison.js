import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { parsePlantingSurveyRows, buildDistrictComparison } from '../src/utils/plantingSurvey.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing Planting Survey Excel Import & Comparison (TDD v2.18.0) ---');

const sampleXlsxPath = 'C:/Users/prapr/.gemini/antigravity/brain/085fd01f-bcd2-4fbd-afad-fdcdf6dedab3/.user_uploaded/media_1796199389647_d83b5970.xlsx';
let sampleRows = [
  ['ข้อมูลการผลิต หอมแดง ปีการผลิต 2569 จังหวัดศรีสะเกษ'],
  ['จัดทำโดย สำนักงานเกษตรจังหวัดศรีสะเกษ · ข้อมูล ณ 02/12/2569 15:15 น.'],
  [],
  ['อำเภอ', 'ประเภทพื้นที่', 'เกษตรกร (ราย)', 'พื้นที่ปลูก (ไร่)', 'พื้นที่เก็บเกี่ยว (ไร่)'],
  ['กันทรารมย์', 'GI', 981, 2814, 700],
  ['ขุขันธ์', 'ทั่วไป', 14, 20, 0],
  ['พยุห์', 'GI', 68, 90, 0],
  ['เมืองศรีสะเกษ', 'GI', 10, 10, 0],
  ['ยางชุมน้อย', 'GI', 5073, 19957, 2163],
  ['ราษีไศล', 'GI', 838, 3785, 0],
  ['วังหิน', 'GI', 42, 31, 0],
  ['รวมปี 2569', 0, 7026, 26707, 2863]
];

if (fs.existsSync(sampleXlsxPath)) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(sampleXlsxPath);
  const ws = wb.getWorksheet('รายอำเภอ') || wb.worksheets[0];
  assert(ws, 'Attached Excel must contain worksheet รายอำเภอ');
  sampleRows = [];
  for (let r = 1; r <= ws.rowCount; r++) {
    const rowVals = ws.getRow(r).values.slice(1).map(v => {
      if (v && typeof v === 'object') {
        if (v.richText) return v.richText.map(t => t.text).join('');
        if ('result' in v) return v.result;
        return '';
      }
      return v ?? '';
    });
    sampleRows.push(rowVals);
  }
  console.log('✓ Loaded real attached Excel file (รายงานการผลิต_หอมแดง_ปี2569_02122569-1515.xlsx)');
}

const parsedShallot = parsePlantingSurveyRows(sampleRows, { fileName: 'รายงานการผลิต_หอมแดง_ปี2569_02122569-1515.xlsx' });
assert.strictEqual(parsedShallot.crop, 'หอมแดง', 'Must detect crop หอมแดง');
assert.strictEqual(parsedShallot.cropYear, '2569', 'Must detect cropYear 2569');
assert.strictEqual(parsedShallot.asOfDate, '02/12/2569 15:15 น.', 'Must detect asOfDate 02/12/2569 15:15 น.');
assert.strictEqual(parsedShallot.month, 'ธันวาคม 2569', 'Must derive month ธันวาคม 2569 from dd/mm/yyyy');
assert.strictEqual(parsedShallot.districts.length, 7, 'Must parse exactly 7 active districts and exclude รวม row');
assert.strictEqual(parsedShallot.totalArea, 26707, 'Total planting area must equal 26,707 rai');
assert.strictEqual(parsedShallot.totalFarmers, 7026, 'Total farmers must equal 7,026');
const yangChumNoi = parsedShallot.districts.find(d => d.name === 'ยางชุมน้อย');
assert.deepStrictEqual(yangChumNoi, { name: 'ยางชุมน้อย', area: 19957, farmers: 5073 });
console.log('✓ parsePlantingSurveyRows parses real Shallot workbook with 100% accuracy');

const aliasRows = [
  ['ข้อมูลการผลิต ข้าวหอมมะลิ ปีการผลิต 2569 จังหวัดศรีสะเกษ'],
  ['ข้อมูล ณ 15/11/2569 10:00 น.'],
  ['อำเภอ', 'เกษตรกร (ราย)', 'พื้นที่ปลูก (ไร่)'],
  ['อำเภอขุขันธ์', '1,250', '15,432.50'],
  ['อ.กันทรลักษ์', 800, 9100],
  ['รวมทั้งสิ้น', 2050, 24532.5]
];
const parsedRice = parsePlantingSurveyRows(aliasRows, { fileName: 'rice.xlsx' });
assert.strictEqual(parsedRice.crop, 'ข้าวขาวดอกมะลิ 105', 'Must map ข้าวหอมมะลิ alias to ข้าวขาวดอกมะลิ 105');
assert.strictEqual(parsedRice.month, 'พฤศจิกายน 2569', 'Must derive พฤศจิกายน 2569');
assert.strictEqual(parsedRice.districts[0].name, 'ขุขันธ์', 'Must strip อำเภอ prefix');
assert.strictEqual(parsedRice.districts[1].name, 'กันทรลักษ์', 'Must strip อ. prefix');
assert.strictEqual(parsedRice.totalArea, 24532.5, 'Must parse formatted numbers cleanly');
console.log('✓ parsePlantingSurveyRows handles crop aliases, district prefixes, and formatted numbers');

const regDistricts = [
  { name: 'ราษีไศล', crops: { 'หอมแดง': { area: 900, hh: 210 } } },
  { name: 'ขุขันธ์', crops: { 'หอมแดง': { area: 22, hh: 15 } } },
  { name: 'เมืองจันทร์', crops: { 'หอมแดง': { area: 50, hh: 12 } } },
  { name: 'ยางชุมน้อย', crops: { 'หอมแดง': { area: 0, hh: 0 } } }
];
const surveyForShallot = {
  month: 'ธันวาคม 2569',
  cropYear: '2569',
  asOfDate: '02/12/2569 15:15 น.',
  isFallback: false,
  districts: {
    'ยางชุมน้อย': { area: 19957, farmers: 5073 },
    'ราษีไศล': { area: 3785, farmers: 838 },
    'ขุขันธ์': { area: 20, farmers: 14 }
  }
};
const cmpArea = buildDistrictComparison(regDistricts, 'หอมแดง', surveyForShallot, 'cmp_area');
assert.strictEqual(cmpArea.items.length, 4, 'Union must include districts with data in EITHER dataset (including เมืองจันทร์ and ยางชุมน้อย)');
assert.strictEqual(cmpArea.items[0].name, 'ยางชุมน้อย', 'Must sort descending by max(surveyArea, regArea)');
assert.strictEqual(cmpArea.items[0].regArea, 0);
assert.strictEqual(cmpArea.items[0].surveyArea, 19957);
assert.strictEqual(cmpArea.items[0].diffArea, -19957);
assert.strictEqual(cmpArea.totalRegArea, 972);
assert.strictEqual(cmpArea.totalSurveyArea, 23762);
assert(cmpArea.overallAreaPct > 4 && cmpArea.overallAreaPct < 4.2, 'Overall coverage % must compute accurately');
console.log('✓ buildDistrictComparison unions both datasets, computes gaps & coverage %, and sorts cleanly');

const codeGs = fs.readFileSync(path.join(ROOT, 'Code.gs'), 'utf-8');
assert(codeGs.includes('ข้อมูลสำรวจการเพาะปลูก'), 'Code.gs must define ข้อมูลสำรวจการเพาะปลูก sheet name');
assert(codeGs.includes('openPlantingSurveyImportDialog'), 'Code.gs must expose openPlantingSurveyImportDialog in menu');
assert(codeGs.includes('function savePlantingSurveyImport'), 'Code.gs must define savePlantingSurveyImport');
assert(codeGs.includes('function getPlantingSurveyForMonth_'), 'Code.gs must define getPlantingSurveyForMonth_');

function createMockSpreadsheet() {
  const sheets = new Map();
  function makeSheet(name) {
    let grid = [];
    const sheetObj = {
      _name: name,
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
      autoResizeColumns: () => {},
      hideSheet: () => {}
    };
    return sheetObj;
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
      if (fmt === 'HH:mm') return '15:30';
      if (fmt === 'yyyy') return '2026';
      return '2026-12-02';
    }
  }
};
vm.runInNewContext(codeGs, gasCtx);

assert.strictEqual(gasCtx.isMonthlySheetName_('ข้อมูลสำรวจการเพาะปลูก'), false, 'Planting survey sheet must NOT be treated as a monthly sheet');

gasCtx.savePlantingSurveyImport([
  {
    month: 'พฤศจิกายน 2569',
    crop: 'หอมแดง',
    cropYear: '2569',
    asOfDate: '25/11/2569 16:00 น.',
    districts: [{ name: 'ยางชุมน้อย', area: 15000, farmers: 4200 }]
  },
  {
    month: 'ธันวาคม 2569',
    crop: 'หอมแดง',
    cropYear: '2569',
    asOfDate: '01/12/2569 09:00 น.',
    districts: [{ name: 'ยางชุมน้อย', area: 18000, farmers: 4800 }]
  },
  {
    month: 'ธันวาคม 2569',
    crop: 'กระเทียม',
    cropYear: '2569',
    asOfDate: '02/12/2569 14:00 น.',
    districts: [{ name: 'ราษีไศล', area: 4500, farmers: 1100 }]
  }
]);

const upsertRes = gasCtx.savePlantingSurveyImport([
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
assert.strictEqual(upsertRes.status, 'success', 'Upsert must succeed');

const decSurvey = gasCtx.getPlantingSurveyForMonth_(mockSS, 'ธันวาคม 2569');
assert.strictEqual(decSurvey['หอมแดง'].isFallback, false, 'Dec shallot must be exact match');
assert.strictEqual(decSurvey['หอมแดง'].totalArea, 23742, 'Dec shallot must reflect updated upsert values');
assert.strictEqual(decSurvey['หอมแดง'].asOfDate, '02/12/2569 15:15 น.');
assert.strictEqual(decSurvey['กระเทียม'].isFallback, false, 'Dec garlic must remain intact after shallot upsert');
assert.strictEqual(decSurvey['กระเทียม'].totalArea, 4500);

const novSurvey = gasCtx.getPlantingSurveyForMonth_(mockSS, 'พฤศจิกายน 2569');
assert.strictEqual(novSurvey['หอมแดง'].isFallback, false, 'Nov shallot must preserve historical Nov snapshot');
assert.strictEqual(novSurvey['หอมแดง'].totalArea, 15000);
assert.strictEqual(novSurvey['กระเทียม'].isFallback, true, 'Nov garlic must smart-fallback to latest Dec snapshot');
assert.strictEqual(novSurvey['กระเทียม'].month, 'ธันวาคม 2569');
assert.strictEqual(novSurvey['กระเทียม'].totalArea, 4500);
console.log('✓ Code.gs savePlantingSurveyImport & getPlantingSurveyForMonth_ pass Upsert, History, and Smart Fallback');

const chartsSrc = fs.readFileSync(path.join(ROOT, 'src', 'ChartsSection.jsx'), 'utf-8');
assert(chartsSrc.includes('ข้อมูลสำรวจการขึ้นทะเบียนเกษตร'), 'ChartsSection must display official label ข้อมูลสำรวจการขึ้นทะเบียนเกษตร');
assert(chartsSrc.includes('ข้อมูลสำรวจการเพาะปลูก'), 'ChartsSection must display official label ข้อมูลสำรวจการเพาะปลูก');
assert(chartsSrc.includes('เทียบพื้นที่ (ไร่)') && chartsSrc.includes('เทียบเกษตรกร (ราย)'), 'ChartsSection must include comparison toggle labels');
console.log('✓ ChartsSection exposes comparison controls and official terminology');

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

console.log('\n--- ALL PLANTING SURVEY COMPARISON TESTS PASSED ---');
