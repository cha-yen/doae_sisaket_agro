// test_responsive_hh_header.js
// TDD verification for responsive "ครัวเรือน" / "คร." table header cell in DataTableSection.jsx

import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Responsive Household Header in DataTableSection.jsx ---');

const filePath = path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'DataTableSection.jsx');
assert(fs.existsSync(filePath), `Error: File not found at ${filePath}`);

const content = fs.readFileSync(filePath, 'utf-8');

// 1. Check HouseholdHeaderCell component existence
assert(
  content.includes('function HouseholdHeaderCell') || content.includes('const HouseholdHeaderCell'),
  'HouseholdHeaderCell component must be defined in DataTableSection.jsx'
);
console.log('✓ HouseholdHeaderCell component is defined');

// 2. Check ResizeObserver usage
assert(
  content.includes('ResizeObserver'),
  'HouseholdHeaderCell must utilize ResizeObserver for real-time element width detection'
);
console.log('✓ ResizeObserver is utilized for width detection');

// 3. Check width measurement logic and thresholds
assert(
  content.includes('getBoundingClientRect().width') || content.includes('clientWidth'),
  'HouseholdHeaderCell must measure actual physical element width'
);
assert(
  content.includes('ครัวเรือน') && content.includes('คร.'),
  'HouseholdHeaderCell must render either "ครัวเรือน" or "คร."'
);
console.log('✓ Element width measurement and dynamic labels are present');

// 4. Check title attribute for accessibility
assert(
  content.includes('title="ครัวเรือน"'),
  'HouseholdHeaderCell must provide title="ครัวเรือน" for accessibility'
);
console.log('✓ title="ครัวเรือน" attribute is present for accessibility');

// 5. Check integration into table header row 3
// Both visibleCrops map and total column must use HouseholdHeaderCell
assert(
  content.includes('<HouseholdHeaderCell'),
  'DataTableSection header row must use <HouseholdHeaderCell />'
);

const matches = (content.match(/<HouseholdHeaderCell/g) || []).length;
assert(
  matches >= 2,
  `Expected at least 2 instances of <HouseholdHeaderCell /> (one for crops, one for total), found ${matches}`
);
console.log(`✓ Found ${matches} instances of <HouseholdHeaderCell /> in DataTableSection.jsx`);

console.log('\n--- ALL RESPONSIVE HOUSEHOLD HEADER TESTS PASSED SUCCESSFULLY ---');
