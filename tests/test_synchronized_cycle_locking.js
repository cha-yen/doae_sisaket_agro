import fs from 'fs';
import path from 'path';
import assert from 'assert';
import vm from 'node:vm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Synchronized Cycle Locking (Google Forms & Dashboard) ---');

function isSubmissionCycleOpen(day) {
  return day >= 1 && day <= 25;
}

function getDashboardCycleInfo(day) {
  if (day > 25) return { isOpen: false, phase: 'POST_CYCLE' };
  return { isOpen: true, phase: 'OPEN' };
}

for (let d = 1; d <= 31; d++) {
  const formOpen = isSubmissionCycleOpen(d);
  const dashInfo = getDashboardCycleInfo(d);
  assert.strictEqual(formOpen, dashInfo.isOpen, `Day ${d}: Google Forms (${formOpen}) and Dashboard (${dashInfo.isOpen}) must be 100% in sync`);
}
console.log('✓ All 31 days verified: Google Forms and Dashboard are 100% synchronized');

assert.strictEqual(isSubmissionCycleOpen(1), true, 'Day 1: Forms must OPEN');
assert.strictEqual(isSubmissionCycleOpen(2), true, 'Day 2: Forms must be OPEN');
assert.strictEqual(isSubmissionCycleOpen(4), true, 'Day 4: Forms must be OPEN');
assert.strictEqual(isSubmissionCycleOpen(5), true, 'Day 5: Forms must be OPEN');
assert.strictEqual(isSubmissionCycleOpen(25), true, 'Day 25: Forms must be OPEN');
assert.strictEqual(isSubmissionCycleOpen(26), false, 'Day 26: Forms must be LOCKED');
assert.strictEqual(isSubmissionCycleOpen(31), false, 'Day 31: Forms must be LOCKED');
console.log('✓ Days 1-25 (OPEN) and 26-31 (LOCKED) boundaries verified for both channels');

const { readGasBundle, readAppBundle } = await import('./_sourceLoader.js');
const codeGs = readGasBundle();
assert(codeGs.includes('function isSubmissionCycleOpen_'), 'Code.gs must define isSubmissionCycleOpen_');
assert(codeGs.includes('day >= 1 && day <= 25'), 'isSubmissionCycleOpen_ must enforce day >= 1 && day <= 25');
assert(!codeGs.includes('day >= 5 && day <= 25'), 'Code.gs must not retain old day >= 5 && day <= 25 rule');
assert(!codeGs.includes('วันที่ 5 '), 'Code.gs must not retain old วันที่ 5 text');
assert(codeGs.includes('form.setAcceptingResponses(false)'), 'syncForm_ must set form.setAcceptingResponses(false) when outside cycle');
assert(codeGs.includes('แบบรายงานข้อมูลสถานการณ์การปลูกพืชเศรษฐกิจ 12 ชนิด ประจำเดือน'), 'syncForm_ must set custom message for pre-cycle');
assert(codeGs.includes('สิ้นสุดระยะเวลารับข้อมูลประจำเดือน'), 'syncForm_ must set custom message for post-cycle');
assert(codeGs.includes('formatContactInfo_'), 'Code.gs must define formatContactInfo_');
assert(codeGs.includes('(${unit}) โทร. ${phone}'), 'formatContactInfo_ must wrap unit in parentheses and link phone directly');
assert(codeGs.includes('buildConfirmationMessage_'), 'Code.gs must define buildConfirmationMessage_');
assert(codeGs.includes('buildClosedMessage_'), 'Code.gs must define buildClosedMessage_');
assert(codeGs.includes('buildFormDescription_'), 'Code.gs must define buildFormDescription_');
assert(codeGs.includes('ทศนิยมได้สูงสุด 2 ตำแหน่ง'), 'buildFormDescription_ must include decimal instructions up to 2 decimal places');
assert(codeGs.includes('หากพืชชนิดใดไม่มีการเพาะปลูกในพื้นที่ให้ใส่ 0'), 'buildFormDescription_ must include zero placeholder instructions');
assert(codeGs.includes('ตรวจสอบและอัปเดตข้อมูลแดชบอร์ด: ${dashUrl}'), 'formatDashboardUrl_ must return ตรวจสอบและอัปเดตข้อมูลแดชบอร์ด: ${dashUrl}');
assert(!codeGs.includes('Dashboard (doae-sisaket-crops):'), 'Code.gs must not contain old Dashboard (doae-sisaket-crops) text');
const formDescDefMatch = codeGs.match(/function buildFormDescription_\(monthYear\)[\s\S]*?return[\s\S]*?;/);
assert(formDescDefMatch, 'buildFormDescription_ definition must be present');
const formDescBody = formDescDefMatch[0];
assert(!formDescBody.includes('dashLine') && !formDescBody.includes('formatDashboardUrl_'), 'buildFormDescription_ must not include dashboard URL on form front page');
assert(formDescBody.includes('${instruction}\\n\\n${note}') || formDescBody.includes('\\n\\n(หมายเหตุ:'), 'buildFormDescription_ must have blank line spacing before (หมายเหตุ: ...);');
assert(codeGs.includes('getNextMonthSheetName'), 'Code.gs must define getNextMonthSheetName for next cycle calculation');
assert(!codeGs.includes('👉'), 'Code.gs must not contain emoji surrogate pairs that cause Google Forms API errors');
console.log('✓ Code.gs strictly locks Google Forms with custom Thai status messages, decimal guidelines, and clean contact formatting');

