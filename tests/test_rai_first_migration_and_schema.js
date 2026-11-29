import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🧪 Running TDD tests: Rai-first schema, AF หมายเหตุ, Auto-backup migration...\n');

const codeGsPath = path.join(__dirname, '..', 'Code.gs');
assert(fs.existsSync(codeGsPath), 'Code.gs must exist');
const codeGs = fs.readFileSync(codeGsPath, 'utf8');

// Test 1: Verify Schema Constants
assert(codeGs.includes('TOTAL_AREA_COL: 27'), 'Code.gs must define TOTAL_AREA_COL as 27 (AA)');
assert(codeGs.includes('TOTAL_HH_COL: 28'), 'Code.gs must define TOTAL_HH_COL as 28 (AB)');
assert(codeGs.includes('NOTE_COL: 32'), 'Code.gs must define NOTE_COL as 32 (AF)');
console.log('✅ Test 1 Passed: Code.gs schema has TOTAL_AREA_COL=27 (AA), TOTAL_HH_COL=28 (AB), NOTE_COL=32 (AF)');

// Test 2: Verify ensureSheetStructure_ and Formula Columns
assert(codeGs.includes("setValues([['ไร่', 'ครัวเรือน']])"), 'Row 5 headers must be set to ไร่ then ครัวเรือน');
assert(codeGs.includes("setValue('หมายเหตุ')"), "AF column must be set to 'หมายเหตุ'");
assert(codeGs.includes("areaCols = ['C', 'E', 'G', 'I', 'K', 'M', 'O', 'Q', 'S', 'U', 'W', 'Y']"), 'areaCols must be odd columns');
assert(codeGs.includes("hhCols = ['D', 'F', 'H', 'J', 'L', 'N', 'P', 'R', 'T', 'V', 'X', 'Z']"), 'hhCols must be even columns');
console.log('✅ Test 2 Passed: ensureSheetStructure_ sets ไร่ before ครัวเรือน, AF as หมายเหตุ, and odd/even formula columns');

// Test 3: Verify Data Writers (handleDistrictUpdate_ and onFormSubmit)
assert(codeGs.includes('newValues.push(parseNum_(cData.area), parseNum_(cData.hh));'), 'handleDistrictUpdate_ must push area then hh');
assert(codeGs.includes('(hasAdminData && formArea === 0 && oldArea > 0) ? oldArea : formArea'), 'onFormSubmit must push area first');
console.log('✅ Test 3 Passed: Data writers push area first, then household');

// Test 4: Verify parseMonthlySheetData_
assert(codeGs.includes('isCol0Area') || codeGs.includes('isAreaFirst'), 'parseMonthlySheetData_ must check column mapping');
assert(codeGs.includes('isCol0Area ? val1 : val2') || codeGs.includes('isAreaFirst ? val1 : val2'), 'parseMonthlySheetData_ must dynamically map area and hh based on header');
console.log('✅ Test 4 Passed: parseMonthlySheetData_ supports dynamic area-first parsing with backwards compatibility');

// Test 5: Verify One-Time Migration with Auto-Backup
assert(codeGs.includes('function runOneTimeMigrationSwap'), 'Code.gs must define runOneTimeMigrationSwap');
assert(codeGs.includes('_สำรองก่อนสลับ'), 'runOneTimeMigrationSwap must create backup sheet before swapping');
assert(codeGs.includes('newRow.push(oldArea, oldHH);'), 'runOneTimeMigrationSwap must swap oldHH and oldArea in data matrix');
assert(codeGs.includes("addItem('🔀 สลับข้อมูลเป็น [ไร่-ครัวเรือน] พร้อมสำรองข้อมูล (ทำครั้งเดียว)', 'runOneTimeMigrationSwap')"), 'onOpen must include menu item for migration');
console.log('✅ Test 5 Passed: One-time migration function with auto-backup and menu integration verified');

// Test 6: Verify DistrictUpdateModal.jsx UI Order
const modalPath = path.join(__dirname, '..', 'src', 'DistrictUpdateModal.jsx');
assert(fs.existsSync(modalPath), 'DistrictUpdateModal.jsx must exist');
const modalContent = fs.readFileSync(modalPath, 'utf8');

const areaLabelIdx = modalContent.indexOf('>พื้นที่ปลูก (ไร่)<') !== -1 
  ? modalContent.indexOf('>พื้นที่ปลูก (ไร่)<') 
  : modalContent.indexOf('พื้นที่ปลูก (ไร่)');
const hhLabelIdx = modalContent.lastIndexOf('เกษตรกร (ครัวเรือน)');
assert(areaLabelIdx !== -1 && hhLabelIdx !== -1, 'Modal must contain both labels');
assert(areaLabelIdx < hhLabelIdx, 'Modal input for area must appear before household');

const areaSummaryIdx = modalContent.indexOf('รวมพื้นที่ทั้งหมด:');
const hhSummaryIdx = modalContent.indexOf('รวมเกษตรกร:');
assert(areaSummaryIdx !== -1 && hhSummaryIdx !== -1, 'Modal footer must contain both summary labels');
assert(areaSummaryIdx < hhSummaryIdx, 'Modal footer must show area total before household total');
console.log('✅ Test 6 Passed: DistrictUpdateModal displays area inputs and summary before households');

console.log('\n🎉 ALL RAI-FIRST SCHEMA & MIGRATION TESTS PASSED 100%!');
