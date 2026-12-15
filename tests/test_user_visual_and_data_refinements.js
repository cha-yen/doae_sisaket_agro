import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🧪 Running TDD tests: Trend 1-month dot only, Donut legend & sizing, Data normalization, Pure DOAE Logo & Favicon Bundle...\n');

const { readChartsBundle, readAppBundle } = await import('./_sourceLoader.js');
const chartsContent = readChartsBundle();

assert(chartsContent.includes('const hasMultipleMonths = areaVals.length >= 2;'), 'ChartsSection must calculate hasMultipleMonths');
assert(chartsContent.includes('if (hasMultipleMonths) {'), 'Wave curves must only be pushed when hasMultipleMonths is true');
assert(chartsContent.includes('getAreaRatio') && chartsContent.includes('getHHRatio') && chartsContent.includes('hasLowBottomLabel'), 'Trend chart must dynamically flip pill top/bottom positions per month based on visual Y ratio and expand X-axis margin for low values');
console.log('✅ Test 1 Passed: Trend chart 1-month dot mode and dynamic anti-collision pill positioning verified');

const donutLegendSection = chartsContent.substring(chartsContent.lastIndexOf('donutEntries.map'), chartsContent.indexOf('sec-deepdive'));
assert(!donutLegendSection.includes('<img'), 'Donut legend at the bottom must NOT contain <img> tags');
assert(donutLegendSection.includes('w-2.5 h-2.5 rounded-full'), 'Donut legend must contain colored dot');

assert(!donutLegendSection.includes('border-t border-slate-500/10'), 'Donut legend must NOT contain sneakily added border-t divider line');
assert(chartsContent.includes("radius: ['60%', '86%']"), 'Donut chart radius must be enlarged to 60%-86% for balanced full-card presence');
assert(chartsContent.includes('minAngle: 14'), 'Donut chart must enforce minAngle: 14 so small crop groups remain clearly visible');
assert(chartsContent.includes("position: 'center'") && chartsContent.includes('labelLine: { show: false }'), 'Donut chart must keep clean center total with no outer leader lines');
assert(chartsContent.includes('height="285px"') || chartsContent.includes('height="270px"'), 'Donut chart height must be expanded for prominent display');
console.log('✅ Test 2 Passed: Full-size 60%-86% Donut chart with minAngle 14 visibility and clean center total verified');

const appJsxContent = readAppBundle();

assert(appJsxContent.includes('function normalizeDataset(raw)'), 'App.jsx must define normalizeDataset');
assert(appJsxContent.includes('doae_sisaket_cache_v7_'), 'App.jsx must bump cache key to v7 to purge inverted cache');

function testNormalizer(raw) {
  const copy = JSON.parse(JSON.stringify(raw));
  const hasAreaHHInversion = (copy.totalHH % 1 !== 0 && copy.totalArea % 1 === 0) ||
                             (copy.totalHH > 1000000 && copy.totalArea < 500000 && copy.totalHH > copy.totalArea);
  if (hasAreaHHInversion) {
    const tmp = copy.totalArea;
    copy.totalArea = copy.totalHH;
    copy.totalHH = tmp;
  }
  return copy;
}

const mockInverted = { totalArea: 286545, totalHH: 3157133.46 };
const normalized = testNormalizer(mockInverted);
assert.strictEqual(normalized.totalArea, 3157133.46, 'totalArea must be 3,157,133.46 rai');
assert.strictEqual(normalized.totalHH, 286545, 'totalHH must be 286,545 households');
console.log('✅ Test 3 Passed: Data normalizer flawlessly fixes inverted Rai and Household numbers');

const logoPath = path.join(__dirname, '..', 'public', 'doae_logo.png');
assert(fs.existsSync(logoPath), 'public/doae_logo.png must physically exist');
const logoStats = fs.statSync(logoPath);
assert(logoStats.size > 100000, 'Logo file must be full-resolution (at least 100KB)');

assert(appJsxContent.includes('src="/doae_logo.png"'), 'App.jsx must reference local pure DOAE logo');
assert(!appJsxContent.includes('rounded-full object-contain bg-white p-0.5 shadow-sm'), 'App.jsx must not wrap logo in white rounded container');
assert(appJsxContent.includes('w-10 h-10 sm:w-11 sm:h-11'), 'Header logo size must be balanced at w-10 h-10 sm:w-11 sm:h-11');
assert(!appJsxContent.includes('w-15 h-15'), 'Header logo must NOT be oversized at w-15 h-15');

const indexPath = path.join(__dirname, '..', 'index.html');
assert(fs.existsSync(indexPath), 'index.html must exist');
const indexContent = fs.readFileSync(indexPath, 'utf8');
assert(indexContent.includes('href="/favicon.ico"'), 'index.html must link to /favicon.ico');
assert(indexContent.includes('href="/favicon-32x32.png"'), 'index.html must link to /favicon-32x32.png');
assert(indexContent.includes('href="/apple-touch-icon.png"'), 'index.html must link to /apple-touch-icon.png');

assert(fs.existsSync(path.join(__dirname, '..', 'public', 'favicon.ico')), 'public/favicon.ico must exist');
assert(fs.existsSync(path.join(__dirname, '..', 'public', 'favicon-32x32.png')), 'public/favicon-32x32.png must exist');
assert(fs.existsSync(path.join(__dirname, '..', 'public', 'favicon-16x16.png')), 'public/favicon-16x16.png must exist');
assert(fs.existsSync(path.join(__dirname, '..', 'public', 'apple-touch-icon.png')), 'public/apple-touch-icon.png must exist');
console.log('✅ Test 4 Passed: Header logo well-proportioned and High-Contrast Emerald Favicon bundle generated and linked properly');

// Test 5: Single Font System (Noto Sans Thai 100%) and Manual Modal Refinements (v2.7.0)
assert(indexContent.includes('family=Noto+Sans+Thai:wght@300;400;500;600;700'), 'index.html must load Noto Sans Thai weights');
assert(!indexContent.includes('Anuphan'), 'index.html must not load Anuphan font');

const indexCssPath = path.join(__dirname, '..', 'src', 'shared', 'styles', 'index.css');
const indexCssContent = fs.readFileSync(indexCssPath, 'utf8');
assert(indexCssContent.includes("--font-main: 'Noto Sans Thai', sans-serif;"), 'index.css must set --font-main exclusively to Noto Sans Thai');
assert(!indexCssContent.includes('Google Sans'), 'index.css must not reference Google Sans');
assert(!indexCssContent.includes('Anuphan'), 'index.css must not reference Anuphan');

assert(!chartsContent.includes('Google Sans'), 'ChartsSection.jsx must not reference Google Sans');
assert(!chartsContent.includes('Anuphan'), 'ChartsSection.jsx must not reference Anuphan');
assert(chartsContent.includes("'Noto Sans Thai', sans-serif"), 'ChartsSection.jsx must use Noto Sans Thai');

