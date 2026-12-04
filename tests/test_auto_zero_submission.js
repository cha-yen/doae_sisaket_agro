// test_auto_zero_submission.js
// TDD Unit Test for Auto-Zero Crop Submission in doae_sisaket_agro
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CROP_META = [
  { name: 'ข้าวขาวดอกมะลิ 105', group: 'ข้าว' },
  { name: 'ข้าว กข 15', group: 'ข้าว' },
  { name: 'ข้าวเหนียว กข 6', group: 'ข้าว' },
  { name: 'หอมแดง', group: 'พืชผัก' },
  { name: 'กระเทียม', group: 'พืชผัก' },
  { name: 'พริกผลใหญ่', group: 'พืชผัก' },
  { name: 'มันสำปะหลังโรงงาน', group: 'พืชไร่' },
  { name: 'อ้อยโรงงาน', group: 'พืชไร่' },
  { name: 'ข้าวโพดเลี้ยงสัตว์', group: 'พืชไร่' },
  { name: 'ทุเรียน', group: 'ไม้ผล' },
  { name: 'เงาะ', group: 'ไม้ผล' },
  { name: 'ยางพารา', group: 'ไม้ยืนต้น' }
];

// Target Logic to be implemented in DistrictUpdateModal.jsx
function formatCropsSubmission(cropInputs) {
  const formattedCrops = {};
  CROP_META.forEach(c => {
    const vals = cropInputs[c.name] || { hh: '', area: '' };
    const rawHH = vals.hh !== undefined ? String(vals.hh).trim() : '';
    const rawArea = vals.area !== undefined ? String(vals.area).trim() : '';

    // Auto-Zero Conversion: empty string becomes 0
    const hh = rawHH !== '' ? Number(rawHH) : 0;
    const area = rawArea !== '' ? Number(Number(rawArea).toFixed(2)) : 0;

    formattedCrops[c.name] = { hh, area };
  });
  return formattedCrops;
}

function calculateProgress(crops) {
  let filled = 0;
  CROP_META.forEach(c => {
    const item = crops[c.name];
    const hasHH = item?.hh !== null && item?.hh !== undefined && item?.hh !== '' && !isNaN(Number(item?.hh));
    const hasArea = item?.area !== null && item?.area !== undefined && item?.area !== '' && !isNaN(Number(item?.area));
    if (hasHH || hasArea) {
      filled++;
    }
  });
  const pct = Math.min(100, Math.round((filled / 12) * 100));
  return {
    count: filled,
    pct,
    isComplete: filled === 12,
    partialInfo: filled < 12 ? `${filled}/12 พืช` : null
  };
}

// 1. Simulation of Partial User Input (Only Jasmine Rice & Corn filled, others blank)
const sampleInputs = {
  'ข้าวขาวดอกมะลิ 105': { hh: '150', area: '1200.75' },
  'ข้าวโพดเลี้ยงสัตว์': { hh: '40', area: '320' }
  // other 10 crops left blank/unentered
};

console.log('--- TEST 1: Auto-Zero Transformation ---');
const formatted = formatCropsSubmission(sampleInputs);

assert.strictEqual(formatted['ข้าวขาวดอกมะลิ 105'].hh, 150);
assert.strictEqual(formatted['ข้าวขาวดอกมะลิ 105'].area, 1200.75);
assert.strictEqual(formatted['ข้าวโพดเลี้ยงสัตว์'].hh, 40);
assert.strictEqual(formatted['ข้าวโพดเลี้ยงสัตว์'].area, 320);

// Check that unentered crops are converted to 0, NOT null or empty
CROP_META.forEach(c => {
  if (c.name !== 'ข้าวขาวดอกมะลิ 105' && c.name !== 'ข้าวโพดเลี้ยงสัตว์') {
    assert.strictEqual(formatted[c.name].hh, 0, `Crop ${c.name} hh should be 0`);
    assert.strictEqual(formatted[c.name].area, 0, `Crop ${c.name} area should be 0`);
  }
});
console.log('✓ PASS: All blank crops successfully converted to { hh: 0, area: 0 }!');

console.log('--- TEST 2: Completeness & Progress Status ---');
const progress = calculateProgress(formatted);
assert.strictEqual(progress.count, 12, 'All 12 crops must be accounted for');
assert.strictEqual(progress.pct, 100, 'Completion must be 100%');
assert.strictEqual(progress.isComplete, true, 'isComplete must be true');
assert.strictEqual(progress.partialInfo, null, 'partialInfo must be null (no warning badge)');
console.log('✓ PASS: Progress status is 100% complete with 12/12 crops accounted!');

console.log('--- TEST 3: Total Area and Household Accumulation ---');
let totalArea = 0;
let totalHH = 0;
Object.values(formatted).forEach(c => {
  totalArea += c.area;
  totalHH += c.hh;
});
assert.strictEqual(totalArea, 1520.75, 'Total area should accurately sum only cultivated crops');
assert.strictEqual(totalHH, 190, 'Total HH should accurately sum only cultivated crops');
console.log('✓ PASS: Total sums are exactly 1,520.75 rai and 190 households!');

console.log('--- TEST 4: Blank Initial Inputs for Unreported Districts (v2.16.3) ---');
const modalContent = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'DistrictUpdateModal.jsx'), 'utf8');
assert(modalContent.includes('const isReported = Boolean(currentDistrictObj.reported);'), 'DistrictUpdateModal must check currentDistrictObj.reported before pre-filling crop inputs');
assert(modalContent.includes("hh: (isReported && hasHH) ? String(existing.hh) : ''"), 'DistrictUpdateModal must keep hh blank ("") for unreported districts until user types or submits');
assert(modalContent.includes("area: (isReported && hasArea) ? String(existing.area) : ''"), 'DistrictUpdateModal must keep area blank ("") for unreported districts until user types or submits');
assert(modalContent.includes('const isReported = Boolean(currentDistrictObj?.reported);'), 'hasUnsavedChanges must mirror reported baseline so closing an untouched unreported district does not trigger exit confirmation');
console.log('✓ PASS: Unreported districts initialize with truly blank inputs ("") and convert blanks to 0 only on submit!');

console.log('\nALL AUTO-ZERO TDD UNIT TESTS PASSED 100%!');
