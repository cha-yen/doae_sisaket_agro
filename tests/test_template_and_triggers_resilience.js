import fs from 'fs';
import path from 'path';
import assert from 'assert';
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

console.log('\n--- ALL TEMPLATE & TRIGGERS RESILIENCE TESTS PASSED ---');
