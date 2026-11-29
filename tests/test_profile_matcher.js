// test_profile_matcher.js - Unit tests for Type-First Per-Device Profile Matching
import assert from 'assert';

// Simulated profile matcher function matching the logic in DistrictUpdateModal.jsx
export function getMatchingProfiles(query, savedProfiles) {
  const q = (query || '').trim().toLowerCase();
  if (!q || !Array.isArray(savedProfiles) || savedProfiles.length === 0) {
    return [];
  }

  return savedProfiles
    .filter(p => {
      if (!p || !p.name) return false;
      const nameLower = p.name.trim().toLowerCase();
      // ไม่แสดงถ้าพิมพ์ชื่อเต็มตรงกันเป๊ะแล้ว
      if (nameLower === q) return false;
      // ตรวจสอบตามตัวอักษรว่าตรงกันไหม (prefix หรือ substring)
      return nameLower.includes(q);
    })
    .sort((a, b) => {
      const aLower = a.name.trim().toLowerCase();
      const bLower = b.name.trim().toLowerCase();
      const aStarts = aLower.startsWith(q);
      const bStarts = bLower.startsWith(q);
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      return aLower.localeCompare(bLower, 'th');
    });
}

// Simulated phone profile matcher: ต้องพิมพ์อย่างน้อย 6 หลัก (0XX-XXX เช่น 099-123)
export function getMatchingPhoneProfiles(phoneQuery, savedProfiles) {
  const digits = (phoneQuery || '').replace(/\D/g, '');
  // ต้องพิมพ์อย่างน้อย 6 หลักขึ้นไป (เช่น 099-123) ถึงจะเริ่มดึงประวัติมาแสดง
  if (!digits || digits.length < 6 || !Array.isArray(savedProfiles) || savedProfiles.length === 0) {
    return [];
  }

  return savedProfiles
    .filter(p => {
      if (!p || !p.phone) return false;
      const pDigits = p.phone.replace(/\D/g, '');
      // ไม่แสดงถ้าพิมพ์ครบ 10 หลักและตรงกันเป๊ะแล้ว
      if (pDigits === digits) return false;
      return pDigits.startsWith(digits);
    })
    .sort((a, b) => {
      const aDigits = a.phone.replace(/\D/g, '');
      const bDigits = b.phone.replace(/\D/g, '');
      return aDigits.localeCompare(bDigits);
    });
}

// Test Data (Local profiles on this machine)
const localProfiles = [
  { name: 'นายอนุชิต แสงดี', phone: '0991234567' },
  { name: 'นางสาววิภาดา ใจดี', phone: '0812345678' },
  { name: 'นายสมชาย มั่นคง', phone: '0887654321' },
];

console.log('--- TEST 1: Empty or whitespace query returns empty array ---');
assert.deepStrictEqual(getMatchingProfiles('', localProfiles), []);
assert.deepStrictEqual(getMatchingProfiles('   ', localProfiles), []);
assert.deepStrictEqual(getMatchingProfiles(null, localProfiles), []);
console.log('✓ PASS: When empty, no profiles are suggested.');

console.log('--- TEST 2: Name matching character-by-character ---');
assert.strictEqual(getMatchingProfiles('น', localProfiles).length, 3);
assert.strictEqual(getMatchingProfiles('อนุ', localProfiles).length, 1);
assert.strictEqual(getMatchingProfiles('นายอนุชิต แสงดี', localProfiles).length, 0);
console.log('✓ PASS: Name matching works as expected.');

console.log('--- TEST 3: Phone matching - Under 6 digits (e.g. 099, 099-1, 099-12) DO NOT match ---');
assert.deepStrictEqual(getMatchingPhoneProfiles('0', localProfiles), []);
assert.deepStrictEqual(getMatchingPhoneProfiles('09', localProfiles), []);
assert.deepStrictEqual(getMatchingPhoneProfiles('099', localProfiles), []);
assert.deepStrictEqual(getMatchingPhoneProfiles('0991', localProfiles), []);
assert.deepStrictEqual(getMatchingPhoneProfiles('09912', localProfiles), []);
assert.deepStrictEqual(getMatchingPhoneProfiles('099-12', localProfiles), []);
console.log('✓ PASS: Under 6 digits do not trigger suggestions!');

console.log('--- TEST 4: Phone matching - At least 6 digits (099-123) triggers dropdown ---');
// Type '099-123' (6 digits) -> matches '0991234567'
const match099123 = getMatchingPhoneProfiles('099-123', localProfiles);
assert.strictEqual(match099123.length, 1);
assert.strictEqual(match099123[0].name, 'นายอนุชิต แสงดี');

// Type '081-234' (6 digits) -> matches '0812345678'
const match081234 = getMatchingPhoneProfiles('081-234', localProfiles);
assert.strictEqual(match081234.length, 1);
assert.strictEqual(match081234[0].name, 'นางสาววิภาดา ใจดี');

// Type '081-999' -> non-matching -> empty
assert.deepStrictEqual(getMatchingPhoneProfiles('081-999', localProfiles), []);

// Full 10 digits match -> hides dropdown
assert.deepStrictEqual(getMatchingPhoneProfiles('0991234567', localProfiles), []);
console.log('✓ PASS: Phone matching strictly requires at least 6 digits (0XX-XXX)!');

console.log('ALL TESTS PASSED! 100% SUCCESS.');
