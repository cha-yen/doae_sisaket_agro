import fs from 'fs';
import path from 'path';
import assert from 'assert';
import vm from 'node:vm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Template Support & Triggers Resilience (TDD) ---');

const { readGasBundle } = await import('./_sourceLoader.js');
const codeGs = readGasBundle();

assert(codeGs.includes('function getTemplateSheet_'), 'Code.gs must define getTemplateSheet_');
assert(codeGs.includes("'Template'") && codeGs.includes("'Templates'"),
  'getTemplateSheet_ must support both Template and Templates tab names');
console.log('✓ getTemplateSheet_ flexibly handles Template and Templates sheets');

assert(codeGs.includes('function onFormSubmit(e)'), 'Code.gs must define onFormSubmit trigger function');
assert(codeGs.includes('syncForm_'), 'onFormSubmit must call syncForm_ to remove reported district');
console.log('✓ onFormSubmit trigger is robustly implemented with real-time syncForm_');

assert(codeGs.includes('function createNewMonthCycle()'), 'Code.gs must define createNewMonthCycle');
assert(codeGs.includes('function ensureMonthReady()'), 'Code.gs must define ensureMonthReady');
console.log('✓ Time-driven trigger functions createNewMonthCycle and ensureMonthReady exist');

assert(codeGs.includes('if (ss && !ss.getSheetByName(currentMonth))'),
  'getDashboardData must check if current month sheet exists');
assert(codeGs.includes('createMonthlySheet(currentMonth, customSpreadsheetId)'),
  'getDashboardData must self-heal on-demand by creating current month sheet from Template');
console.log('✓ Dual-Protection on-demand self-healing is active in getDashboardData');

