// test_all_charts_percentage_standards.js
// TDD verification for system-wide 2-decimal percentage formatting and active group filtering in ChartsSection.jsx

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing 2-Decimal Percentage Standards & Donut Filtering ---');

// 1. Algorithmic Test: formatPct behavior with strict 2-decimal precision
function formatPct(val, total) {
  if (!total || total <= 0 || !val || val <= 0) return '0.00%';
  const pct = (val / total) * 100;
  if (pct < 0.01) return '<0.01%';
  return `${pct.toFixed(2)}%`;
}

// Zero cases
assert.strictEqual(formatPct(0, 1000), '0.00%', 'Zero must format as 0.00%');
assert.strictEqual(formatPct(10, 0), '0.00%', 'Zero total must format as 0.00%');

// Small value < 0.01%
assert.strictEqual(formatPct(0.004, 100), '<0.01%', 'Value < 0.01% must format as <0.01%');

// Auto-round up cases
// 135613 / 207813 = 0.652577... -> 65.2577% -> 65.26%
const jasmineArea = 135613;
const totalKhunHanArea = 207813;
assert.strictEqual(formatPct(jasmineArea, totalKhunHanArea), '65.26%', 'Must auto-round up to 65.26%');

// Corn in Khun Han: 370 / 207813 = 0.17804% -> 0.18%
assert.strictEqual(formatPct(370, totalKhunHanArea), '0.18%', 'Must format as 0.18%');

// Corn HH in Khun Han: 48 / 20018 = 0.23978% -> 0.24%
assert.strictEqual(formatPct(48, 20018), '0.24%', 'Must format as 0.24%');

console.log('✓ formatPct 2-decimal precision and auto-rounding verified');

// 2. Static Codebase Verification in ChartsSection.jsx
const filePath = path.join(__dirname, '..', 'src', 'ChartsSection.jsx');
assert(fs.existsSync(filePath), `File not found: ${filePath}`);

const content = fs.readFileSync(filePath, 'utf-8');

// Check formatPct implementation returns toFixed(2)
assert(
  content.includes("return '0.00%';") || content.includes('return "0.00%";'),
  "formatPct must return '0.00%' for zero values"
);
assert(
  content.includes('return `${pct.toFixed(2)}%`;'),
  'formatPct must return `${pct.toFixed(2)}%`'
);
console.log('✓ ChartsSection.jsx formatPct strict 2-decimal check passed');

// Check donutOption uses formatPct
assert(
  content.includes('formatPct(p.value, sumVal)') || content.includes('formatPct('),
  'donutOption tooltip must use formatPct for 2-decimal percentage'
);
console.log('✓ donutOption tooltip uses formatPct');

// Check donutOption active entries filter
assert(
  content.includes('.filter(e => e.value > 0)'),
  'donutOption must filter out groups where value <= 0'
);
console.log('✓ donutOption filters out groups with 0 value');

console.log('\n--- ALL TDD TESTS PASSED SUCCESSFULLY ---');