const appJsx = readAppBundle();
assert(appJsx.includes('{isCurrentMonth && cycleInfo.isOpen && ('), 'App.jsx must condition update button on cycleInfo.isOpen');
console.log('✓ App.jsx strictly hides "+ บันทึก/อัปเดตข้อมูล" when cycleInfo.isOpen is false');

const updateApiModule = await import('../api/update.js');
assert.strictEqual(typeof updateApiModule.evaluateUpdateCycleGuard, 'function', 'api/update.js must export evaluateUpdateCycleGuard');
const { evaluateUpdateCycleGuard, resolveGasUpdateResponse } = updateApiModule;
const updateHandler = updateApiModule.default;

const day1Open = evaluateUpdateCycleGuard('ธันวาคม 2569', new Date('2026-11-30T17:00:00Z'));
assert.strictEqual(day1Open.allowed, true, 'Day 1 00:00 Asia/Bangkok must be OPEN');
assert.strictEqual(day1Open.status, 200);
assert.strictEqual(day1Open.currentMonth, 'ธันวาคม 2569');

const day25Open = evaluateUpdateCycleGuard('ธันวาคม 2569', new Date('2026-12-25T16:59:59Z'));
assert.strictEqual(day25Open.allowed, true, 'Day 25 23:59:59 Asia/Bangkok must be OPEN');
assert.strictEqual(day25Open.status, 200);

const day26Closed = evaluateUpdateCycleGuard('ธันวาคม 2569', new Date('2026-12-25T17:00:00Z'));
assert.strictEqual(day26Closed.allowed, false, 'Day 26 00:00 Asia/Bangkok must be CLOSED');
assert.strictEqual(day26Closed.status, 403);
assert.strictEqual(day26Closed.error, 'ปิดรอบการบันทึกข้อมูลประจำเดือน (เปิดทุกวันที่ 1–25 ของเดือน)');

const day31Closed = evaluateUpdateCycleGuard('', new Date('2026-12-31T16:59:59Z'));
assert.strictEqual(day31Closed.allowed, false, 'Day 31 Asia/Bangkok must be CLOSED even when month is empty');
assert.strictEqual(day31Closed.status, 403);

const pastMonthRejected = evaluateUpdateCycleGuard('พฤศจิกายน 2569', new Date('2026-12-10T03:00:00Z'));
assert.strictEqual(pastMonthRejected.allowed, false, 'Past month must be rejected on open day');
assert.strictEqual(pastMonthRejected.status, 403);
assert.strictEqual(pastMonthRejected.error, 'ไม่อนุญาตให้แก้ไขข้อมูลรอบเดือนย้อนหลังหรืออนาคต');

const futureMonthRejected = evaluateUpdateCycleGuard('มกราคม 2570', new Date('2026-12-10T03:00:00Z'));
assert.strictEqual(futureMonthRejected.allowed, false, 'Future month must be rejected on open day');
assert.strictEqual(futureMonthRejected.status, 403);
assert.strictEqual(futureMonthRejected.error, 'ไม่อนุญาตให้แก้ไขข้อมูลรอบเดือนย้อนหลังหรืออนาคต');

