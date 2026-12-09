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
  'api/_envConfig.js',
  'api/agro.js',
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
const requiredEnvKeys = [
  'GAS_API_URL=',
  'DEFAULT_FORM_URL=',
  'SPREADSHEET_ID=',
  'OPEN_METEO_WEATHER_URL=',
  'OPEN_METEO_AIR_QUALITY_URL=',
  'OPEN_METEO_API_KEY=',
  'THAIWATER_DAM_API_URL=',
  'THAIWATER_WATERLEVEL_API_URL=',
  'THAIWATER_RAIN_24H_API_URL=',
  'RID_RESERVOIR_API_URL=',
  'GISTDA_PM25_API_URL=',
  'OAE_CATALOG_API_URL=',
  'ADMIN_CONTACT_NAME=',
  'ADMIN_CONTACT_PHONE='
];
requiredEnvKeys.forEach(key => {
  assert(envExample.includes(key), `.env.example must provide canonical template for ${key}`);
});
assert(!envExample.includes('FORM_ID='), '.env.example must eliminate redundant FORM_ID');
assert(!envExample.includes('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'),
  '.env.example must not contain bulky fake examples');
const readmeContent = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf-8');
const publicDocForbiddenUrls = [
  'https://api.open-meteo.com',
  'https://air-quality-api.open-meteo.com',
  'https://api-v3.thaiwater.net',
  'https://app.rid.go.th',
  'https://pm25.gistda.or.th',
  'https://catalog.oae.go.th'
];
for (const docInfo of [
  { name: '.env.example', text: envExample },
  { name: 'README.md', text: readmeContent }
]) {
  for (const domain of publicDocForbiddenUrls) {
    assert(!docInfo.text.includes(domain), `${docInfo.name} must use placeholders instead of exposing live API URL ${domain}`);
  }
  assert(!/\b0[689]\d-\d{3}-\d{4}\b/.test(docInfo.text), `${docInfo.name} must NOT expose personal mobile phone numbers`);
}
console.log('✓ .env.example and README.md use clean placeholders with zero live API URLs or personal phones');

const licensePath = path.join(__dirname, '..', 'LICENSE');
assert(fs.existsSync(licensePath), 'Repository root must contain formal LICENSE file (All Rights Reserved)');
const licenseText = fs.readFileSync(licensePath, 'utf-8');
assert(
  licenseText.includes('All Rights Reserved') && licenseText.includes('สงวนสิทธิ์ทุกประการ'),
  'LICENSE must explicitly declare All Rights Reserved in English and Thai'
);
const pkgJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'));
assert(pkgJson.private === true && pkgJson.license === 'UNLICENSED', 'package.json must set private: true and license: UNLICENSED');
assert(
  readmeContent.includes('All Rights Reserved') && readmeContent.includes('สงวนสิทธิ์ทุกประการ'),
  'README.md must clearly declare All Rights Reserved source-code copyright notice'
);
console.log('✓ Formal All Rights Reserved LICENSE, UNLICENSED package.json, and README copyright notice verified');

const { ENV_KEYS, requireEnv, getPublicApiRegistry } = await import('../api/_envConfig.js');
assert(ENV_KEYS.OPEN_METEO_WEATHER_URL === 'OPEN_METEO_WEATHER_URL', 'ENV_KEYS must export OPEN_METEO_WEATHER_URL');
assert.throws(
  () => requireEnv({}, 'OPEN_METEO_WEATHER_URL'),
  err => err && err.code === 'ENV_MISSING' && err.message.includes('OPEN_METEO_WEATHER_URL'),
  'requireEnv must throw ENV_MISSING when required env variable is absent'
);
assert.strictEqual(
  requireEnv({ OPEN_METEO_WEATHER_URL: ' https://example.test/forecast ' }, 'OPEN_METEO_WEATHER_URL'),
  'https://example.test/forecast',
  'requireEnv must return trimmed value when configured'
);
const mockReg = getPublicApiRegistry({
  THAIWATER_RAIN_24H_API_URL: 'https://example.test/rain24h',
  OAE_CATALOG_API_URL: 'https://example.test/oae'
});
assert.strictEqual(mockReg.thaiwaterRain24hUrl, 'https://example.test/rain24h', 'getPublicApiRegistry must resolve THAIWATER_RAIN_24H_API_URL');
assert.strictEqual(mockReg.oaeCatalogUrl, 'https://example.test/oae', 'getPublicApiRegistry must resolve OAE_CATALOG_API_URL');
console.log('✓ api/_envConfig.js strict requireEnv and public API registry unit-tested');