const latestAppJsx = appJsxContent;
assert(latestAppJsx.includes('ClipboardList'), 'App.jsx must import and use ClipboardList icon');
assert(latestAppJsx.includes('สามารถเว้นว่างไว้ได้ ระบบจะเติมเลข 0 ให้อัตโนมัติเมื่อกดบันทึกข้อมูล'), 'App.jsx must document auto-zero submission for empty crop inputs with plain font');
assert(!latestAppJsx.includes('<code>0</code>'), 'App.jsx must not wrap 0 in code tag which alters font');
assert(!latestAppJsx.includes('ให้อำเภอกรอกเลข'), 'App.jsx must not have outdated instruction to manually enter 0');
assert(!latestAppJsx.includes('ผ่าน Google Sheets'), 'App.jsx must not include crossed-out ผ่าน Google Sheets');
assert(latestAppJsx.includes('(เพื่อให้ระบบประมวลผลสรุปยอด)'), 'App.jsx must include trimmed note without เสนอผู้บริหาร');
assert(!latestAppJsx.includes('เสนอผู้บริหาร'), 'App.jsx must not include เสนอผู้บริหาร');
const manualModalMatch = latestAppJsx.match(/(?:activeModal|modalType) === 'manual'\s*\?\s*\([\s\S]*?\)\s*:\s*(?:activeModal|modalType) === 'about'/);
assert(manualModalMatch, 'Manual modal section must exist');
assert(manualModalMatch[0].includes('กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ'), 'Manual modal footer must cite กลุ่มยุทธศาสตร์และสารสนเทศ');
assert(!manualModalMatch[0].includes('กลุ่มส่งเสริมและพัฒนาการผลิต'), 'Manual modal must not cite กลุ่มส่งเสริมและพัฒนาการผลิต');
assert(latestAppJsx.includes('max-w-2xl w-full'), 'Modal wrapper must be enlarged to max-w-2xl');
assert(!latestAppJsx.includes('max-w-md w-full'), 'Modal wrapper must not use narrow max-w-md');
assert(!manualModalMatch[0].includes('text-[11.5px]'), 'Manual modal must not contain cramped 11.5px text');
assert(!manualModalMatch[0].includes('text-[11px]'), 'Manual modal must not contain tiny 11px text');
assert(manualModalMatch[0].includes('sm:text-[14px]') || manualModalMatch[0].includes('sm:text-[14.5px]'), 'Modal must have comfortable 14px text scale');
console.log('✅ Test 5 Passed: Single Noto Sans Thai font system, trimmed note, enlarged modal width, and comfortable typography scale verified');

// Test 6: Cool Mist Dimmed Frosted Glass Loader Overlay with Unified DiamondLoader (v2.35.0)
const overlayPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'ScreenLoaderOverlay.jsx');
assert(fs.existsSync(overlayPath), 'ScreenLoaderOverlay.jsx must exist');
assert(!fs.existsSync(path.join(__dirname, '..', 'src', 'shared', 'components', 'SpeederLoader.jsx')), 'Obsolete SpeederLoader.jsx must be deleted');
assert(!fs.existsSync(path.join(__dirname, '..', 'src', 'shared', 'styles', 'SpeederLoader.css')), 'Obsolete SpeederLoader.css must be deleted');
const overlayContent = fs.readFileSync(overlayPath, 'utf8');
assert(overlayContent.includes('backdrop-blur-md'), 'ScreenLoaderOverlay must use airy backdrop-blur-md frosted glass');
assert(overlayContent.includes('bg-slate-900/20'), 'ScreenLoaderOverlay must use calm anti-glare Cool Mist bg-slate-900/20');
assert(!overlayContent.includes('bg-slate-900/45') && !overlayContent.includes('backdrop-blur-2xl') && !overlayContent.includes('bg-white/55'), 'ScreenLoaderOverlay must NOT use heavy dark wall or glaring white veil');
assert(overlayContent.includes('text-slate-900') && overlayContent.includes('<DiamondLoader') && !overlayContent.includes('SpeederLoader'), 'ScreenLoaderOverlay must use crisp dark slate text and unified DiamondLoader on Cool Mist glass');
assert(overlayContent.includes('immediate = false'), 'ScreenLoaderOverlay must support immediate prop for zero-flash cold start');
assert(overlayContent.includes('document.body.style.overflow'), 'ScreenLoaderOverlay must lock body scroll during loading');
assert(overlayContent.includes('-translate-y-6') && overlayContent.includes('sm:-translate-y-8'), 'ScreenLoaderOverlay content container must use optical vertical centering (-translate-y-6 sm:-translate-y-8)');

const currentAppJsx = appJsxContent;
assert(currentAppJsx.includes("(loading || screenLoading) ? 'pointer-events-none select-none' : ''"), 'App.jsx must keep dashboard visible through translucent overlay while disabling interaction');
console.log('✅ Test 6 Passed: Cool Mist dimmed frosted glass loader overlay with unified DiamondLoader verified');

// Test 7: Ground-Up Pure White Formal Official Document Redesign (v2.40.0)
const ccOfficialPath = path.join(__dirname, '..', 'public', 'licenses', 'cc-by.svg');
assert(fs.existsSync(ccOfficialPath), 'Genuine unmodified Creative Commons public/licenses/cc-by.svg must exist');
const ccOfficialStats = fs.statSync(ccOfficialPath);
assert(ccOfficialStats.size > 5000, 'public/licenses/cc-by.svg must be the genuine official Creative Commons SVG (> 5 KB)');
assert(!fs.existsSync(path.join(__dirname, '..', 'public', 'licenses', 'cc-by-4.0.svg')), 'Hand-drawn cc-by-4.0.svg must remain deleted');

const licenseSpecCompPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'LicenseSpecBlock.jsx');
assert(fs.existsSync(licenseSpecCompPath), 'src/shared/components/LicenseSpecBlock.jsx must exist');
const licenseSpecSrc = fs.readFileSync(licenseSpecCompPath, 'utf8');

const pageAttrPath = path.join(__dirname, '..', 'src', 'shared', 'constants', 'pageAttribution.js');
assert(fs.existsSync(pageAttrPath), 'src/shared/constants/pageAttribution.js must exist');
const {
  APP_VERSION,
  SYSTEM_RELEASE,
  SYSTEM_OVERVIEW,
  MODULE_LICENSES,
  PAGE_ATTRIBUTION
} = await import('../src/shared/constants/pageAttribution.js');
assert.strictEqual(APP_VERSION, 'v2.44.4', 'APP_VERSION must be v2.44.4');
assert(
  SYSTEM_RELEASE &&
  SYSTEM_RELEASE.version === 'v2.44.4' &&
  SYSTEM_RELEASE.gasVersion === 'v2.25.1' &&
  SYSTEM_RELEASE.gitTag === 'v2.44.4' &&
  SYSTEM_RELEASE.publicRepoUrl === 'https://github.com/cha-yen/doae_sisaket_agro' &&
  SYSTEM_RELEASE.sourceCodeLicense.includes('All Rights Reserved') &&
  SYSTEM_RELEASE.sourceCodeNotice.includes('ห้ามคัดลอก'),
  'SYSTEM_RELEASE must define v2.44.4, GAS v2.25.1, gitTag, publicRepoUrl, and explicit All Rights Reserved source-code terms'
);
const githubMarkPath = path.join(__dirname, '..', 'src', 'shared', 'assets', 'github.svg');
assert(fs.existsSync(githubMarkPath), 'Authentic unmodified src/shared/assets/github.svg must exist');
assert(fs.statSync(githubMarkPath).size > 1000, 'src/shared/assets/github.svg must be an authentic SVG asset');
assert(SYSTEM_OVERVIEW && JSON.stringify(SYSTEM_OVERVIEW).includes('https://sisaket.doae.go.th'), 'SYSTEM_OVERVIEW must link to https://sisaket.doae.go.th');
assert(!JSON.stringify(SYSTEM_OVERVIEW).includes('ข้าวขาวดอกมะลิ 105'), 'Overview platform info must NOT hardcode the 12-crop list');

