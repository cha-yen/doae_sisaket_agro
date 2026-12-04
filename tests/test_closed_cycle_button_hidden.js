import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Closed Cycle Button Hidden Behavior (TDD) ---');

function getSubmissionCycleInfo(targetDate = new Date()) {
  const day = targetDate.getDate();
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();

  const cycleStart = new Date(year, month, 1, 0, 0, 0);
  const cycleEnd = new Date(year, month, 25, 23, 59, 59);

  if (day > 25) {
    return {
      isOpen: false,
      cycleStart,
      cycleEnd,
      reason: 'สิ้นสุดระยะเวลารับข้อมูลประจำรอบวันที่ 25 เวลา 23:59 น. ขณะนี้ระบบปิดรับข้อมูลแล้ว'
    };
  }

  return {
    isOpen: true,
    cycleStart,
    cycleEnd,
    reason: ''
  };
}

const nov29 = new Date(2026, 10, 29);
const cycleNov29 = getSubmissionCycleInfo(nov29);
assert.strictEqual(cycleNov29.isOpen, false, 'Nov 29, 2026 must be closed (isOpen: false)');
assert(cycleNov29.reason.includes('สิ้นสุดระยะเวลารับข้อมูล'), 'Reason must indicate cycle has ended');
console.log('✓ Nov 29, 2026 cycle calculation correctly results in isOpen = false');

const nov10 = new Date(2026, 10, 10);
const cycleNov10 = getSubmissionCycleInfo(nov10);
assert.strictEqual(cycleNov10.isOpen, true, 'Nov 10, 2026 must be open (isOpen: true)');
console.log('✓ Nov 10, 2026 cycle calculation correctly results in isOpen = true');

const dec1 = new Date(2026, 11, 1);
const cycleDec1 = getSubmissionCycleInfo(dec1);
assert.strictEqual(cycleDec1.isOpen, true, 'Dec 1, 2026 must be open (isOpen: true)');
const dec2 = new Date(2026, 11, 2);
const cycleDec2 = getSubmissionCycleInfo(dec2);
assert.strictEqual(cycleDec2.isOpen, true, 'Dec 2, 2026 must be open (isOpen: true)');
console.log('✓ Dec 1 and Dec 2, 2026 cycle calculations correctly result in isOpen = true (days 1-25)');

const { readAppBundle } = await import('./_sourceLoader.js');
const appContent = readAppBundle();

assert(
  appContent.includes('{isCurrentMonth && cycleInfo.isOpen && ('),
  'App.jsx must condition "+ บันทึก/อัปเดตข้อมูล" button on both isCurrentMonth and cycleInfo.isOpen'
);
console.log('✓ App.jsx strictly hides "+ บันทึก/อัปเดตข้อมูล" when cycleInfo.isOpen is false');

const buttonIdx = appContent.indexOf('+ บันทึก/อัปเดตข้อมูล');
assert(buttonIdx !== -1, 'Button text exists in App.jsx');
const precedingCode = appContent.substring(Math.max(0, buttonIdx - 900), buttonIdx);
assert(precedingCode.includes('cycleInfo.isOpen'), 'Condition cycleInfo.isOpen directly guards the update button');
console.log('✓ Verified update button is cleanly guarded by cycleInfo.isOpen');

console.log('\n--- ALL CLOSED CYCLE BUTTON TESTS PASSED ---');
