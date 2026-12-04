import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('--- Testing Enterprise Security & Vercel Configuration ---');

const requiredFiles = [
  '.gitignore',
  '.env.example',
  'vercel.json',
  'api/dashboard.js',
  'api/update.js',
  'vite.config.js'
];

requiredFiles.forEach(file => {
  const p = path.join(__dirname, '..', file);
  assert(fs.existsSync(p), `Missing required deployment file: ${file}`);
  console.log(`✓ ${file} physically exists`);
});

const gitignore = fs.readFileSync(path.join(__dirname, '..', '.gitignore'), 'utf-8');
assert(gitignore.includes('.env') && gitignore.includes('node_modules') && gitignore.includes('dist'),
  '.gitignore must protect .env, node_modules, and dist');
console.log('✓ .gitignore properly excludes .env and build directories');

const envExample = fs.readFileSync(path.join(__dirname, '..', '.env.example'), 'utf-8');
assert(envExample.includes('SPREADSHEET_ID=') && envExample.includes('GAS_API_URL=') && envExample.includes('DEFAULT_FORM_URL='),
  '.env.example must provide clear template for SPREADSHEET_ID, GAS_API_URL, and DEFAULT_FORM_URL');
assert(!envExample.includes('FORM_ID='), '.env.example must eliminate redundant FORM_ID');
assert(!envExample.includes('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'),
  '.env.example must not contain bulky fake examples');
console.log('✓ .env.example is clean, minimal, and consolidated to 3 canonical variables');

const { readGasBundle } = await import('./_sourceLoader.js');
const codeGs = readGasBundle();
assert(!codeGs.includes('[REDACTED_FORM_ID]'), 'Code.gs must not contain hardcoded FORM_ID');
assert(!codeGs.includes('[REDACTED_GAS_ID]'), 'Code.gs must not contain hardcoded deployment ID');
assert(codeGs.includes('getScriptProp_'), 'Code.gs must use getScriptProp_ for dynamic configuration');
assert(codeGs.includes('customIdParam'), 'Code.gs must accept spreadsheetId parameter');
assert(codeGs.includes('ensureSheetDimensions_'), 'Code.gs must provide ensureSheetDimensions_ to prevent dimension overflow');
assert(codeGs.includes('extractFormIdFromUrl_'), 'Code.gs must provide extractFormIdFromUrl_ to extract formId from URL');
console.log('✓ Code.gs has dimension protection, formId auto-extraction, and dynamically accepts spreadsheetId');

const vercelJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'vercel.json'), 'utf-8'));
assert(Array.isArray(vercelJson.headers) && vercelJson.headers.length > 0, 'vercel.json must define security headers');
assert(Array.isArray(vercelJson.rewrites) && vercelJson.rewrites.length >= 2, 'vercel.json must define /api rewrites');
console.log('✓ vercel.json contains security headers and API rewrites');

const viteConfig = fs.readFileSync(path.join(__dirname, '..', 'vite.config.js'), 'utf-8');
assert(viteConfig.includes('sourcemap: false'), 'vite.config.js must disable sourcemap in production');
assert(viteConfig.includes('loadEnv'), 'vite.config.js must use loadEnv to load .env dynamically');
assert(!viteConfig.includes('[REDACTED_GAS_ID]'),
  'vite.config.js must not contain hardcoded deployment ID');
assert(viteConfig.includes("'/api/dashboard'"), 'vite.config.js must define dev proxy for /api/dashboard');
console.log('✓ vite.config.js uses dynamic loadEnv and configures dev proxy with zero hardcoding');

const srcFiles = [
  'App.jsx',
  'shared/constants/crops.js',
  'shared/constants/districts22.js',
  'shared/components/EChartBox.jsx',
  'shared/components/SystemInfoModals.jsx',
  'shared/components/Tooltip.jsx',
  'modules/crops/CropsModule.jsx',
  'modules/crops/utils/dataset.js',
  'modules/crops/components/ChartsSection.jsx',
  'modules/crops/components/DataTableSection.jsx',
  'modules/crops/components/DistrictUpdateModal.jsx',
  'modules/crops/components/SourceAttributionModal.jsx'
];
srcFiles.forEach(f => {
  const content = fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf-8');
  assert(!content.includes('GAS_API_URL'), `${f} must not contain GAS_API_URL`);
  assert(!content.includes('[REDACTED_GAS_ID]'), `${f} must not contain secret deployment ID`);
  
  const commentMatch = content.match(/^\s*\/\/|^\s*\/\*|\*\//m);
  assert(!commentMatch, `${f} must not contain comment lines`);
});
console.log('✓ All src files have zero hardcoded secret URLs and zero comments');

console.log('\n--- ALL ENTERPRISE SECURITY & VERCEL TESTS PASSED ---');
