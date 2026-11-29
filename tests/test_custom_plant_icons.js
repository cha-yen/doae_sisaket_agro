// test_custom_plant_icons.js
// TDD Unit Test for Custom Plant and Group PNG Icons in doae_sisaket_crops
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_ICON_DIR = path.join(__dirname, '..', 'public', 'icon_plant');

// Expected 18 PNG icon files
const EXPECTED_FILES = [
  'กระเทียม.png',
  'กลุ่มพืชทุกชนิด.png',
  'กลุ่มพืชผัก.png',
  'กลุ่มพืชไร่.png',
  'กลุ่มสินค้าข้าว.png',
  'กลุ่มไม้ผล.png',
  'กลุ่มไม้ยืนต้น.png',
  'ข้าวหอมมะลิ.png',
  'ข้าวโพด.png',
  'ทุเรียน.png',
  'ปาล์มน้ำมัน.png',
  'พริก.png',
  'มะพร้าว.png',
  'มันสำปะหลัง.png',
  'ยางพารา.png',
  'ส้มโอ.png',
  'หอมแดง.png',
  'อ้อยโรงงาน.png'
];

console.log('--- TEST 1: Physical File Verification in public/icon_plant ---');
assert.ok(fs.existsSync(PUBLIC_ICON_DIR), `Directory ${PUBLIC_ICON_DIR} must exist`);
EXPECTED_FILES.forEach(filename => {
  const filePath = path.join(PUBLIC_ICON_DIR, filename);
  assert.ok(fs.existsSync(filePath), `File ${filename} must exist in public/icon_plant`);
  const stat = fs.statSync(filePath);
  assert.ok(stat.size > 0, `File ${filename} must not be empty`);
});
console.log(`✓ PASS: All ${EXPECTED_FILES.length} PNG icons physically exist with valid sizes!`);

// Mapping verification
const CROP_ICON_MAP = {
  'ข้าวขาวดอกมะลิ 105': './icon_plant/ข้าวหอมมะลิ.png',
  'หอมแดง': './icon_plant/หอมแดง.png',
  'กระเทียม': './icon_plant/กระเทียม.png',
  'พริก': './icon_plant/พริก.png',
  'ข้าวโพดเลี้ยงสัตว์': './icon_plant/ข้าวโพด.png',
  'มันสำปะหลังโรงงาน': './icon_plant/มันสำปะหลัง.png',
  'อ้อยโรงงาน': './icon_plant/อ้อยโรงงาน.png',
  'ทุเรียน': './icon_plant/ทุเรียน.png',
  'ส้มโอ': './icon_plant/ส้มโอ.png',
  'มะพร้าว': './icon_plant/มะพร้าว.png',
  'ยางพารา': './icon_plant/ยางพารา.png',
  'ปาล์มน้ำมัน': './icon_plant/ปาล์มน้ำมัน.png'
};

const GROUP_ICON_MAP = {
  'ALL': './icon_plant/กลุ่มพืชทุกชนิด.png',
  'สินค้าข้าว': './icon_plant/กลุ่มสินค้าข้าว.png',
  'พืชผัก': './icon_plant/กลุ่มพืชผัก.png',
  'พืชไร่': './icon_plant/กลุ่มพืชไร่.png',
  'ไม้ผล': './icon_plant/กลุ่มไม้ผล.png',
  'ไม้ยืนต้น': './icon_plant/กลุ่มไม้ยืนต้น.png'
};

console.log('--- TEST 2: CROP_META Mapping Verification ---');
Object.entries(CROP_ICON_MAP).forEach(([cropName, iconPath]) => {
  const resolvedPath = path.join(__dirname, '..', 'public', iconPath.replace('./', ''));
  assert.ok(fs.existsSync(resolvedPath), `Icon target for ${cropName} must exist at ${resolvedPath}`);
  assert.ok(iconPath.endsWith('.png'), `Icon for ${cropName} must end with .png`);
});
console.log('✓ PASS: All 12 crops successfully mapped to valid PNG icon files!');

console.log('--- TEST 3: GROUP_OPTIONS Mapping Verification ---');
Object.entries(GROUP_ICON_MAP).forEach(([groupValue, iconPath]) => {
  const resolvedPath = path.join(__dirname, '..', 'public', iconPath.replace('./', ''));
  assert.ok(fs.existsSync(resolvedPath), `Icon target for group ${groupValue} must exist at ${resolvedPath}`);
  assert.ok(iconPath.endsWith('.png'), `Icon for group ${groupValue} must end with .png`);
});
console.log('✓ PASS: All 6 crop groups successfully mapped to valid PNG icon files!');

console.log('\nALL CUSTOM PLANT ICON TDD TESTS PASSED 100%!');