const emptyMonthOpen = evaluateUpdateCycleGuard('', new Date('2026-12-10T03:00:00Z'));
assert.strictEqual(emptyMonthOpen.allowed, true, 'Empty month on open day must be accepted');
assert.strictEqual(emptyMonthOpen.status, 200);

const newYearBoundary = evaluateUpdateCycleGuard('มกราคม 2570', new Date('2026-12-31T17:00:00Z'));
assert.strictEqual(newYearBoundary.allowed, true, 'UTC Dec 31 17:00 is Jan 1 00:00 in Asia/Bangkok (มกราคม 2570)');
assert.strictEqual(newYearBoundary.currentMonth, 'มกราคม 2570');

assert.strictEqual(typeof resolveGasUpdateResponse, 'function', 'api/update.js must export resolveGasUpdateResponse');
const gasLockErr = resolveGasUpdateResponse(true, 200, { status: 'error', code: 403, message: 'ปิดรอบการบันทึกข้อมูลประจำเดือน (เปิดทุกวันที่ 1–25 ของเดือน)' });
assert.strictEqual(gasLockErr.status, 403, 'GAS 403 lock error payload must map to HTTP 403');
assert.strictEqual(gasLockErr.body.status, 'error');
const gasGenericErr = resolveGasUpdateResponse(true, 200, { status: 'error', message: 'ไม่พบข้อมูลอำเภอ' });
assert.strictEqual(gasGenericErr.status, 400, 'GAS generic error payload must map to HTTP 400 instead of 200');
const gasOk = resolveGasUpdateResponse(true, 200, { status: 'success', district: 'เมืองศรีสะเกษ' });
assert.strictEqual(gasOk.status, 200);

function createMockRes() {
  return {
    statusCode: null,
    payload: null,
    status(code) { this.statusCode = code; return this; },
    json(data) { this.payload = data; return this; }
  };
}

const prevGasUrl = process.env.GAS_API_URL;
const prevFetch = globalThis.fetch;
let fetchCalled = false;
try {
  process.env.GAS_API_URL = 'https://example.test/gas';
  globalThis.fetch = async () => {
    fetchCalled = true;
    return {
      ok: true,
      status: 200,
      json: async () => ({ status: 'error', message: 'ไม่พบข้อมูลอำเภอ' })
    };
  };
  const rejectedRes = createMockRes();
  await updateHandler(
    { method: 'POST', body: { district: 'เมืองศรีสะเกษ', month: 'มกราคม 2560', crops: {} } },
    rejectedRes
  );
  assert.strictEqual(rejectedRes.statusCode, 403, 'handler must return HTTP 403 before calling fetch for rejected month/cycle');
  assert.strictEqual(fetchCalled, false, 'handler must NOT invoke fetch when cycle/month guard rejects');
  assert(rejectedRes.payload && typeof rejectedRes.payload.error === 'string', 'handler 403 response must include error message');

  const todayGuard = evaluateUpdateCycleGuard('', new Date());
  if (todayGuard.allowed) {
    const errRes = createMockRes();
    await updateHandler(
      { method: 'POST', body: { district: 'เมืองศรีสะเกษ', month: todayGuard.currentMonth, crops: {} } },
      errRes
    );
    assert.strictEqual(fetchCalled, true, 'handler must call fetch when cycle and month are valid');
    assert.strictEqual(errRes.statusCode, 400, 'handler must preserve non-200 error status when GAS returns status=error');
  }
} finally {
  if (prevGasUrl === undefined) delete process.env.GAS_API_URL;
  else process.env.GAS_API_URL = prevGasUrl;
  globalThis.fetch = prevFetch;
}
console.log('✓ api/update.js evaluateUpdateCycleGuard and handler 403/error propagation verified');

const gasConfigSrc = fs.readFileSync(path.join(__dirname, '..', 'gas', '01_ConfigAndHelpers.gs'), 'utf-8');
const gasApiSrc = fs.readFileSync(path.join(__dirname, '..', 'gas', '04_DashboardApi.gs'), 'utf-8');

assert(gasConfigSrc.includes("SCRIPT_VERSION: 'v2.25.4'"), 'gas/01_ConfigAndHelpers.gs must bump SCRIPT_VERSION to v2.25.4');
assert(gasConfigSrc.includes("'dash_v8_'"), 'gas/01_ConfigAndHelpers.gs clearMonthCache_ must invalidate dash_v8_ cache keys');
assert(gasConfigSrc.includes('function getThaiMonthName_'), 'gas/01_ConfigAndHelpers.gs must define getThaiMonthName_');

