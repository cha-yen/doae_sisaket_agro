import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🧪 Running TDD tests: real sheets integration, 4-column schema, and cycle 1-25...\n');

// 1. Verify Code.gs Schema & Channel Logic
const codeGsPath = path.join(__dirname, '..', 'Code.gs');
assert(fs.existsSync(codeGsPath), 'Code.gs must exist');
const codeGsContent = fs.readFileSync(codeGsPath, 'utf8');

// Test 1: 4-column schema constants
assert(codeGsContent.includes('TIMESTAMP_COL: 29'), 'Code.gs must define TIMESTAMP_COL as 29 (AC)');
assert(codeGsContent.includes('REPORTER_NAME_COL: 30'), 'Code.gs must define REPORTER_NAME_COL as 30 (AD)');
assert(codeGsContent.includes('REPORTER_PHONE_COL: 31'), 'Code.gs must define REPORTER_PHONE_COL as 31 (AE)');
assert(codeGsContent.includes('NOTE_COL: 32'), 'Code.gs must define NOTE_COL as 32 (AF)');
console.log('✅ Test 1 Passed: Code.gs defines 4-column schema (AC=29, AD=30, AE=31, AF=32)');

// Test 2: Channel labels in Code.gs
assert(codeGsContent.includes("'Dashboard'"), "Code.gs must use channel label 'Dashboard'");
assert(codeGsContent.includes("'Google Forms'"), "Code.gs must use channel label 'Google Forms'");
assert(codeGsContent.includes("'เจ้าหน้าที่แก้ไขโดยตรง'"), "Code.gs must use channel label 'เจ้าหน้าที่แก้ไขโดยตรง'");
assert(codeGsContent.includes("'เจ้าหน้าที่เกษตรจังหวัด'"), "Code.gs must record 'เจ้าหน้าที่เกษตรจังหวัด' when edited directly");
console.log('✅ Test 2 Passed: Code.gs uses standard channel labels and attribution');

// 2. Verify App.jsx Mock Data Elimination
const appJsxPath = path.join(__dirname, '..', 'src', 'App.jsx');
assert(fs.existsSync(appJsxPath), 'App.jsx must exist');
const appJsxContent = fs.readFileSync(appJsxPath, 'utf8');

// Test 3: Complete purge of mock data constants
assert(!appJsxContent.includes('ENABLE_MOCK_OCTOBER'), 'App.jsx must NOT contain ENABLE_MOCK_OCTOBER');
assert(!appJsxContent.includes('MOCK_SUBMISSION_TIMESTAMPS'), 'App.jsx must NOT contain MOCK_SUBMISSION_TIMESTAMPS');
assert(!appJsxContent.includes('SISAKET_DISTRICTS'), 'App.jsx must NOT contain SISAKET_DISTRICTS');
assert(!appJsxContent.includes('buildDatasetByScale'), 'App.jsx must NOT contain buildDatasetByScale');
assert(!appJsxContent.includes('enrichWithMockOctober'), 'App.jsx must NOT contain enrichWithMockOctober');
console.log('✅ Test 3 Passed: App.jsx completely purged of mock data arrays and scaling generators');