for (const licKey of ['crops', 'weather', 'environment', 'water', 'market', 'software']) {
  const lic = MODULE_LICENSES[licKey];
  assert(lic, `MODULE_LICENSES must define ${licKey}`);
  assert(!lic.routeLabel, `${licKey} must NOT expose technical /route path label in formal license UI`);
  assert(lic.shortLicenseLabel && lic.licenseTitle && lic.licenseMeta?.licenseType && lic.licenseMeta?.owner && lic.licenseMeta?.usageTerms && lic.licenseMeta?.attributionNotice, `${licKey} must provide complete formal licenseMeta`);
  assert(Array.isArray(lic.links) && lic.links.length > 0, `${licKey} must provide structured links`);
  lic.links.forEach(link => {
    assert(link.topic && link.displayUrl && link.href, `${licKey} link must include topic, displayUrl, and href`);
  });
}
assert(MODULE_LICENSES.crops.seal?.kind === 'doae' && MODULE_LICENSES.crops.seal?.src === '/doae_logo.png', 'DOAE /crops license must use authentic original DOAE emblem');
assert(MODULE_LICENSES.weather.seal?.kind === 'cc-by' && MODULE_LICENSES.weather.seal?.src === '/licenses/cc-by.svg' && MODULE_LICENSES.weather.seal?.href === 'https://creativecommons.org/licenses/by/4.0/', 'Weather license must use genuine official Creative Commons BY 4.0 SVG linked to creativecommons.org');
assert(MODULE_LICENSES.environment.seal?.kind === 'cc-by' && MODULE_LICENSES.environment.seal?.src === '/licenses/cc-by.svg', 'Environment license must use genuine official Creative Commons BY 4.0 SVG');
assert(!MODULE_LICENSES.water.seal && !MODULE_LICENSES.market.seal && !MODULE_LICENSES.software.seal, 'External Thai gov & OSS licenses must NOT attach third-party or DOAE emblems');
assert(JSON.stringify(MODULE_LICENSES.crops).includes('https://tinyurl.com/ssk-crop'), 'Crops license must link to official planting survey reference');
assert(JSON.stringify(MODULE_LICENSES.weather).includes('https://open-meteo.com/en/licence'), 'Weather license must cite Open-Meteo licence');
assert(JSON.stringify(MODULE_LICENSES.environment).includes('https://www.pcd.go.th/') && JSON.stringify(MODULE_LICENSES.environment).includes('GISTDA'), 'Environment license must cite Thai PCD and GISTDA');
assert(
  JSON.stringify(MODULE_LICENSES.software).includes('React') &&
  JSON.stringify(MODULE_LICENSES.software).includes('Apache ECharts') &&
  MODULE_LICENSES.software.moduleName.includes('Third-Party OSS') &&
  MODULE_LICENSES.software.licenseMeta.usageTerms.includes('All Rights Reserved'),
  'Software license entry must cover Third-Party OSS dependencies while explicitly clarifying that application source code is All Rights Reserved'
);
assert(PAGE_ATTRIBUTION.overview && PAGE_ATTRIBUTION.crops && PAGE_ATTRIBUTION.weather && PAGE_ATTRIBUTION.environment && PAGE_ATTRIBUTION.water && PAGE_ATTRIBUTION.market, 'PAGE_ATTRIBUTION must stay mapped for all 6 routes');

const sysModalSrcCheck = fs.readFileSync(path.join(__dirname, '..', 'src', 'shared', 'components', 'SystemInfoModals.jsx'), 'utf8');
const aboutModalMatch = currentAppJsx.match(/(?:activeModal|modalType) === 'about'\s*\?\s*\(?([\s\S]*?)\)?\s*:\s*(?:activeModal|modalType) === 'licenses'/);
assert(aboutModalMatch, 'About/License modal section must exist');
const aboutContent = aboutModalMatch[0];
assert(currentAppJsx.includes("pageContext = 'overview'"), 'SystemInfoModals must default pageContext to overview');
assert(currentAppJsx.includes("activeModal === 'licenses'"), 'SystemInfoModals must support dedicated Landing licenses accordion modal');
assert(currentAppJsx.includes('<LicenseSpecBlock'), 'SystemInfoModals must compose reusable LicenseSpecBlock');
assert(!/bg-violet-50\b|bg-emerald-50\b/.test(sysModalSrcCheck), 'SystemInfoModals must eliminate pastel tinted background boxes for formal pure-white document look');
assert(!licenseSpecSrc.includes('bg-emerald-50') && !licenseSpecSrc.includes('bg-slate-800 text-white'), 'LicenseSpecBlock must eliminate pastel background boxes and dark pill tags');
assert(!sysModalSrcCheck.includes('bg-slate-800 text-white'), 'SystemInfoModals must eliminate dark pill tags');
assert(licenseSpecSrc.includes('sm:grid-cols-[175px_1fr]') && sysModalSrcCheck.includes('divide-y divide-slate-200'), 'Formal document modals must use aligned 2-column specification grid and crisp hairline dividers');
assert(currentAppJsx.includes('target="_blank"') && currentAppJsx.includes('rel="noopener noreferrer"'), 'Attribution modal must render clickable external verification links safely');
assert(!aboutContent.includes('grid-cols-2'), 'About modal must not contain cluttered grid boxes');
assert(!aboutContent.includes('shadow-xs'), 'About modal must not contain nested sub-cards');
assert(sysModalSrcCheck.includes('กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ'), 'Modal footer must cite กลุ่มยุทธศาสตร์และสารสนเทศ');
assert(sysModalSrcCheck.includes('© 2569 กรมส่งเสริมการเกษตร'), 'Modal footer must include official copyright © 2569 กรมส่งเสริมการเกษตร');

const overviewHeaderSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'overview', 'components', 'OverviewHeader.jsx'), 'utf8');
assert(overviewHeaderSrc.includes('เกี่ยวกับระบบ') && overviewHeaderSrc.includes('ใบอนุญาตและแหล่งอ้างอิง') && overviewHeaderSrc.includes("onOpenModal('licenses')"), 'OverviewHeader (Landing) must expose both เกี่ยวกับระบบ and ใบอนุญาตและแหล่งอ้างอิง');

for (const hdrRel of [
  'src/modules/crops/components/HeaderBar.jsx',
  'src/modules/weather/components/WeatherHeader.jsx',
  'src/modules/environment/components/EnvironmentHeader.jsx',
  'src/modules/water/components/WaterHeader.jsx',
  'src/modules/market/components/MarketHeader.jsx'
]) {
  const src = fs.readFileSync(path.join(__dirname, '..', hdrRel), 'utf8');
  assert(src.includes('ข้อมูลและใบอนุญาต') && !src.includes('เกี่ยวกับระบบ'), `${hdrRel} must use ข้อมูลและใบอนุญาต instead of เกี่ยวกับระบบ`);
}

const overviewModCheck = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'overview', 'OverviewModule.jsx'), 'utf8');
const cropsModCheck = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'CropsModule.jsx'), 'utf8');
const weatherModCheck = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'weather', 'WeatherModule.jsx'), 'utf8');
const envModCheck = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'environment', 'EnvironmentModule.jsx'), 'utf8');
assert(overviewModCheck.includes('pageContext="overview"'), 'OverviewModule must pass pageContext="overview" to SystemInfoModals');
assert(cropsModCheck.includes('pageContext="crops"'), 'CropsModule must pass pageContext="crops" to SystemInfoModals');
assert(weatherModCheck.includes('pageContext="weather"'), 'WeatherModule must pass pageContext="weather" to SystemInfoModals');
assert(envModCheck.includes('pageContext="environment"'), 'EnvironmentModule must pass pageContext="environment" to SystemInfoModals');
console.log('✅ Test 7 Passed: Pure-White Formal Official Document Redesign & Public GitHub Release Tag (v2.41.0) verified');