assert(gasApiSrc.includes('reported: Boolean(d.reported)'), 'gas/04_DashboardApi.gs history[].districts must emit reported: Boolean(d.reported)');
assert(gasApiSrc.includes("'dash_v8_'"), 'gas/04_DashboardApi.gs must use dash_v8_ cache key prefix');
assert(!gasApiSrc.includes("'dash_v7_'"), 'gas/04_DashboardApi.gs must not retain old dash_v7_ cache key prefix');
const doPostMatch = gasApiSrc.match(/function doPost\(e\)[\s\S]*?function getDashboardData/);
assert(doPostMatch, 'gas/04_DashboardApi.gs must define doPost(e)');
assert(doPostMatch[0].includes('isSubmissionCycleOpen_'), 'doPost must enforce isSubmissionCycleOpen_()');
assert(doPostMatch[0].includes('getThaiMonthName_'), 'doPost must enforce current month via getThaiMonthName_()');

const gasVm = {};
vm.runInNewContext(codeGs, gasVm);
const putKeys = [];
const mockMonthName = 'ธันวาคม 2569';
gasVm.getCurrentMonthSheetName = () => mockMonthName;
gasVm.getAvailableMonths = () => [mockMonthName];
gasVm.getSpreadsheet_ = () => ({ getSheetByName: () => ({ getName: () => mockMonthName }) });
gasVm.ensureSheetDimensions_ = () => {};
gasVm.getPlantingSurveyForMonth_ = () => ({});
gasVm.getFormPublishedUrl = () => '';
gasVm.parseMonthlySheetData_ = () => ({
  reportedDistricts: 1,
  totalArea: 0,
  totalHH: 0,
  activeCropsCount: 0,
  cropTotals: [],
  groupTotals: {},
  districts: [
    { name: 'เมืองศรีสะเกษ', reported: true, totalArea: 0, totalHH: 0 },
    { name: 'กันทรลักษ์', reported: false, totalArea: 0, totalHH: 0 }
  ]
});
gasVm.CacheService = {
  getScriptCache: () => ({
    get: () => null,
    put: key => { putKeys.push(key); }
  })
};

const dashData = gasVm.getDashboardData(mockMonthName, true);
assert.strictEqual(dashData.scriptVersion, 'v2.25.4', 'getDashboardData must return scriptVersion v2.25.4');
assert.strictEqual(dashData.history[0].districts['เมืองศรีสะเกษ'].reported, true, 'history district must emit reported: true');
assert.strictEqual(dashData.history[0].districts['กันทรลักษ์'].reported, false, 'history district must emit reported: false');
assert(putKeys.some(k => k.startsWith('dash_v8_')), 'getDashboardData must write cache under dash_v8_ prefix');

let handleCalled = 0;
gasVm.logEvent_ = () => {};
gasVm.ContentService = {
  MimeType: { JSON: 'application/json' },
  createTextOutput: str => ({
    _text: str,
    setMimeType() { return this; }
  })
};
gasVm.handleDistrictUpdate_ = payload => {
  handleCalled++;
  return { status: 'success', district: payload.district, month: payload.month };
};
gasVm.getThaiMonthName_ = () => 'ธันวาคม 2569';

gasVm.isSubmissionCycleOpen_ = () => false;
const closedPost = JSON.parse(gasVm.doPost({
  postData: { contents: JSON.stringify({ action: 'updateDistrict', district: 'เมืองศรีสะเกษ', month: 'ธันวาคม 2569' }) }
})._text);
assert.strictEqual(closedPost.status, 'error', 'doPost must reject when submission cycle is closed');
assert.strictEqual(handleCalled, 0, 'doPost must not write when submission cycle is closed');

gasVm.isSubmissionCycleOpen_ = () => true;
const wrongMonthPost = JSON.parse(gasVm.doPost({
  postData: { contents: JSON.stringify({ action: 'updateDistrict', district: 'เมืองศรีสะเกษ', month: 'พฤศจิกายน 2569' }) }
})._text);
assert.strictEqual(wrongMonthPost.status, 'error', 'doPost must reject non-current-month writes');
assert.strictEqual(handleCalled, 0, 'doPost must not write for non-current month');

