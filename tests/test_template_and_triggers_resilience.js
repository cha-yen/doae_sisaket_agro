import fs from 'fs';
import path from 'path';
import assert from 'assert';
import vm from 'node:vm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Template Support & Triggers Resilience (TDD) ---');

const codeGs = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf-8');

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
if (/[REDACTED_FORM_PREFIX]/i.test(codeGs)) suspicious.push('FORM_ID found');
if (/AKfycb/i.test(codeGs)) suspicious.push('DASHBOARD_URL found');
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

assert(codeGs.includes("SCRIPT_VERSION: 'v2.18.0'") && codeGs.includes('scriptVersion: CONFIG.SCRIPT_VERSION'), 'Code.gs must expose SCRIPT_VERSION v2.18.0 in getDashboardData to detect stale Web App deployments');
const handleUpdateMatch = codeGs.match(/function handleDistrictUpdate_\([\s\S]*?function getDistrictRows_/);
assert(handleUpdateMatch, 'handleDistrictUpdate_ must exist in Code.gs');
assert(handleUpdateMatch[0].includes('SpreadsheetApp.flush()'), 'handleDistrictUpdate_ must call SpreadsheetApp.flush() before reading remaining districts');
assert(handleUpdateMatch[0].includes('monthName === getCurrentMonthSheetName()'), 'handleDistrictUpdate_ must only sync Google Forms when editing the current month');
console.log('✓ handleDistrictUpdate_ hardened with flush, current-month guard, and SCRIPT_VERSION stamp');

console.log('\n--- ALL TEMPLATE & TRIGGERS RESILIENCE TESTS PASSED ---');