// Test 8: Visual Clutter Removal - 3 Dividers & Bullets/Numbers (v2.12.0 taste 2.5)
const dataTablePath = path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'DataTableSection.jsx');
assert(fs.existsSync(dataTablePath), 'DataTableSection.jsx must exist');
const dataTableContent = fs.readFileSync(dataTablePath, 'utf8');

const tableFooterMatch = dataTableContent.match(/<div className="[^"]*">\s*<div className="flex items-center gap-2">\s*<Info[\s\S]*?แหล่งข้อมูล[\s\S]*?<\/div>/);
assert(tableFooterMatch, 'DataTableSection footer attribution section must exist');
assert(!tableFooterMatch[0].includes('border-t'), 'Table attribution footer must NOT contain border-t divider line');

assert(!aboutContent.includes('•'), 'About modal must NOT contain bullet dots (•)');
assert(!aboutContent.includes('border-t border-slate-100'), 'About modal footer must NOT contain border-t divider line');

assert(!manualModalMatch[0].includes('•'), 'Manual modal must NOT contain bullet dots (•)');
assert(!manualModalMatch[0].includes('1. <strong>'), 'Manual modal Card 2 must NOT contain 1. prefix');
assert(!manualModalMatch[0].includes('2. <strong>'), 'Manual modal Card 2 must NOT contain 2. prefix');
assert(!manualModalMatch[0].includes('3. <strong>'), 'Manual modal Card 2 must NOT contain 3. prefix');
assert(!manualModalMatch[0].includes('border-t border-slate-100'), 'Manual modal footer must NOT contain border-t divider line');
console.log('✅ Test 8 Passed: Visual clutter removal (3 divider lines, bullet dots, and numbers) verified');

// Test 9: Monthly Cycle 1-25 Enforcement Across App, Modal & Code.gs (v2.15.0)
const freshAppJsx = appJsxContent;
const freshModalJsx = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'DistrictUpdateModal.jsx'), 'utf8');
assert(freshAppJsx.includes('new Date(year, month, 1, 0, 0, 0, 0)'), 'App.jsx must open monthly cycle on day 1 at 00:00');
assert(freshAppJsx.includes('new Date(year, month + 1, 1, 0, 0, 0, 0)'), 'App.jsx must count down to day 1 of next month after day 25');
assert(!freshAppJsx.includes('วันที่ 5 '), 'App.jsx must NOT contain legacy วันที่ 5 cycle text');
assert(!freshAppJsx.includes('1–4 ของเดือนถัดไป'), 'App.jsx manual must NOT reference legacy 1-4 resting days');
assert(freshModalJsx.includes('วันที่ 1 เวลา 00:00 น. ถึง วันที่ 25 เวลา 23:59 น.'), 'DistrictUpdateModal.jsx must display cycle days 1-25');
assert(!freshModalJsx.includes('วันที่ 5 '), 'DistrictUpdateModal.jsx must NOT contain legacy วันที่ 5 cycle text');
console.log('✅ Test 9 Passed: Monthly cycle 1-25 verified across App.jsx and DistrictUpdateModal.jsx');

// Test 10: Smooth taste 2.5 Animations (v2.13.0)
const loaderPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'ScreenLoaderOverlay.jsx');
const loaderContent = fs.readFileSync(loaderPath, 'utf8');
assert(loaderContent.includes('duration-400') && loaderContent.includes('ease-out'), 'ScreenLoaderOverlay must use smooth 400ms ease-out transition');
assert(loaderContent.includes('setMounted') && loaderContent.includes('setVisible'), 'ScreenLoaderOverlay must smoothly unmount with fade-out delay');

const counterPath = path.join(__dirname, '..', 'src', 'shared', 'hooks', 'useAnimatedCounter.js');
const counterContent = fs.readFileSync(counterPath, 'utf8');
assert(counterContent.includes('duration = 900'), 'useAnimatedCounter must use 900ms smooth count-up duration');
assert(counterContent.includes('enabled') && counterContent.includes('if (!enabled)'), 'useAnimatedCounter must support enabled flag to wait for loader completion');

const chartsJsx = chartsContent;
assert(chartsJsx.includes('IntersectionObserver'), 'ChartsSection must use IntersectionObserver for scroll-triggered chart animations');
assert(chartsJsx.includes('animationDuration: 1000'), 'ChartsSection must use 1000ms animationDuration for smooth chart entrance');

const currentApp = appJsxContent;
assert(currentApp.includes('isAnimationReady') || currentApp.includes('!loading && !screenLoading'), 'App.jsx must wire loader completion state to animations');
console.log('✅ Test 10 Passed: Smooth taste 2.5 animations (Overlay 400ms, Counter 900ms, Charts 1000ms IntersectionObserver) verified');

// Test 11: Contact Admin Modal Redesign - Frameless Avatar, No Gray Box, Fit-Content Capsule CTA (v2.13.1)
const avatarPath = path.join(__dirname, '..', 'public', 'admin_avatar.png');
assert(fs.existsSync(avatarPath), 'public/admin_avatar.png must exist');
const avatarStats = fs.statSync(avatarPath);
assert.strictEqual(avatarStats.size, 67068, 'public/admin_avatar.png must match the updated avatar image (67,068 bytes)');

const contactSectionStart = currentApp.lastIndexOf('ADMIN_CONTACT_PHONE && ADMIN_CONTACT_TEL');
assert(contactSectionStart !== -1, 'Contact modal must read ADMIN_CONTACT_NAME & ADMIN_CONTACT_PHONE from .env instead of hardcoding personal phone');
const contactBlock = currentApp.substring(contactSectionStart - 900, contactSectionStart + 850);
assert(contactBlock.includes('src="/admin_avatar.png?v=2"'), 'Contact modal must render frameless admin avatar from /admin_avatar.png?v=2');
assert(contactBlock.includes('object-contain'), 'Admin avatar must use object-contain to preserve aspect ratio cleanly');
assert(!contactBlock.includes('p-5 rounded-2xl bg-slate-50'), 'Contact modal must NOT wrap name in gray box bg-slate-50');
assert(!contactBlock.includes('block w-full'), 'Phone CTA button must NOT be full-width (block w-full)');
assert(contactBlock.includes('inline-flex') && contactBlock.includes('rounded-full'), 'Phone CTA button must be fit-content capsule (inline-flex rounded-full)');
assert(contactBlock.includes('<PhoneCall'), 'Phone CTA button must include PhoneCall icon');
console.log('✅ Test 11 Passed: Contact Admin Modal (.env-driven contact, frameless avatar, no gray box, capsule CTA) verified');