const forbiddenHardcodedDomains = [
  'https://api.open-meteo.com',
  'https://air-quality-api.open-meteo.com',
  'https://api-v3.thaiwater.net',
  'https://app.rid.go.th',
  'https://dataapi.moc.go.th',
  'https://air4thai.pcd.go.th',
  'https://pm25.gistda.or.th',
  'https://catalog.oae.go.th',
  'https://agriapi.nabc.go.th'
];
for (const apiFile of ['_envConfig.js', '_agroWater.js', '_agroMarket.js', 'agro.js', 'dashboard.js', 'update.js']) {
  const apiSrc = fs.readFileSync(path.join(__dirname, '..', 'api', apiFile), 'utf-8');
  for (const domain of forbiddenHardcodedDomains) {
    assert(!apiSrc.includes(domain), `api/${apiFile} must NOT hardcode external API URL ${domain} — read strictly from .env`);
  }
}
console.log('✓ Zero hardcoded external API URLs verified across all api/*.js files');

const { readGasBundle } = await import('./_sourceLoader.js');
const codeGs = readGasBundle();
const HARDCODED_GAS_ID_RE = /AKfycb[A-Za-z0-9_-]{25,}/;
const HARDCODED_FORM_ID_RE = /forms\/d\/(?!your-form-id)[A-Za-z0-9_-]{25,}/;
assert(!HARDCODED_FORM_ID_RE.test(codeGs), 'Code.gs must not contain hardcoded FORM_ID');
assert(!HARDCODED_GAS_ID_RE.test(codeGs), 'Code.gs must not contain hardcoded deployment ID');
assert(!/\b0[689]\d-\d{3}-\d{4}\b/.test(codeGs), 'Code.gs must not hardcode personal mobile phone numbers');
assert(codeGs.includes('getScriptProp_'), 'Code.gs must use getScriptProp_ for dynamic configuration');
assert(codeGs.includes('customIdParam'), 'Code.gs must accept spreadsheetId parameter');
assert(codeGs.includes('ensureSheetDimensions_'), 'Code.gs must provide ensureSheetDimensions_ to prevent dimension overflow');
assert(codeGs.includes('extractFormIdFromUrl_'), 'Code.gs must provide extractFormIdFromUrl_ to extract formId from URL');
console.log('✓ Code.gs has dimension protection, formId auto-extraction, and dynamically accepts spreadsheetId');

const vercelJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'vercel.json'), 'utf-8'));
assert(Array.isArray(vercelJson.headers) && vercelJson.headers.length >= 3, 'vercel.json must define security headers and cache-control headers for HTML and immutable assets');
const vercelHeadersText = JSON.stringify(vercelJson.headers);
assert(vercelHeadersText.includes('no-cache') && vercelHeadersText.includes('immutable'), 'vercel.json must disable stale HTML caching (no-cache) and enable immutable caching for hashed /assets/');
assert(Array.isArray(vercelJson.rewrites) && vercelJson.rewrites.length >= 4, 'vercel.json must define /api rewrites and SPA fallback rewrite');
const spaRewrite = vercelJson.rewrites.find(r => r.destination === '/index.html');
assert(spaRewrite && spaRewrite.source.includes('assets/'), 'vercel.json SPA fallback rewrite must exclude /assets/ so missing JS chunks never return text/html');
console.log('✓ vercel.json contains security headers, no-cache HTML / immutable assets headers, and safe SPA rewrites');

const viteConfig = fs.readFileSync(path.join(__dirname, '..', 'vite.config.js'), 'utf-8');
assert(viteConfig.includes("base: '/'"), "vite.config.js must use absolute root base: '/' so SPA sub-routes never break relative chunk imports");
assert(viteConfig.includes('sourcemap: false'), 'vite.config.js must disable sourcemap in production');
assert(viteConfig.includes('loadEnv'), 'vite.config.js must use loadEnv to load .env dynamically');
assert(!HARDCODED_GAS_ID_RE.test(viteConfig),
  'vite.config.js must not contain hardcoded deployment ID');
assert(viteConfig.includes("'/api/dashboard'"), 'vite.config.js must define dev proxy for /api/dashboard');
console.log('✓ vite.config.js uses dynamic loadEnv and configures dev proxy with zero hardcoding');

const srcFiles = [
  'App.jsx',
  'shared/constants/crops.js',
  'shared/constants/districts22.js',
  'shared/constants/pageAttribution.js',
  'shared/components/EChartBox.jsx',
  'shared/components/LicenseSpecBlock.jsx',
  'shared/components/RouteErrorBoundary.jsx',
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
  assert(!HARDCODED_GAS_ID_RE.test(content), `${f} must not contain secret deployment ID`);
  assert(!/\b0[689]\d-\d{3}-\d{4}\b/.test(content) && !/tel:0[689]\d{8}/.test(content), `${f} must not hardcode personal mobile phone numbers`);
  
  const commentMatch = content.match(/^\s*\/\/|^\s*\/\*|\*\//m);
  assert(!commentMatch, `${f} must not contain comment lines`);
});
console.log('✓ All src files have zero hardcoded secret URLs and zero comments');

console.log('\n--- ALL ENTERPRISE SECURITY & VERCEL TESTS PASSED ---');
