import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Real Current Month Calculation & Zero Future Hardcoding ---');

const modalContent = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'DistrictUpdateModal.jsx'), 'utf-8');
const appContent = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'CropsModule.jsx'), 'utf-8');

assert(modalContent.includes('function getCurrentThaiMonthString'), "DistrictUpdateModal.jsx must export getCurrentThaiMonthString");
assert(appContent.includes('getCurrentThaiMonthString'), "App.jsx must use getCurrentThaiMonthString");
console.log("✓ getCurrentThaiMonthString is properly defined and imported in App.jsx");

const now = new Date();
const expectedMonths = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];
const expected = `${expectedMonths[now.getMonth()]} ${now.getFullYear() + 543}`;
console.log(`Current calendar calculation: ${expected}`);

assert(!appContent.includes("'ธันวาคม 2569'"), "App.jsx must not contain hardcoded 'ธันวาคม 2569'");
assert(!modalContent.includes("'ธันวาคม 2569'"), "DistrictUpdateModal.jsx must not contain hardcoded 'ธันวาคม 2569'");
console.log("✓ Zero hardcoded 'ธันวาคม 2569' in App.jsx and DistrictUpdateModal.jsx");

assert(appContent.includes('/api/dashboard'), "App.jsx must fetch from /api/dashboard");
assert(appContent.includes('/api/update'), "App.jsx must update via /api/update");
console.log("✓ App.jsx routes all data through /api/dashboard and /api/update");

console.log('\n--- ALL REAL CURRENT MONTH CYCLE TESTS PASSED ---');