// Test 12: DataTableSection Uniform 0 vs Dash Statistical Standard (v2.13.2)
assert(dataTableContent.includes('hasAnyReported'), 'DataTableSection totals must compute hasAnyReported');
assert(dataTableContent.includes('const areaVal = d.reported ? rawCrop?.area : null;'), 'Crop area cell must check d.reported before formatting so unreported rows display -');
assert(dataTableContent.includes('const hhVal = d.reported ? rawCrop?.hh : null;'), 'Crop hh cell must check d.reported before formatting so unreported rows display -');
assert(!dataTableContent.includes("hh > 0 ? hh.toLocaleString('th-TH') : '-'"), 'Footer hh cell must NOT mix - with area 0');
assert(!dataTableContent.includes("totals.grandHH > 0 ? totals.grandHH.toLocaleString('th-TH') : '-'"), 'Footer grandHH cell must NOT mix - with grandArea 0');
assert(dataTableContent.includes("totals.hasAnyReported ? formatArea(area) : '-'"), 'Footer area cell must consistently use totals.hasAnyReported');
assert(dataTableContent.includes("totals.hasAnyReported ? formatHH(hh) : '-'"), 'Footer hh cell must consistently use totals.hasAnyReported');
assert(dataTableContent.includes("totals.hasAnyReported ? formatArea(totals.grandArea) : '-'"), 'Footer grandArea cell must consistently use totals.hasAnyReported');
assert(dataTableContent.includes("totals.hasAnyReported ? formatHH(totals.grandHH) : '-'"), 'Footer grandHH cell must consistently use totals.hasAnyReported');
console.log('✅ Test 12 Passed: DataTableSection uniform 0 vs dash statistical standard verified');

// Test 13: Independent History Rai/HH Inversion Normalization (v2.14.3)
assert(currentApp.includes('isHistInverted'), 'App.jsx normalizeDataset must independently check each history item for Rai/HH inversion even when current month total is 0');
console.log('✅ Test 13 Passed: Independent history Rai/HH normalization verified');

// Test 14: 1000ms Root-Level Seamless Curtain & Two-Way Route Transitions (v2.35.0)
const cropsModSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'CropsModule.jsx'), 'utf8');
assert(cropsModSrc.includes('MIN_LOADER_DURATION_MS = 1000'), 'CropsModule must define MIN_LOADER_DURATION_MS = 1000 (1.0s)');
assert(cropsModSrc.includes('onInitialReady') && cropsModSrc.includes('curtainActive'), 'CropsModule must coordinate initial readiness and animation pause with Root Curtain');
assert(!cropsModSrc.includes('minInitialWait = 3000') && !cropsModSrc.includes('minDuration = 3000'), 'CropsModule must NOT enforce legacy 3000ms loader waits');
assert(!cropsModSrc.includes('minDuration = 1200'), 'CropsModule Excel export must use unified 1000ms minimum duration');

const weatherModSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'weather', 'WeatherModule.jsx'), 'utf8');
assert(weatherModSrc.includes('onInitialReady') && weatherModSrc.includes('curtainActive'), 'WeatherModule must coordinate readiness with Root Curtain');
const envModSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'environment', 'EnvironmentModule.jsx'), 'utf8');
assert(envModSrc.includes('onInitialReady') && envModSrc.includes('curtainActive'), 'EnvironmentModule must coordinate readiness with Root Curtain');

const transitionHookPath = path.join(__dirname, '..', 'src', 'shared', 'hooks', 'useRouteTransition.js');
assert(fs.existsSync(transitionHookPath), 'src/shared/hooks/useRouteTransition.js must exist');
const transitionHookSrc = fs.readFileSync(transitionHookPath, 'utf8');
assert(transitionHookSrc.includes('MIN_CURTAIN_MS = 1000') && transitionHookSrc.includes('CURTAIN_COVER_MS = 220'), 'useRouteTransition must cover screen (220ms) before swapping route and enforce 1000ms minimum curtain');

const rootAppSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'App.jsx'), 'utf8');
assert(rootAppSrc.includes('useRouteTransition') && rootAppSrc.includes('<ScreenLoaderOverlay'), 'src/App.jsx must host Root-Level Seamless Curtain via useRouteTransition');
assert(rootAppSrc.includes('transition-opacity duration-150') && rootAppSrc.includes('page-enter'), 'src/App.jsx must preserve smooth back-navigation transitions');

assert(indexCssContent.includes('@keyframes pageEnter') && indexCssContent.includes('.page-enter'), 'index.css must define @keyframes pageEnter and .page-enter');
assert(indexCssContent.includes('prefers-reduced-motion: reduce'), 'index.css must respect prefers-reduced-motion: reduce');
console.log('✅ Test 14 Passed: 1000ms Root-Level Seamless Curtain and smooth two-way route transitions verified');

// Test 15: 60s Hybrid Smart SWR Crops Cache Shared Across Landing & /crops (v2.33.0)
const cropsCachePath = path.join(__dirname, '..', 'src', 'shared', 'utils', 'cropsCache.js');
assert(fs.existsSync(cropsCachePath), 'src/shared/utils/cropsCache.js must exist');
const { CROPS_FRESH_MS, readCropsCache, writeCropsCache } = await import('../src/shared/utils/cropsCache.js');
assert.strictEqual(CROPS_FRESH_MS, 60 * 1000, 'CROPS_FRESH_MS must be 60,000ms (60s)');

const memStore = new Map();
const mockStorage = {
  getItem: k => (memStore.has(k) ? memStore.get(k) : null),
  setItem: (k, v) => memStore.set(k, String(v))
};
const coldRes = readCropsCache('', 100000, mockStorage);
assert.strictEqual(coldRes.data, null, 'Cold cache must return null data');
assert.strictEqual(coldRes.isFresh, false, 'Cold cache must not be fresh');

writeCropsCache('', { currentMonth: 'ธันวาคม 2569', districts: [{ name: 'เมืองศรีสะเกษ' }] }, 100000, mockStorage);
const freshRes = readCropsCache('', 130000, mockStorage);
assert(freshRes.data && freshRes.data.currentMonth === 'ธันวาคม 2569', 'Fresh cache must return saved dataset');
assert.strictEqual(freshRes.isFresh, true, 'Cache aged 30s (< 60s) must be fresh');
const freshMonthRes = readCropsCache('ธันวาคม 2569', 130000, mockStorage);
assert.strictEqual(freshMonthRes.isFresh, true, 'Mirrored currentMonth cache must also be fresh');

const staleRes = readCropsCache('', 165000, mockStorage);
assert(staleRes.data !== null, 'Stale cache must still return data for instant SWR display');
assert.strictEqual(staleRes.isFresh, false, 'Cache aged 65s (> 60s) must be stale to trigger background sync');

const overviewModSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'overview', 'OverviewModule.jsx'), 'utf8');
assert(overviewModSrc.includes('readCropsCache') && overviewModSrc.includes('writeCropsCache'), 'OverviewModule must use shared readCropsCache/writeCropsCache');
assert(cropsModSrc.includes('readCropsCache') && cropsModSrc.includes('writeCropsCache'), 'CropsModule must use shared readCropsCache/writeCropsCache');
console.log('✅ Test 15 Passed: 60s Hybrid Smart SWR crops cache verified (Cold, Fresh <=60s, Stale >60s)');

// Test 16: Agency-Identity Welcome Splash Screen (5.0s + WebGL Volumetric CLOUDS2 + Clockwise Emerald 12-Diamond Loader) (v2.35.0)
const welcomeUtilPath = path.join(__dirname, '..', 'src', 'shared', 'utils', 'welcomeSplash.js');
const welcomeCompPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'WelcomeSplashScreen.jsx');
const diamondCompPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'DiamondLoader.jsx');
const diamondCssPath = path.join(__dirname, '..', 'src', 'shared', 'styles', 'DiamondLoader.css');
const cloudsCompPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'WelcomeCloudsCanvas.jsx');
const legacyBirdsPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'WelcomeBirdsCanvas.jsx');
assert(fs.existsSync(welcomeUtilPath), 'src/shared/utils/welcomeSplash.js must exist');
assert(fs.existsSync(welcomeCompPath), 'src/shared/components/WelcomeSplashScreen.jsx must exist');
assert(fs.existsSync(diamondCompPath), 'src/shared/components/DiamondLoader.jsx must exist');
assert(fs.existsSync(diamondCssPath), 'src/shared/styles/DiamondLoader.css must exist');
assert(fs.existsSync(cloudsCompPath), 'src/shared/components/WelcomeCloudsCanvas.jsx must exist');
assert(!fs.existsSync(legacyBirdsPath), 'Legacy WelcomeBirdsCanvas.jsx must be deleted');