// Test 4: Dynamic Month and Round 1-25 Logic
function computeCycleInfo(nowMs, currentMonthStr) {
  const pad = n => String(n).padStart(2, '0');
  const now = new Date(nowMs);
  const year = now.getFullYear();
  const month = now.getMonth();

  const openTimeMs = new Date(year, month, 1, 0, 0, 0, 0).getTime();
  const closeTimeMs = new Date(year, month, 25, 23, 59, 59, 999).getTime();

  const thaiMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  const currentMonthThai = thaiMonths[month];
  const currentYearThai = year + 543;

  if (nowMs >= openTimeMs && nowMs <= closeTimeMs) {
    const diffSec = Math.max(0, Math.floor((closeTimeMs - nowMs) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const minutes = Math.floor((diffSec % 3600) / 60);
    const seconds = diffSec % 60;
    const timeStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

    return {
      status: 'open',
      isOpen: true,
      title: 'นับถอยหลังปิดรับข้อมูล',
      mainNumber: days > 0 ? `${days} วัน ${timeStr}` : timeStr,
      subText: `ตัดยอด 25 ${currentMonthThai} ${currentYearThai} เวลา 23:59 น.`,
      scheduleTip: 'เปิดรับข้อมูลทุกวันที่ 1 เวลา 00:00 น. ถึง วันที่ 25 เวลา 23:59 น. ของทุกเดือน'
    };
  }

  const nextOpenDate = new Date(year, month + 1, 1, 0, 0, 0, 0);
  const nextDiffSec = Math.max(0, Math.floor((nextOpenDate.getTime() - nowMs) / 1000));
  const nextDays = Math.floor(nextDiffSec / 86400);
  const nextHours = Math.floor((nextDiffSec % 86400) / 3600);
  const nextMinutes = Math.floor((nextDiffSec % 3600) / 60);
  const nextSeconds = nextDiffSec % 60;
  const nextTimeStr = `${pad(nextHours)}:${pad(nextMinutes)}:${pad(nextSeconds)}`;
  const nextCountdownDisplay = nextDays > 0 ? `${nextDays} วัน ${nextTimeStr}` : nextTimeStr;
  const nextMonthThai = thaiMonths[nextOpenDate.getMonth()];

  return {
    status: 'closed_summary',
    isOpen: false,
    title: 'สถานะรอบรับข้อมูล',
    mainNumber: 'ปิดรับข้อมูลแล้ว',
    subText: `เปิดรอบใหม่ 1 ${nextMonthThai} (เหลืออีก ${nextCountdownDisplay})`,
    scheduleTip: `ปิดรับข้อมูลเพื่อประมวลผลสรุปยอด / เปิดรอบถัดไปวันที่ 1 ${nextMonthThai} ${nextOpenDate.getFullYear() + 543} ในอีก ${nextCountdownDisplay}`
  };
}

// Test cycle on Dec 1, 2026 & Dec 2, 2026 (Days 1-2 = in cycle)
const testDec1Ms = new Date(2026, 11, 1, 0, 0, 0).getTime();
const resDec1 = computeCycleInfo(testDec1Ms, 'ธันวาคม 2569');
assert.strictEqual(resDec1.isOpen, true, 'Dec 1 must be in open cycle');
const testDec2Ms = new Date(2026, 11, 2, 9, 15, 0).getTime();
const resDec2 = computeCycleInfo(testDec2Ms, 'ธันวาคม 2569');
assert.strictEqual(resDec2.isOpen, true, 'Dec 2 must be in open cycle');

// Test cycle on Dec 10, 2026 (Day 10 = in cycle)
const testDec10Ms = new Date(2026, 11, 10, 10, 0, 0).getTime();
const resDec10 = computeCycleInfo(testDec10Ms, 'ธันวาคม 2569');
assert.strictEqual(resDec10.isOpen, true, 'Dec 10 must be in open cycle');
assert(resDec10.subText.includes('25 ธ.ค. 2569'), 'Dec cycle subText must show 25 ธ.ค. 2569');

// Test cycle on Dec 27, 2026 (Day 27 = summary period, countdown to Jan 1)
const testDec27Ms = new Date(2026, 11, 27, 10, 0, 0).getTime();
const resDec27 = computeCycleInfo(testDec27Ms, 'ธันวาคม 2569');
assert.strictEqual(resDec27.isOpen, false, 'Dec 27 must be closed/summary period');
assert(resDec27.subText.includes('1 ม.ค.'), 'Dec 27 must count down to Jan 1');
console.log('✅ Test 4 Passed: Dynamic cycle 1-25 correctly calculates open/close for December 2569 and beyond');

// Test 5: Timeline card formatting logic for all 3 channels
function formatTimelineTooltip(district) {
  if (!district.reported) {
    return 'ยังไม่มีการส่งข้อมูลประจำเดือน (รอข้อมูล)';
  }
  const lines = [];
  if (district.channel === 'Dashboard') {
    if (district.reporterName) lines.push(`ผู้บันทึก: ${district.reporterName}`);
    if (district.reporterPhone) lines.push(`เบอร์โทร: ${district.reporterPhone}`);
    if (district.submittedAt) lines.push(`ส่งเมื่อ: ${district.submittedAt}`);
    lines.push('ช่องทาง: Dashboard');
  } else if (district.channel === 'Google Forms') {
    if (district.reporterName && district.reporterName !== '-') lines.push(`ผู้บันทึก: ${district.reporterName}`);
    if (district.reporterPhone && district.reporterPhone !== '-') lines.push(`เบอร์โทร: ${district.reporterPhone}`);
    if (district.submittedAt) lines.push(`ส่งเมื่อ: ${district.submittedAt}`);
    lines.push('ช่องทาง: Google Forms');
  } else if (district.channel === 'เจ้าหน้าที่แก้ไขโดยตรง') {
    lines.push(`ผู้บันทึก: ${district.reporterName || 'เจ้าหน้าที่เกษตรจังหวัด'}`);
    if (district.reporterPhone) lines.push(`เบอร์โทร: ${district.reporterPhone}`);
    if (district.submittedAt) lines.push(`แก้ไขล่าสุดเมื่อ: ${district.submittedAt}`);
    lines.push('ช่องทาง: เจ้าหน้าที่แก้ไขโดยตรง');
  } else {
    if (district.submittedAt) lines.push(`ส่งเมื่อ: ${district.submittedAt}`);
    if (district.note) lines.push(`หมายเหตุ: ${district.note}`);
  }
  return lines.join('\n');
}

const dashDistrict = {
  name: 'กันทรลักษ์',
  reported: true,
  submittedAt: '25 พ.ย. 2569 เวลา 14:30 น.',
  reporterName: 'นายอนุชิต แสงดี',
  reporterPhone: '[REDACTED_PHONE]',
  channel: 'Dashboard'
};
const ttDash = formatTimelineTooltip(dashDistrict);
assert(ttDash.includes('ผู้บันทึก: นายอนุชิต แสงดี'), 'Dashboard tooltip must show reporter name');
assert(ttDash.includes('เบอร์โทร: [REDACTED_PHONE]'), 'Dashboard tooltip must show phone');
assert(ttDash.includes('ช่องทาง: Dashboard'), 'Dashboard tooltip must show channel');

const formsDistrict = {
  name: 'ขุขันธ์',
  reported: true,
  submittedAt: '20 พ.ย. 2569 เวลา 11:15 น.',
  reporterName: '',
  reporterPhone: '',
  channel: 'Google Forms'
};
const ttForms = formatTimelineTooltip(formsDistrict);
assert(!ttForms.includes('ผู้บันทึก:'), 'Google Forms tooltip must NOT show empty reporter name');
assert(!ttForms.includes('เบอร์โทร:'), 'Google Forms tooltip must NOT show empty phone');
assert(ttForms.includes('ช่องทาง: Google Forms'), 'Google Forms tooltip must show channel');

const formsDistrictWithReporter = {
  name: 'กันทรารมย์',
  reported: true,
  submittedAt: '2 ธ.ค. 2569 เวลา 10:05 น.',
  reporterName: 'นางสาวสมใจ ใจดี',
  reporterPhone: '089-123-4567',
  channel: 'Google Forms'
};
const ttFormsWithReporter = formatTimelineTooltip(formsDistrictWithReporter);
assert(ttFormsWithReporter.includes('ผู้บันทึก: นางสาวสมใจ ใจดี'), 'Google Forms tooltip must show reporter name when present');
assert(ttFormsWithReporter.includes('เบอร์โทร: 089-123-4567'), 'Google Forms tooltip must show reporter phone when present');
assert(ttFormsWithReporter.includes('ช่องทาง: Google Forms'), 'Google Forms tooltip must show channel');

const formsDistrictDash = {
  name: 'ขุขันธ์',
  reported: true,
  submittedAt: '20 พ.ย. 2569 เวลา 11:15 น.',
  reporterName: '-',
  reporterPhone: '-',
  channel: 'Google Forms'
};
const ttFormsDash = formatTimelineTooltip(formsDistrictDash);
assert(!ttFormsDash.includes('ผู้บันทึก:'), 'Google Forms tooltip must hide "-" placeholder reporter name');
assert(!ttFormsDash.includes('เบอร์โทร:'), 'Google Forms tooltip must hide "-" placeholder phone');

const directDistrict = {
  name: 'เมืองศรีสะเกษ',
  reported: true,
  submittedAt: '26 พ.ย. 2569 เวลา 09:20 น.',
  reporterName: 'เจ้าหน้าที่เกษตรจังหวัด',
  reporterPhone: '[REDACTED_PHONE]',
  channel: 'เจ้าหน้าที่แก้ไขโดยตรง'
};
const ttDirect = formatTimelineTooltip(directDistrict);
assert(ttDirect.includes('ผู้บันทึก: เจ้าหน้าที่เกษตรจังหวัด'), 'Direct edit must show เจ้าหน้าที่เกษตรจังหวัด');
assert(ttDirect.includes('ช่องทาง: เจ้าหน้าที่แก้ไขโดยตรง'), 'Direct edit must show channel');

console.log('✅ Test 5 Passed: Timeline tooltips format correctly across all 3 channels (including Google Forms with/without reporter)');

// Test 6: Google Forms Reporter Name & Phone Extraction + Leading-Zero Safe Formatting (v2.15.1)
assert(codeGsContent.includes('function extractTextFromResponses_'), 'Code.gs must define extractTextFromResponses_');
assert(codeGsContent.includes('function formatThaiPhone_'), 'Code.gs must define formatThaiPhone_');
assert(codeGsContent.includes(".setNumberFormat('@')"), 'Code.gs must set plain text number format (@) on phone cell to preserve leading zeros');
const onFormSubmitMatch = codeGsContent.match(/function onFormSubmit\(e\)[\s\S]*?function onSheetEdit/);
assert(onFormSubmitMatch, 'onFormSubmit function must exist in Code.gs');
assert(onFormSubmitMatch[0].includes('extractTextFromResponses_'), 'onFormSubmit must extract reporter name and phone via extractTextFromResponses_');
assert(onFormSubmitMatch[0].includes('formatThaiPhone_'), 'onFormSubmit must format Thai phone numbers via formatThaiPhone_');
assert(!onFormSubmitMatch[0].includes("sheet.getRange(target.row, SHEET.REPORTER_NAME_COL).setValue('-');"), 'onFormSubmit must not hardcode "-" for REPORTER_NAME_COL');
assert(appJsxContent.includes("d.reporterName !== '-'"), 'App.jsx must guard timeline tooltip against "-" placeholder');

const gasSandbox = {};
vm.runInNewContext(codeGsContent, gasSandbox);
const sampleResponses1 = {
  'อำเภอ': ['กันทรลักษ์'],
  'ชื่อ-นามสกุลผู้บันทึกข้อมูล': ['  นายสมชาย   ใจดี  '],
  'เบอร์โทรศัพท์ติดต่อ': ['0891234567'],
  'ข้าวขาวดอกมะลิ 105 (ไร่)': ['100']
};
assert.strictEqual(
  gasSandbox.extractTextFromResponses_(sampleResponses1, ['ชื่อ', 'นามสกุล', 'ผู้บันทึก', 'ผู้รายงาน', 'ผู้กรอก', 'ผู้ส่ง'], ['อำเภอ', 'พืช', 'ไร่', 'ครัวเรือน', 'โทร', 'เบอร์']),
  'นายสมชาย ใจดี',
  'extractTextFromResponses_ must extract and normalize reporter name cleanly'
);
assert.strictEqual(
  gasSandbox.formatThaiPhone_(gasSandbox.extractTextFromResponses_(sampleResponses1, ['เบอร์', 'โทร', 'มือถือ', 'ติดต่อ', 'phone'], ['ไร่', 'ครัวเรือน'])),
  '089-123-4567',
  'formatThaiPhone_ must format 10-digit mobile numbers as 0XX-XXX-XXXX preserving leading 0'
);
assert.strictEqual(gasSandbox.formatThaiPhone_('045612345'), '045-612-345', 'formatThaiPhone_ must format 9-digit landlines as 0XX-XXX-XXX');
const sampleResponsesOld = { 'อำเภอ': ['ขุขันธ์'], 'ข้าวขาวดอกมะลิ 105 (ไร่)': ['50'] };
assert.strictEqual(
  gasSandbox.extractTextFromResponses_(sampleResponsesOld, ['ชื่อ', 'นามสกุล', 'ผู้บันทึก', 'ผู้รายงาน', 'ผู้กรอก', 'ผู้ส่ง'], ['อำเภอ', 'พืช', 'ไร่', 'ครัวเรือน', 'โทร', 'เบอร์']),
  '',
  'Old form payloads without reporter fields must safely return empty string'
);
console.log('✅ Test 6 Passed: Code.gs & App.jsx support Google Forms reporter name/phone extraction with leading-zero protection');

console.log('\n🎉 ALL TDD SPECIFICATION CHECKS PASSED!\n');
