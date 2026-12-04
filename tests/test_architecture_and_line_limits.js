import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing Modular Architecture, <= 1,000 Line Hard Limit, Zero Comments & IP Guard (v2.23.0) ---');

function walkFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some(ext => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

const sourceDirs = [
  { dir: path.join(ROOT, 'src'), exts: ['.js', '.jsx', '.css'] },
  { dir: path.join(ROOT, 'gas'), exts: ['.gs'] },
  { dir: path.join(ROOT, 'api'), exts: ['.js'] }
];

const hardCeiling = 1000;
const checkedFiles = [];

for (const { dir, exts } of sourceDirs) {
  for (const filePath of walkFiles(dir, exts)) {
    const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf-8');
    const lineCount = content.split(/\r?\n/).length;
    checkedFiles.push({ rel, lineCount });

    assert(
      lineCount <= hardCeiling,
      `Hard ceiling violated: ${rel} has ${lineCount} lines (must be <= ${hardCeiling})`
    );

    if (!filePath.endsWith('.css')) {
      assert(
        !/^\s*\/\/|^\s*\/\*|\*\//m.test(content),
        `Zero comments rule violated in ${rel}`
      );
    }
  }
}

assert(checkedFiles.length >= 20, `Expected modular codebase (>= 20 source files), found ${checkedFiles.length}`);
const maxFile = checkedFiles.reduce((a, b) => (b.lineCount > a.lineCount ? b : a), checkedFiles[0]);
console.log(`✓ Audited ${checkedFiles.length} source files (max: ${maxFile.rel} = ${maxFile.lineCount} lines <= ${hardCeiling}, 0 comments)`);

assert(!fs.existsSync(path.join(ROOT, 'Code.gs')), 'Legacy root monolithic Code.gs must be removed in favor of gas/*.gs');
const gasFiles = fs.readdirSync(path.join(ROOT, 'gas')).filter(f => f.endsWith('.gs'));
assert(gasFiles.length >= 5, 'gas/ must contain modular .gs source files');

execSync('node scripts/build-gas.mjs', { cwd: ROOT, stdio: 'pipe' });
const builtGasPath = path.join(ROOT, 'dist-gas', 'Code.gs');
assert(fs.existsSync(builtGasPath), 'build-gas.mjs must output dist-gas/Code.gs');
const builtGas = fs.readFileSync(builtGasPath, 'utf-8');
assert(builtGas.includes("SCRIPT_VERSION: 'v2.23.0'"), 'Built dist-gas/Code.gs must carry SCRIPT_VERSION v2.23.0');
console.log(`✓ Modular gas/ (${gasFiles.length} files) compiles cleanly to dist-gas/Code.gs`);

const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf-8');
assert(gitignore.includes('GEMINI.md'), '.gitignore must protect private GEMINI.md');
assert(gitignore.includes('.GEMINI.md'), '.gitignore must protect .GEMINI.md');
assert(gitignore.includes('dist-gas/'), '.gitignore must ignore generated dist-gas/ bundle');

const trackedGemini = execSync('git ls-files GEMINI.md .GEMINI.md AGENTS.md dist-gas', { cwd: ROOT, encoding: 'utf-8' }).trim();
assert.strictEqual(trackedGemini, '', `Private rulebook or dist-gas must NEVER be tracked by Git (found: ${trackedGemini})`);
console.log('✓ IP Protection verified: GEMINI.md and dist-gas/ are gitignored and untracked');

console.log('\n--- ALL v2.23.0 ARCHITECTURE & LINE-LIMIT GUARD TESTS PASSED ---');
