// test_modal_footer_cleanup.js
// TDD verification for removing redundant "(ที่เหลือบันทึก = 0)" in DistrictUpdateModal footer

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Modal Footer Cleanup in DistrictUpdateModal.jsx ---');

const filePath = path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'DistrictUpdateModal.jsx');
assert(fs.existsSync(filePath), `Error: File not found at ${filePath}`);

const content = fs.readFileSync(filePath, 'utf-8');

// 1. Verify that "(ที่เหลือบันทึก = 0)" is completely removed from the footer
assert(
  !content.includes('(ที่เหลือบันทึก = 0)'),
  'Redundant "(ที่เหลือบันทึก = 0)" must be removed from DistrictUpdateModal.jsx'
);
console.log('✓ Redundant text "(ที่เหลือบันทึก = 0)" is removed');

// 2. Verify that active crops counter remains intact
assert(
  content.includes('พืชที่มีการปลูก:'),
  'Label "พืชที่มีการปลูก:" must remain present'
);
assert(
  content.includes('{dynamicTotals.activeCrops} / 12 ชนิด'),
  'Counter "{dynamicTotals.activeCrops} / 12 ชนิด" must remain present'
);
console.log('✓ Active crops counter "พืชที่มีการปลูก: {dynamicTotals.activeCrops} / 12 ชนิด" is retained');

// 3. Verify that the form subheader explanation remains intact
assert(
  content.includes('* พืชที่ไม่ได้ปลูกปล่อยว่างได้ (ระบบจะบันทึกเป็น 0 ให้อัตโนมัติ)'),
  'Form subheader note must explain auto-zero behavior clearly'
);
console.log('✓ Subheader auto-zero reassurance note is retained');

console.log('\n--- ALL MODAL FOOTER CLEANUP TESTS PASSED ---');
