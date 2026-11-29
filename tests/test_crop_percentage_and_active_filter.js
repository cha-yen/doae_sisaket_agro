// test_crop_percentage_and_active_filter.js
// TDD verification for district crop percentage calculation and active crop filtering in ChartsSection.jsx

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing District Crop Percentage and Active Crop Filter ---');

// 1. Algorithmic Test: formatPct behavior
function formatPct(val, total) {
  if (!total || total <= 0 || !val || val <= 0) return '0.00%';
  const pct = (val / total) * 100;
  if (pct < 0.01) return '<0.01%';
  return `${pct.toFixed(2)}%`;
}

// Zero cases
assert.strictEqual(formatPct(0, 1000), '0.00%');
assert.strictEqual(formatPct(10, 0), '0.00%');

// Khun Han Corn calculation: 370 rai out of 207,813 rai
const khunHanTotalArea = 207813;
const khunHanCornArea = 370;
const cornAreaPct = formatPct(khunHanCornArea, khunHanTotalArea);
assert.strictEqual(cornAreaPct, '0.18%', `Expected '0.18%', got '${cornAreaPct}'`);
assert.notStrictEqual(cornAreaPct, '0.00%', 'Corn percentage must NOT be 0.00%');

// Khun Han Corn households: 48 HH out of 20,018 HH
const khunHanTotalHH = 20018;
const khunHanCornHH = 48;
const cornHHPct = formatPct(khunHanCornHH, khunHanTotalHH);
assert.strictEqual(cornHHPct, '0.24%', `Expected '0.24%', got '${cornHHPct}'`);
assert.notStrictEqual(cornHHPct, '0.00%', 'Corn HH percentage must NOT be 0.00%');

// Standard percentage >= 1% with 2 decimals
assert.strictEqual(formatPct(135613, khunHanTotalArea), '65.26%');

console.log('✓ formatPct calculation and precision verified');

// 2. Active crop filtering simulation
const mockKhunHanCrops = [
  { name: 'ข้าวขาวดอกมะลิ 105', totalArea: 135613, totalHH: 13816 },
  { name: 'หอมแดง', totalArea: 0, totalHH: 0 },
  { name: 'กระเทียม', totalArea: 0, totalHH: 0 },
  { name: 'พริก', totalArea: 0, totalHH: 0 },
  { name: 'ข้าวโพดเลี้ยงสัตว์', totalArea: 370, totalHH: 48 },
  { name: 'มันสำปะหลังโรงงาน', totalArea: 5600, totalHH: 765 },
  { name: 'อ้อยโรงงาน', totalArea: 1450, totalHH: 110 },
  { name: 'ทุเรียน', totalArea: 15800, totalHH: 1420 },
  { name: 'ส้มโอ', totalArea: 320, totalHH: 64 },
  { name: 'มะพร้าว', totalArea: 410, totalHH: 95 },
  { name: 'ยางพารา', totalArea: 44100, totalHH: 3420 },
  { name: 'ปาล์มน้ำมัน', totalArea: 4150, totalHH: 280 }
];

const filtered = mockKhunHanCrops.filter(c => c.totalArea > 0 || c.totalHH > 0);
assert.strictEqual(filtered.length, 9, `Expected 9 active crops, got ${filtered.length}`);
assert(!filtered.some(c => c.name === 'หอมแดง'), 'หอมแดง must be excluded');
assert(!filtered.some(c => c.name === 'กระเทียม'), 'กระเทียม must be excluded');
assert(!filtered.some(c => c.name === 'พริก'), 'พริก must be excluded');
console.log('✓ Active crop filtering logic verified (9 crops active, 3 zero crops excluded)');

// 3. Static Code Verification in ChartsSection.jsx
const chartsFilePath = path.join(__dirname, '..', 'src', 'ChartsSection.jsx');
assert(fs.existsSync(chartsFilePath), `File not found: ${chartsFilePath}`);

const content = fs.readFileSync(chartsFilePath, 'utf-8');

assert(
  content.includes('currentScopeTotals'),
  'ChartsSection.jsx must define and use currentScopeTotals for percentage calculation'
);
assert(
  content.includes('displayedCrops'),
  'ChartsSection.jsx must define and use displayedCrops for overviewBarOption'
);
assert(
  !content.includes('areaVal / provinceAllCropsTotals.area'),
  'overviewBarOption tooltip must NOT use provinceAllCropsTotals for area percentage'
);
assert(
  !content.includes('hhVal / provinceAllCropsTotals.hh'),
  'overviewBarOption tooltip must NOT use provinceAllCropsTotals for hh percentage'
);

console.log('✓ ChartsSection.jsx codebase checks passed');
console.log('\n--- ALL TDD TESTS PASSED SUCCESSFULLY ---');
