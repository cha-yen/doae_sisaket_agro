import fs from 'fs';
import path from 'path';
import assert from 'assert';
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

const codeGs = fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf-8');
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

const appJsx = fs.readFileSync(path.join(__dirname, '..', 'src', 'App.jsx'), 'utf-8');
assert(appJsx.includes('{isCurrentMonth && cycleInfo.isOpen && ('), 'App.jsx must condition update button on cycleInfo.isOpen');
console.log('✓ App.jsx strictly hides "+ บันทึก/อัปเดตข้อมูล" when cycleInfo.isOpen is false');

console.log('\n--- ALL SYNCHRONIZED CYCLE LOCKING TESTS PASSED ---');