const suspicious = [];
if (/forms\/d\/(?!your-form-id)[A-Za-z0-9_-]{25,}/.test(codeGs)) suspicious.push('FORM_ID found');
if (/AKfycb[A-Za-z0-9_-]{25,}/.test(codeGs)) suspicious.push('DASHBOARD_URL found');
const commentMatch = codeGs.match(/^\s*\/\/|^\s*\/\*|\*\//m);
if (commentMatch) suspicious.push('Comments found');
assert.strictEqual(suspicious.length, 0, 'Code.gs must be 100% clean of comments and hardcoded IDs');
console.log('✓ Code.gs is 100% free of comments and hardcoded IDs');

const gasCtx = {};
vm.runInNewContext(codeGs, gasCtx);
assert.strictEqual(gasCtx.isRowReported_(['', '   ', null, '']), false, 'isRowReported_ must treat blank cells and stray whitespace as NOT reported');
assert.strictEqual(gasCtx.isRowReported_([0, '', null]), true, 'isRowReported_ must treat numeric 0 as reported');
assert.strictEqual(gasCtx.isRowReported_(['1,250.50', '']), true, 'isRowReported_ must treat formatted numeric strings as reported');
console.log('✓ isRowReported_ handles whitespace, blank cells, 0, and formatted numbers accurately');

const onSheetEditMatch = codeGs.match(/function onSheetEdit\(e\)[\s\S]*?function ensureMonthReady/);
assert(onSheetEditMatch, 'onSheetEdit must exist in Code.gs');
const onSheetEditBody = onSheetEditMatch[0];
assert(onSheetEditBody.includes('sheet.getName().trim()'), 'onSheetEdit must trim sheet name before comparing with current month');
assert(onSheetEditBody.includes('LockService.getScriptLock()'), 'onSheetEdit must use LockService to prevent overlapping rapid edits');
assert(onSheetEditBody.includes('SpreadsheetApp.flush()'), 'onSheetEdit must call SpreadsheetApp.flush() before reading remaining districts and syncing Form');
assert(onSheetEditBody.includes("logEvent_('ERROR', 'onSheetEdit'"), 'onSheetEdit must log errors to Log sheet instead of failing silently');
console.log('✓ onSheetEdit hardened with trim, LockService, SpreadsheetApp.flush(), and error logging');

const syncFormMatch = codeGs.match(/function syncForm_\([\s\S]*?function updateFormDistrictChoices/);
assert(syncFormMatch, 'syncForm_ must exist in Code.gs');
assert(syncFormMatch[0].includes("logEvent_('WARN', 'syncForm_'"), 'syncForm_ must log errors instead of swallowing FormApp failures silently');
console.log('✓ syncForm_ logs FormApp warnings instead of silent catch blocks');

const ensureMatch = codeGs.match(/function ensureMonthReady\(\)[\s\S]*?function createNewMonthCycle/);
assert(ensureMatch, 'ensureMonthReady must exist in Code.gs');
assert(ensureMatch[0].includes('clearOrphanMetadata_') || ensureMatch[0].includes('clearContent()'), 'ensureMonthReady must clear orphan AC-AF metadata on unreported rows');
console.log('✓ ensureMonthReady cleans orphan AC-AF metadata on unreported rows');

assert(/SCRIPT_VERSION:\s*'v\d+\.\d+\.\d+'/.test(codeGs) && codeGs.includes('scriptVersion: CONFIG.SCRIPT_VERSION'), 'Code.gs must expose a valid SemVer SCRIPT_VERSION in getDashboardData');
const handleUpdateMatch = codeGs.match(/function handleDistrictUpdate_\([\s\S]*?function getDistrictRows_/);
assert(handleUpdateMatch, 'handleDistrictUpdate_ must exist in Code.gs');
assert(handleUpdateMatch[0].includes('SpreadsheetApp.flush()'), 'handleDistrictUpdate_ must call SpreadsheetApp.flush() before reading remaining districts');
assert(handleUpdateMatch[0].includes('monthName === getCurrentMonthSheetName()'), 'handleDistrictUpdate_ must only sync Google Forms when editing the current month');
console.log('✓ handleDistrictUpdate_ hardened with flush, current-month guard, and SCRIPT_VERSION stamp');

const mockCells = {};
let mergedTotalRange = false;
let totalAlign = '';
let totalVAlign = '';
let totalWeight = '';
const mockTotalSheet = {
  getLastRow: () => 28,
  getMaxRows: () => 35,
  getMaxColumns: () => 32,
  getRange: (r, c, numRows = 1, numCols = 1) => ({
    getValues: () => {
      if (r === 6 && c === 1 && numCols === 2) {
        const rows = [];
        for (let i = 1; i <= 22; i++) rows.push([i, 'เขต' + i]);
        rows.push(['รวม', '']);
        return rows;
      }
      return [];
    },
    setFormulas: () => ({ setFontWeight: () => {} }),
    isPartOfMerge: () => (r === 28 && c === 1 && numCols === 2) ? mergedTotalRange : false,
    merge: function() {
      if (r === 28 && c === 1 && numCols === 2) mergedTotalRange = true;
      return this;
    },
    setValue: function(val) {
      mockCells[`${r},${c}`] = val;
      return this;
    },
    setValues: function(vals) {
      for (let i = 0; i < vals.length; i++) {
        for (let j = 0; j < vals[i].length; j++) {
          mockCells[`${r + i},${c + j}`] = vals[i][j];
        }
      }
      return this;
    },
    setHorizontalAlignment: function(v) {
      if (r === 28 && c === 1) totalAlign = v;
      return this;
    },
    setVerticalAlignment: function(v) {
      if (r === 28 && c === 1) totalVAlign = v;
      return this;
    },
    setFontWeight: function(v) {
      if (r === 28 && c === 1) totalWeight = v;
      return this;
    }
  })
};

const parsedDistRows = gasCtx.getDistrictRows_(mockTotalSheet);
assert.strictEqual(parsedDistRows.length, 22, 'getDistrictRows_ must exclude row 28 even when col A contains รวม');
gasCtx.enforceStandardFormulas_(mockTotalSheet);
assert.strictEqual(mergedTotalRange, true, 'enforceStandardFormulas_ must ensure A28:B28 is merged');
assert.strictEqual(mockCells['28,1'], 'รวม', 'enforceStandardFormulas_ must write รวม into anchor cell A28 instead of blank string');
assert.strictEqual(totalAlign, 'center', 'A28:B28 must be centered horizontally');
assert.strictEqual(totalVAlign, 'middle', 'A28:B28 must be centered vertically');
assert.strictEqual(totalWeight, 'bold', 'A28:B28 must be bold');
console.log('✓ enforceStandardFormulas_ preserves merged A28:B28 with visible centered bold รวม label and getDistrictRows_ skips total row');

console.log('\n--- ALL TEMPLATE & TRIGGERS RESILIENCE TESTS PASSED ---');
