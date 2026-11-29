import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const testFiles = fs.readdirSync(__dirname).filter(f => f.startsWith('test_') && f.endsWith('.js'));
console.log('🧪 Running ' + testFiles.length + ' QA test suites in tests/...\n');

let passed = 0;
let failed = 0;

for (const file of testFiles) {
  const filePath = path.join(__dirname, file);
  try {
    execSync('node ' + filePath, { stdio: 'pipe' });
    console.log('  PASS: ' + file);
    passed++;
  } catch (err) {
    console.error('  FAIL: ' + file);
    if (err.stdout) console.error(err.stdout.toString());
    if (err.stderr) console.error(err.stderr.toString());
    failed++;
  }
}

console.log('\n' + '='.repeat(50));
console.log('QA Test Results: ' + passed + ' Passed, ' + failed + ' Failed');
console.log('='.repeat(50));

if (failed > 0) process.exit(1);