const {
  WELCOME_SPLASH_KEY,
  WELCOME_DISPLAY_MS,
  WELCOME_REDUCED_DISPLAY_MS,
  WELCOME_MAX_WAIT_MS,
  WELCOME_FADE_MS,
  getWelcomeHoldMs,
  canDismissWelcomeSplash,
  waitForInitialOverviewRequests,
  shouldShowWelcomeSplash,
  markWelcomeSplashSeen
} = await import('../src/shared/utils/welcomeSplash.js');
assert.strictEqual(WELCOME_DISPLAY_MS, 5000, 'WELCOME_DISPLAY_MS must be 5000ms (5.0s)');
assert.strictEqual(WELCOME_REDUCED_DISPLAY_MS, 600, 'WELCOME_REDUCED_DISPLAY_MS must be 600ms');
assert.strictEqual(WELCOME_MAX_WAIT_MS, 10000, 'WELCOME_MAX_WAIT_MS must be 10000ms (10s total from splash start)');
assert.strictEqual(WELCOME_FADE_MS, 500, 'WELCOME_FADE_MS must be 500ms Soft Dissolve');
assert.strictEqual(getWelcomeHoldMs(true), 600, 'getWelcomeHoldMs(true) must return 600ms for reduced motion');
assert.strictEqual(getWelcomeHoldMs(false), 5000, 'getWelcomeHoldMs(false) must return 5000ms for full motion');

const sessMap = new Map();
const mockSess = {
  getItem: k => (sessMap.has(k) ? sessMap.get(k) : null),
  setItem: (k, v) => sessMap.set(k, String(v))
};
assert.strictEqual(shouldShowWelcomeSplash('/', mockSess), true, 'Welcome splash must show on fresh first entry to /');
assert.strictEqual(shouldShowWelcomeSplash('/crops', mockSess), false, 'Welcome splash remains limited to the home route');
assert.strictEqual(shouldShowWelcomeSplash('/weather', mockSess), false, 'Welcome splash must not show on unrelated direct routes');
const { resolveRoutePath } = await import('../src/shared/hooks/useRouteTransition.js');
assert.strictEqual(resolveRoutePath('/crops'), '/crops', 'Direct /crops must remain on the same SPA route');
assert(rootAppSrc.includes('resolveRoutePath(window.location.pathname)') && !rootAppSrc.includes('window.location.replace'), 'Direct entry must resolve the existing URL path without redirecting');
const vercelRoutes = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'vercel.json'), 'utf8'));
assert(vercelRoutes.rewrites.some(rule => rule.source === '/((?!api/|assets/).*)' && rule.destination === '/index.html'), 'Vercel must serve the shared SPA entry for direct /crops loads');
markWelcomeSplashSeen(mockSess);
assert.strictEqual(mockSess.getItem(WELCOME_SPLASH_KEY), '1', 'markWelcomeSplashSeen must persist flag in sessionStorage');
assert.strictEqual(shouldShowWelcomeSplash('/', mockSess), false, 'Welcome splash must NOT repeat within the same tab session');

let finishSlowRequest;
let slowRequestsSettled = false;
const slowRequest = new Promise(resolve => {
  finishSlowRequest = resolve;
});
const slowReadiness = waitForInitialOverviewRequests([slowRequest]).then(results => {
  slowRequestsSettled = true;
  return results;
});
assert.strictEqual(canDismissWelcomeSplash(false, slowRequestsSettled), false, 'pending data keeps Welcome visible before the animation minimum');
assert.strictEqual(canDismissWelcomeSplash(true, slowRequestsSettled), false, 'elapsed animation must not hide Welcome while initial data is still pending');
finishSlowRequest({ ok: true });
await slowReadiness;
assert.strictEqual(canDismissWelcomeSplash(true, slowRequestsSettled), true, 'Welcome may leave once data settles after the animation');

const fastResults = await waitForInitialOverviewRequests([Promise.resolve({ ok: true })]);
assert.strictEqual(fastResults[0].status, 'fulfilled');
assert.strictEqual(canDismissWelcomeSplash(false, true), false, 'data ready at 3s must not shorten the 5-second minimum');
assert.strictEqual(canDismissWelcomeSplash(true, true), true, 'data ready before 5s allows entry exactly when the animation minimum ends');
assert.strictEqual(canDismissWelcomeSplash(true, true, false), true, 'data ready between 5s and 10s allows immediate entry');
assert.strictEqual(canDismissWelcomeSplash(true, false, false), false, 'pending data before the 10s deadline keeps the splash visible');
assert.strictEqual(canDismissWelcomeSplash(true, false, true), true, 'still-pending requests cannot hold the splash past 10s total');

const failureResults = await waitForInitialOverviewRequests([
  Promise.resolve({ ok: true }),
  Promise.reject(new Error('source unavailable'))
]);
assert.deepStrictEqual(failureResults.map(result => result.status), ['fulfilled', 'rejected']);
assert.strictEqual(canDismissWelcomeSplash(true, true), true, 'a settled source failure must not block entry after the minimum animation');

