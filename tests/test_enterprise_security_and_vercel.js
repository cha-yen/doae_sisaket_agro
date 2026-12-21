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
  'ADMIN_CONTACT_NAME=',
  'ADMIN_CONTACT_PHONE='
];
requiredEnvKeys.forEach(key => {
  assert(envExample.includes(key), `.env.example must provide canonical template for ${key}`);
});
for (const obsoleteKey of [
  'FORM_ID=',
  'OPEN_METEO_WEATHER_URL=',
  'OPEN_METEO_AIR_QUALITY_URL=',
  'THAIWATER_DAM_API_URL=',
  'RID_RESERVOIR_API_URL=',
  'GISTDA_PM25_API_URL=',
  'OAE_CATALOG_API_URL='
]) {
  assert(!envExample.includes(obsoleteKey), `.env.example must eliminate obsolete key ${obsoleteKey}`);
}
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

const { ENV_KEYS, requireEnv } = await import('../api/_envConfig.js');
assert(ENV_KEYS.GAS_API_URL === 'GAS_API_URL', 'ENV_KEYS must export GAS_API_URL');
assert(!ENV_KEYS.OPEN_METEO_WEATHER_URL, 'ENV_KEYS must not retain removed external API keys');
assert.throws(
  () => requireEnv({}, 'GAS_API_URL'),
  err => err && err.code === 'ENV_MISSING' && err.message.includes('GAS_API_URL'),
  'requireEnv must throw ENV_MISSING when required env variable is absent'
);
assert.strictEqual(
  requireEnv({ GAS_API_URL: ' https://example.test/gas ' }, 'GAS_API_URL'),
  'https://example.test/gas',
  'requireEnv must return trimmed value when configured'
);
console.log('✓ api/_envConfig.js strict requireEnv unit-tested');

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
for (const apiFile of ['_envConfig.js', 'dashboard.js', 'update.js']) {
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
assert(Array.isArray(vercelJson.headers) && vercelJson.headers.length >= 4, 'vercel.json must define security headers, cache-control headers, and /api/update no-store');
const vercelHeadersText = JSON.stringify(vercelJson.headers);
assert(vercelHeadersText.includes('no-cache') && vercelHeadersText.includes('immutable'), 'vercel.json must disable stale HTML caching (no-cache) and enable immutable caching for hashed /assets/');
const globalHeadersEntry = vercelJson.headers.find(h => h.source === '/(.*)');
assert(globalHeadersEntry && Array.isArray(globalHeadersEntry.headers), 'vercel.json must define global /(.*) security headers');
const globalHeaderMap = Object.fromEntries(globalHeadersEntry.headers.map(h => [h.key, h.value]));
assert(globalHeaderMap['Strict-Transport-Security']?.includes('max-age=31536000'), 'vercel.json must enforce HSTS');
assert(globalHeaderMap['Permissions-Policy']?.includes('camera=()'), 'vercel.json must define Permissions-Policy');
assert(globalHeaderMap['Cross-Origin-Opener-Policy'] === 'same-origin', 'vercel.json must define Cross-Origin-Opener-Policy');
const csp = globalHeaderMap['Content-Security-Policy'] || '';
assert(csp.includes("default-src 'self'") && csp.includes("script-src 'self'") && csp.includes("object-src 'none'") && csp.includes("base-uri 'self'") && csp.includes("frame-ancestors 'self'"), 'vercel.json must enforce strict Content-Security-Policy');
assert(csp.includes('https://fonts.googleapis.com') && csp.includes('https://fonts.gstatic.com') && csp.includes("'unsafe-inline'"), 'CSP must allow Google Fonts and ECharts/Tailwind inline styles without breaking UI');
const updateApiHeaderEntry = vercelJson.headers.find(h => h.source === '/api/update');
assert(updateApiHeaderEntry && JSON.stringify(updateApiHeaderEntry.headers).includes('no-store'), 'vercel.json must set Cache-Control no-store on /api/update');
assert(Array.isArray(vercelJson.rewrites) && vercelJson.rewrites.length === 3, 'vercel.json must define /api/dashboard, /api/update, and SPA fallback rewrite');
assert(!vercelJson.rewrites.some(r => r.source === '/api/agro'), 'vercel.json must NOT retain removed /api/agro rewrite');
const spaRewrite = vercelJson.rewrites.find(r => r.destination === '/index.html');
assert(spaRewrite && spaRewrite.source.includes('assets/'), 'vercel.json SPA fallback rewrite must exclude /assets/ so missing JS chunks never return text/html');
console.log('✓ vercel.json contains CSP, HSTS, Permissions-Policy, COOP, no-cache/immutable/no-store headers, and safe SPA rewrites');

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

for (const linkFile of [
  'modules/crops/components/HeaderBar.jsx',
  'modules/crops/components/DataTableSection.jsx',
  'modules/crops/components/SourceAttributionModal.jsx',
  'shared/components/LicenseSpecBlock.jsx',
  'shared/components/SiteFooter.jsx',
  'shared/components/SystemInfoModals.jsx'
]) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', linkFile), 'utf-8');
  assert(!/rel="noreferrer"/.test(src), `${linkFile} must use rel="noopener noreferrer" instead of bare rel="noreferrer"`);
}

const headerBarSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules/crops/components/HeaderBar.jsx'), 'utf-8');
assert(headerBarSrc.includes('sanitizeExternalHttpsUrl'), 'HeaderBar.jsx must validate external formUrl protocol via sanitizeExternalHttpsUrl');

const { sanitizeMonthPayload } = await import('../src/modules/crops/utils/exportExcel.js');
const excelSanitized = sanitizeMonthPayload('=SUM(A1:A2)', {
  districts: [{ name: '+EVIL', reported: false, crops: {} }]
});
assert.strictEqual(excelSanitized.monthName.startsWith("'="), true, 'exportExcel sanitizeMonthPayload must neutralize formula-leading monthName');
assert.strictEqual(excelSanitized.districts[0].name.startsWith("'+"), true, 'exportExcel sanitizeMonthPayload must neutralize formula-leading district name');

console.log('✓ All src files have zero hardcoded secret URLs, zero comments, safe external links, and Excel formula neutralization');

const robotsPath = path.join(__dirname, '..', 'public', 'robots.txt');
assert(fs.existsSync(robotsPath), 'public/robots.txt must exist to disallow crawler hits on /api/');
const robotsTxt = fs.readFileSync(robotsPath, 'utf-8');
assert(robotsTxt.includes('Disallow: /api/'), 'public/robots.txt must disallow /api/');
assert(robotsTxt.includes('Sitemap: https://doae-sisaket-agro.vercel.app/sitemap.xml'), 'public/robots.txt must declare canonical Sitemap URL');

const sitemapPath = path.join(__dirname, '..', 'public', 'sitemap.xml');
assert(fs.existsSync(sitemapPath), 'public/sitemap.xml must exist');
const sitemapXml = fs.readFileSync(sitemapPath, 'utf-8');
assert(sitemapXml.includes('<loc>https://doae-sisaket-agro.vercel.app/</loc>'), 'public/sitemap.xml must list production canonical URL');

const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf-8');
assert(indexHtml.includes('rel="canonical" href="https://doae-sisaket-agro.vercel.app/"'), 'index.html must declare canonical link URL');
assert(indexHtml.includes('name="description"'), 'index.html must include meta description');
assert(indexHtml.includes('name="theme-color"'), 'index.html must include meta theme-color');
assert(indexHtml.includes('property="og:title"') && indexHtml.includes('property="og:description"'), 'index.html must include Open Graph title and description');
assert(indexHtml.includes('rel="manifest" href="/site.webmanifest"'), 'index.html must link /site.webmanifest');

const manifestPath = path.join(__dirname, '..', 'public', 'site.webmanifest');
assert(fs.existsSync(manifestPath), 'public/site.webmanifest must exist');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
assert.strictEqual(manifest.theme_color, '#059669', 'site.webmanifest must set theme_color #059669');
assert(Array.isArray(manifest.icons) && manifest.icons.length >= 2, 'site.webmanifest must declare app icons');
manifest.icons.forEach(icon => {
  const iconFile = path.join(__dirname, '..', 'public', icon.src.replace(/^\//, ''));
  assert(fs.existsSync(iconFile), `Manifest icon missing in public/: ${icon.src}`);
});
console.log('✓ public/robots.txt (/api/ disallowed), public/site.webmanifest, and index.html metadata preview tags verified');

console.log('\n--- ALL ENTERPRISE SECURITY & VERCEL TESTS PASSED ---');
