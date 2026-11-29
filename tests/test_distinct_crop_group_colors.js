// test_distinct_crop_group_colors.js
// TDD verification for high-contrast, visually distinct crop group colors in ChartsSection.jsx & DataTableSection.jsx

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Distinct Crop Group Colors ---');

const chartsPath = path.join(__dirname, '..', 'src', 'ChartsSection.jsx');
const dataTablePath = path.join(__dirname, '..', 'src', 'DataTableSection.jsx');

assert(fs.existsSync(chartsPath), `File not found: ${chartsPath}`);
assert(fs.existsSync(dataTablePath), `File not found: ${dataTablePath}`);

const chartsContent = fs.readFileSync(chartsPath, 'utf-8');
const dataTableContent = fs.readFileSync(dataTablePath, 'utf-8');

// 1. Verify that teal '#14b8a6' is no longer used for 'ไม้ผล' in GROUP_COLORS (which conflicted with green '#10b981')
assert(
  !chartsContent.includes("'ไม้ผล': { main: '#14b8a6'"),
  "Conflicting teal color '#14b8a6' must be replaced with distinct purple for 'ไม้ผล'"
);
console.log("✓ Teal color replaced with distinct purple for 'ไม้ผล'");

// 2. Verify that 'ไม้ผล' uses a purple hue (#8b5cf6 or similar) in GROUP_COLORS
assert(
  chartsContent.includes("'ไม้ผล': { main: '#8b5cf6'") || chartsContent.includes("'ไม้ผล': { main: '#7c3aed'"),
  "GROUP_COLORS for 'ไม้ผล' must use purple hue (#8b5cf6)"
);
console.log("✓ 'ไม้ผล' uses distinct purple hue");

// 3. Verify that 'พืชไร่' uses a rose/coral hue (#f43f5e or similar) to completely distinguish from gold/amber
assert(
  chartsContent.includes("'พืชไร่': { main: '#f43f5e'") || chartsContent.includes("'พืชไร่': { main: '#ea580c'"),
  "GROUP_COLORS for 'พืชไร่' must use a distinct hue"
);
console.log("✓ 'พืชไร่' uses distinct hue");

// 4. Verify that DataTableSection GROUP_STYLES is updated accordingly
assert(
  dataTableContent.includes("'ไม้ผล': { head: 'bg-purple-100"),
  "DataTableSection must use purple style for 'ไม้ผล'"
);

console.log('\n--- ALL DISTINCT CROP GROUP COLOR TESTS PASSED ---');