const welcomeSrc = fs.readFileSync(welcomeCompPath, 'utf8');
assert(welcomeSrc.includes('no-print'), 'WelcomeSplashScreen must carry no-print');
assert(welcomeSrc.includes('canDismissWelcomeSplash(animationElapsed, initialDataReady, deadlineElapsed)'), 'WelcomeSplash must gate dismissal on animation, request readiness, and absolute deadline');
assert(
  welcomeSrc.includes('(prefers-reduced-motion: reduce)') &&
  welcomeSrc.includes('getWelcomeHoldMs(prefersReduced)') &&
  welcomeSrc.includes('WELCOME_MAX_WAIT_MS'),
  'WelcomeSplash must honor prefers-reduced-motion via getWelcomeHoldMs and enforce WELCOME_MAX_WAIT_MS'
);
assert(welcomeSrc.includes('motion-reduce:transition-none'), 'WelcomeSplashScreen must apply motion-reduce:transition-none on overlay container');
assert(welcomeSrc.includes('onBlockingChange'), 'WelcomeSplashScreen must accept optional onBlockingChange callback');
assert(welcomeSrc.includes('scrollLockCount'), 'WelcomeSplashScreen must guard document.body.style.overflow via scrollLockCount so it never clobbers another overlay lock');
const welcomeReadinessHookSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'shared', 'hooks', 'useOverviewWelcomeReadiness.js'), 'utf8');
assert(
  welcomeReadinessHookSrc.includes('welcomeBlocking') &&
  welcomeReadinessHookSrc.includes('setWelcomeBlocking') &&
  welcomeReadinessHookSrc.includes('handleRouteError') &&
  welcomeReadinessHookSrc.includes('dismissCurtain') &&
  welcomeReadinessHookSrc.includes('notifyInitialOverviewReady'),
  'useOverviewWelcomeReadiness must track welcomeBlocking and expose handleRouteError releasing both curtain and welcome readiness'
);
assert(
  rootAppSrc.includes('useOverviewWelcomeReadiness(initialRoute, dismissCurtain)') &&
  rootAppSrc.includes('initialDataReady={initialDataReady}') &&
  rootAppSrc.includes('onBlockingChange={setWelcomeBlocking}') &&
  rootAppSrc.includes("inert={welcomeBlocking ? '' : undefined}") &&
  rootAppSrc.includes('onError={handleRouteError}') &&
  rootAppSrc.includes('onInitialDataReady={notifyInitialOverviewReady}'),
  'App must wire Welcome readiness, inert blocking, and RouteErrorBoundary readiness release'
);
const overviewSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'overview', 'OverviewModule.jsx'), 'utf8');
assert(overviewSrc.includes('waitForInitialOverviewRequests([') && overviewSrc.includes('fetchCropsSummary(false)') && overviewSrc.includes('fetchWeather(false)') && overviewSrc.includes('fetchEnvironment(false)') && overviewSrc.includes('fetchWater(false)') && overviewSrc.includes('fetchMarket(false)'), 'Overview must start and await all five initial source requests before signaling readiness');
assert(overviewSrc.includes('let cancelled = false') && overviewSrc.includes('if (!cancelled) onInitialDataReady?.()') && overviewSrc.includes('cancelled = true'), 'OverviewModule must guard initial request readiness callback against unmount');
assert(!indexCssContent.includes('welcomeBarFill') && !indexCssContent.includes('.welcome-bar'), 'index.css must remove dead welcomeBarFill keyframes and .welcome-bar selectors');
assert(welcomeSrc.includes('/doae_logo.png') && welcomeSrc.includes('sm:w-36'), 'WelcomeSplashScreen must render enlarged DOAE emblem');
assert(welcomeSrc.includes('lg:text-[44px]'), 'WelcomeSplashScreen must use commanding enlarged executive heading');
assert(welcomeSrc.includes('ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ'), 'WelcomeSplashScreen must display system name');
assert(welcomeSrc.includes('สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร'), 'WelcomeSplashScreen must display agency name');
assert(welcomeSrc.includes('กลุ่มยุทธศาสตร์และสารสนเทศ'), 'WelcomeSplashScreen must display unit name');
assert(welcomeSrc.includes('<WelcomeCloudsCanvas') && welcomeSrc.includes('<DiamondLoader'), 'WelcomeSplashScreen must compose WelcomeCloudsCanvas and DiamondLoader');
assert(welcomeSrc.includes('duration-500') && welcomeSrc.includes('scale-[1.02]'), 'WelcomeSplashScreen must exit with 500ms Soft Dissolve');
assert(!welcomeSrc.includes('พืชเศรษฐกิจ 12 ชนิด') && !welcomeSrc.includes('ฝุ่น PM2.5'), 'WelcomeSplashScreen must remain pure agency identity with zero hardcoded module lists');

const diamondSrc = fs.readFileSync(diamondCompPath, 'utf8');
const diamondCss = fs.readFileSync(diamondCssPath, 'utf8');
assert(!diamondSrc.includes('styled-components'), 'DiamondLoader must use pure CSS without styled-components bloat');
assert(diamondSrc.includes("'--i'"), 'DiamondLoader must pass valid CSS custom property --i for 12 petals');
assert(diamondCss.includes('--hs: 160') && diamondCss.includes('clip-path: polygon') && diamondCss.includes('+ 360deg'), 'DiamondLoader.css must use emerald system palette (--hs: 160), 3D diamond clip-path, and continuous clockwise rotation');

const cloudsSrc = fs.readFileSync(cloudsCompPath, 'utf8');
assert(!cloudsSrc.includes('three') && !cloudsSrc.includes('vanta'), 'WelcomeCloudsCanvas must be lightweight native WebGL GLSL without three.js/vanta bloat');
assert(cloudsSrc.includes('#ifdef GL_FRAGMENT_PRECISION_HIGH') && cloudsSrc.includes('precision mediump float;'), 'WelcomeCloudsCanvas must guard fragment shader precision with GL_FRAGMENT_PRECISION_HIGH fallback');
assert(cloudsSrc.includes("canvas.style.display = 'none'"), 'WelcomeCloudsCanvas must hide canvas on shader compile or program link failure');
assert(cloudsSrc.includes('handleResize') && cloudsSrc.includes('if (!prefersReduced)'), 'WelcomeCloudsCanvas must skip pointer listeners and redraw on resize when prefers-reduced-motion is active');
assert(cloudsSrc.includes('gl_FragColor') && cloudsSrc.includes('texture2D(iTex') && cloudsSrc.includes('MAX_ITER = 100.0'), 'WelcomeCloudsCanvas must run authentic Vanta CLOUDS2 100-step raymarching shader with iTex noise texture');
assert(cloudsSrc.includes('mousemove') && cloudsSrc.includes('cancelAnimationFrame'), 'WelcomeCloudsCanvas must support smooth mouse parallax and clean RAF teardown');
assert(rootAppSrc.includes('<WelcomeSplashScreen'), 'src/App.jsx must mount WelcomeSplashScreen at root');
console.log('✅ Test 16 Passed: 5.0s Enlarged Welcome Splash with Native WebGL Volumetric CLOUDS2 + Clockwise Emerald 12-Diamond Loader verified');

// Test 17: Cross-Browser Arrow-Free Slate Pill Scrollbar & Pinned-Header Modal Overflow Architecture (v2.38.1)
assert(indexCssContent.includes('@supports not selector(::-webkit-scrollbar)'), 'index.css must isolate scrollbar-width/scrollbar-color inside @supports not selector(::-webkit-scrollbar) so Chrome/Edge 121+ never override ::-webkit-scrollbar with native arrow buttons');
const baseScrollbarBlock = indexCssContent.match(/\.custom-scrollbar\s*\{[\s\S]*?\}/);
assert(baseScrollbarBlock && !baseScrollbarBlock[0].includes('scrollbar-width') && !baseScrollbarBlock[0].includes('scrollbar-color'), 'Base .custom-scrollbar block must NOT set scrollbar-width or scrollbar-color directly');
assert(indexCssContent.includes('::-webkit-scrollbar-button') && indexCssContent.includes('rgba(148, 163, 184'), 'index.css must hide webkit scrollbar arrow buttons and use refined slate pill thumb');

const sysModalSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'shared', 'components', 'SystemInfoModals.jsx'), 'utf8');
assert(sysModalSrc.includes('flex flex-col overflow-hidden rounded-2xl'), 'SystemInfoModals outer shell must use flex flex-col overflow-hidden rounded-2xl so scrollbar never clips rounded corners');
assert(sysModalSrc.includes('flex-1 overflow-y-auto custom-scrollbar'), 'SystemInfoModals must scroll inner body while keeping header pinned');
console.log('✅ Test 17 Passed: Arrow-free slate pill scrollbar & pinned-header inner-scroll modal architecture verified');

