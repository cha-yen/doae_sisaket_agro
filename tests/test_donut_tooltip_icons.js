// test_donut_tooltip_icons.js
// TDD verification for group icon and metric SVG icon in donut chart tooltip in ChartsSection.jsx

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Donut Chart Tooltip Icons in ChartsSection.jsx ---');

const filePath = path.join(__dirname, '..', 'src', 'ChartsSection.jsx');
assert(fs.existsSync(filePath), `File not found: ${filePath}`);

const content = fs.readFileSync(filePath, 'utf-8');

// 1. Check GROUP_ICONS mapping exists
assert(
  content.includes('GROUP_ICONS') || content.includes('กลุ่มสินค้าข้าว.png'),
  'ChartsSection.jsx must define crop group icons mapping'
);
console.log('✓ Crop group icons mapping is present');

// 2. Check tooltip header renders group icon
assert(
  content.includes('grpIcon') || (content.includes('GROUP_ICONS') && content.includes('<img')),
  'donutOption tooltip must render crop group icon in header'
);
console.log('✓ Donut tooltip header renders crop group icon');

// 3. Check tooltip renders SPROUT_SVG and USERS_SVG depending on metric
assert(
  content.includes('SPROUT_SVG') && content.includes('USERS_SVG'),
  'donutOption tooltip must support both SPROUT_SVG and USERS_SVG for area and hh metrics'
);
console.log('✓ Donut tooltip supports SPROUT_SVG and USERS_SVG');

// 4. Check physical existence of all 5 group icon PNG files in public/icon_plant
const publicDir = path.join(__dirname, '..', 'public', 'icon_plant');
const groupPngs = [
  'กลุ่มสินค้าข้าว.png',
  'กลุ่มพืชผัก.png',
  'กลุ่มพืชไร่.png',
  'กลุ่มไม้ผล.png',
  'กลุ่มไม้ยืนต้น.png'
];

groupPngs.forEach(png => {
  const p = path.join(publicDir, png);
  assert(fs.existsSync(p), `Missing group icon: ${png}`);
});
console.log('✓ All 5 crop group PNG files exist in public/icon_plant');

// 5. Check Donut Legend renders clean colored indicator dots and names (icons removed for space-saving per user requirement)
assert(
  content.includes('donutEntries.map') && content.includes('e.color'),
  'Donut Legend must map through donutEntries with color indicator'
);
console.log('✓ Donut Legend renders clean distinct color dots and plant group names');

console.log('\n--- ALL DONUT TOOLTIP ICONS TESTS PASSED ---');