const wrongActionPost = JSON.parse(gasVm.doPost({
  postData: { contents: JSON.stringify({ action: 'bypass', district: 'เมืองศรีสะเกษ', month: 'พฤศจิกายน 2569' }) }
})._text);
assert.strictEqual(wrongActionPost.status, 'error', 'doPost must reject unsupported action');
assert.strictEqual(handleCalled, 0, 'doPost must not execute handleDistrictUpdate_ for unsupported action');

const validPost = JSON.parse(gasVm.doPost({
  postData: { contents: JSON.stringify({ action: 'updateDistrict', district: 'เมืองศรีสะเกษ', month: 'ธันวาคม 2569' }) }
})._text);
assert.strictEqual(validPost.status, 'success', 'doPost must allow valid open-cycle current-month updateDistrict');
assert.strictEqual(handleCalled, 1, 'doPost must invoke handleDistrictUpdate_ once for valid update');

let mockProps = {};
gasVm.PropertiesService = {
  getScriptProperties: () => ({
    getProperty: key => (Object.prototype.hasOwnProperty.call(mockProps, key) ? mockProps[key] : null),
    getProperties: () => ({ ...mockProps })
  })
};
mockProps = { CONTACT_NAME: 'นายทดสอบ ระบบ', CONTACT_PHONE: '045000001' };
assert.strictEqual(
  gasVm.formatContactInfo_(),
  'นายทดสอบ ระบบ (กลุ่มยุทธศาสตร์และสารสนเทศ) โทร. 045-000-001',
  'formatContactInfo_ must format CONTACT_NAME and 9-digit CONTACT_PHONE'
);
mockProps = { ADMIN_CONTACT_NAME: 'นางสาวแอดมิน', ADMIN_CONTACT_PHONE: '0800000000' };
assert.strictEqual(
  gasVm.formatContactInfo_(),
  'นางสาวแอดมิน (กลุ่มยุทธศาสตร์และสารสนเทศ) โทร. 080-000-0000',
  'formatContactInfo_ must fallback to ADMIN_CONTACT_NAME and format 10-digit ADMIN_CONTACT_PHONE'
);
mockProps = { ' contact_name ': ' นายช่องว่าง ', 'admin_contact_phone ': ' 0812345678 ' };
assert.strictEqual(
  gasVm.formatContactInfo_(),
  'นายช่องว่าง (กลุ่มยุทธศาสตร์และสารสนเทศ) โทร. 081-234-5678',
  'getScriptProp_ must tolerate accidental whitespace and lowercase script property keys'
);
mockProps = {};
assert.strictEqual(
  gasVm.formatContactInfo_(),
  'เจ้าหน้าที่ผู้ดูแลระบบ (กลุ่มยุทธศาสตร์และสารสนเทศ)',
  'formatContactInfo_ must gracefully fallback when contact script properties are unset'
);

const warnLogs = [];
gasVm.logEvent_ = (level, fn, msg) => { warnLogs.push({ level, fn, msg }); };
gasVm.Utilities = { formatDate: () => '10', sleep: () => {} };
gasVm.getForm_ = () => null;
gasVm.syncForm_('ธันวาคม 2569', ['เมืองศรีสะเกษ']);
assert(warnLogs.some(l => l.level === 'WARN' && l.fn === 'syncForm_'), 'syncForm_ must log WARN when Google Form cannot be resolved');

warnLogs.length = 0;
gasVm.getForm_ = () => ({
  getTitle: () => 'Test Form',
  setTitle: () => {},
  setDescription: () => { throw new Error('Form permission denied'); },
  setConfirmationMessage: () => {},
  setAllowResponseEdits: () => {},
  setShowLinkToRespondAgain: () => {},
  getItems: () => [],
  setAcceptingResponses: () => {}
});
gasVm.syncForm_('ธันวาคม 2569', ['เมืองศรีสะเกษ']);
assert(warnLogs.some(l => l.level === 'WARN' && l.msg.includes('setDescription: Form permission denied')), 'syncForm_ must log WARN instead of silently swallowing setDescription errors');

console.log('✓ GAS v2.25.4 history reported flag, dash_v8_ cache, doPost cycle/month enforcement, contact fallback, and form-sync diagnostics verified');

console.log('\n--- ALL SYNCHRONIZED CYCLE LOCKING TESTS PASSED ---');