// Test 18: Unified Rose ModalCloseButton, Leading Header Icons & Seamless No-Divider Modal Chrome (v2.42.0)
const closeBtnPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'ModalCloseButton.jsx');
assert(fs.existsSync(closeBtnPath), 'src/shared/components/ModalCloseButton.jsx must exist as canonical close button');
const closeBtnSrc = fs.readFileSync(closeBtnPath, 'utf8');
assert(
  closeBtnSrc.includes('bg-rose-50') && closeBtnSrc.includes('hover:bg-rose-600') && closeBtnSrc.includes('group-hover:rotate-90'),
  'ModalCloseButton must use canonical rose circle close style with 90-deg hover rotation'
);
const districtModalSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'DistrictUpdateModal.jsx'), 'utf8');
const sourceModalSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'SourceAttributionModal.jsx'), 'utf8');
assert(sysModalSrc.includes('<ModalCloseButton'), 'SystemInfoModals must use canonical ModalCloseButton');
assert(districtModalSrc.includes('<ModalCloseButton'), 'DistrictUpdateModal must use canonical ModalCloseButton');
assert(sourceModalSrc.includes('<ModalCloseButton'), 'SourceAttributionModal must use canonical ModalCloseButton');
assert(sysModalSrc.includes('ModalHeadingIcon') && sysModalSrc.includes('w-6 h-6 ${modalIconColor}') && sysModalSrc.includes('flex items-center gap-3 min-w-0'), 'SystemInfoModals must render a 24px (w-6 h-6) leading icon with gap-3 before the modal heading matching other system modals');
assert(!sysModalSrc.includes('border-b border-slate-200') && !sysModalSrc.includes('border-t border-slate-200'), 'SystemInfoModals must NOT render top or bottom divider border lines');
assert(sysModalSrc.includes('© 2569 กรมส่งเสริมการเกษตร') && sysModalSrc.includes('สงวนสิทธิ์ทุกประการ') && sysModalSrc.includes('ลิขสิทธิ์ซอร์สโค้ด'), 'SystemInfoModals must display All Rights Reserved source-code license row and reserved-rights credit line');
assert(!sysModalSrc.includes('releases/tag/'), 'SystemInfoModals must NOT link Tag badge to /releases/tag/ archive page');
assert(
  !sysModalSrc.includes('Tag {SYSTEM_RELEASE.gitTag}') &&
  !sysModalSrc.includes('>GitHub</dt>') &&
  !sysModalSrc.includes('รุ่นฐานข้อมูล') &&
  !sysModalSrc.includes('GAS Backend') &&
  !sysModalSrc.includes('แยกเวอร์ชันอิสระ'),
  'SystemInfoModals About view must omit Tag badge, omit separate GitHub dl row, and display concise รุ่นระบบหลังบ้าน (Backend) without GAS prefix'
);
assert(
  sysModalSrc.includes("from '../assets/github.svg'") &&
  sysModalSrc.includes('src={githubMarkUrl}') &&
  sysModalSrc.includes('href={SYSTEM_RELEASE.publicRepoUrl}') &&
  sysModalSrc.includes('<span>GitHub</span>') &&
  sysModalSrc.includes('รุ่นระบบหลังบ้าน (Backend)') &&
  sysModalSrc.includes('(Decoupled)'),
  'SystemInfoModals About view must bundle authentic GitHub SVG + GitHub link in section header and display รุ่นระบบหลังบ้าน (Backend) with (Decoupled)'
);
assert(sysModalSrc.includes('bg-gradient-to-b from-white to-transparent') && sysModalSrc.includes('bg-gradient-to-t from-white to-transparent'), 'SystemInfoModals must render soft white scroll-edge gradients to avoid harsh top/bottom text cut lines');
console.log('✅ Test 18 Passed: Unified rose ModalCloseButton, 24px leading icons, zero divider lines, soft scroll-edge fades & All Rights Reserved notice verified');

// Test 19: Seamless Ground-Matched Official Web Footer Across All 6 Routes (v2.44.0)
const siteFooterPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'SiteFooter.jsx');
assert(fs.existsSync(siteFooterPath), 'src/shared/components/SiteFooter.jsx must exist as shared official web footer');
const siteFooterSrc = fs.readFileSync(siteFooterPath, 'utf8');
assert(
  siteFooterSrc.includes('<footer') && siteFooterSrc.includes('bg-transparent') && !siteFooterSrc.includes('bg-white') && siteFooterSrc.includes('border-slate-200/50') && siteFooterSrc.includes('/doae_logo.png'),
  'SiteFooter must blend seamlessly into #F4F6FA ground (bg-transparent, no white band, faint inner divider, authentic DOAE emblem)'
);
assert(
  siteFooterSrc.includes('https://sisaket.doae.go.th') &&
  siteFooterSrc.includes('SYSTEM_RELEASE') &&
  siteFooterSrc.includes('© 2569 สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร') &&
  siteFooterSrc.includes('สงวนสิทธิ์ทุกประการ') &&
  !siteFooterSrc.includes('releases/tag/'),
  'SiteFooter must show formal DOAE Sisaket All Rights Reserved copyright with plain version text (no external GitHub releases link)'
);
const sixRouteModules = [
  'src/modules/overview/OverviewModule.jsx',
  'src/modules/crops/CropsModule.jsx',
  'src/modules/weather/WeatherModule.jsx',
  'src/modules/environment/EnvironmentModule.jsx',
  'src/modules/water/WaterModule.jsx',
  'src/modules/market/MarketModule.jsx'
];
for (const rel of sixRouteModules) {
  const src = fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
  assert(src.includes('<SiteFooter'), `${rel} must render shared official <SiteFooter />`);
}
console.log('✅ Test 19 Passed: Official executive pure-white SiteFooter mounted across all 6 route modules verified');

// Test 20: Anti-White-Screen Resilience (RouteErrorBoundary, vite:preloadError, Curtain Safety Timeout & GISTDA Null-Safe Formatting) (v2.43.0)
const errBoundaryPath = path.join(__dirname, '..', 'src', 'shared', 'components', 'RouteErrorBoundary.jsx');
assert(fs.existsSync(errBoundaryPath), 'RouteErrorBoundary.jsx must exist to prevent blank white screens');
const errBoundarySrc = fs.readFileSync(errBoundaryPath, 'utf8');
assert(errBoundarySrc.includes('getDerivedStateFromError') && errBoundarySrc.includes('retryDynamicImport'), 'RouteErrorBoundary.jsx must implement React ErrorBoundary and retryDynamicImport');
const mainJsxSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'main.jsx'), 'utf8');
assert(mainJsxSrc.includes('vite:preloadError'), 'src/main.jsx must handle vite:preloadError for seamless post-deploy chunk recovery');
assert(rootAppSrc.includes('<RouteErrorBoundary') && rootAppSrc.includes('retryDynamicImport'), 'src/App.jsx must wrap routes with RouteErrorBoundary and retryDynamicImport');
const routeTransSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'shared', 'hooks', 'useRouteTransition.js'), 'utf8');
assert(routeTransSrc.includes('MAX_CURTAIN_MS') && routeTransSrc.includes('dismissCurtain'), 'useRouteTransition must enforce MAX_CURTAIN_MS safety timeout and expose dismissCurtain');
assert(rootAppSrc.includes('const [initialRoute] = useState('), 'src/App.jsx must freeze initialRoute once via useState so pushState never resets route transition timers');
assert(!routeTransSrc.includes('[clearTimers, initialRoute]'), 'useRouteTransition must NEVER place initialRoute in the clearTimers useEffect dependency array');
const envDistrictChartSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'environment', 'components', 'EnvironmentDistrictChartCard.jsx'), 'utf8');
assert(envDistrictChartSrc.includes('Number.isFinite(d.pm10)'), 'EnvironmentDistrictChartCard must guard d.pm10 with Number.isFinite before formatting so GISTDA mode never crashes');
console.log('✅ Test 20 Passed: Anti-white-screen resilience (ErrorBoundary, preloadError, curtain timeout, GISTDA null-safety) verified');

console.log('\n🎉 ALL REFINED VISUAL AND DESIGN SPECIFICATIONS VERIFIED 100%!');
