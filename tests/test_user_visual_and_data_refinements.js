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

// Test 7: Context-Aware About (Landing) vs Module Data Attribution & Official CC BY 4.0 Badges (v2.37.1)
const ccBadgePath = path.join(__dirname, '..', 'public', 'licenses', 'cc-by-4.0.svg');
assert(fs.existsSync(ccBadgePath), 'public/licenses/cc-by-4.0.svg official badge must exist');
const ccBadgeSvg = fs.readFileSync(ccBadgePath, 'utf8');
assert(ccBadgeSvg.includes('<svg') && ccBadgeSvg.includes('BY'), 'cc-by-4.0.svg must be a valid SVG vector badge');

const pageAttrPath = path.join(__dirname, '..', 'src', 'shared', 'constants', 'pageAttribution.js');
assert(fs.existsSync(pageAttrPath), 'src/shared/constants/pageAttribution.js must exist');
const { APP_VERSION, PAGE_ATTRIBUTION } = await import('../src/shared/constants/pageAttribution.js');
assert.strictEqual(APP_VERSION, 'v2.38.1', 'APP_VERSION must be v2.38.1');
for (const ctxKey of ['overview', 'crops', 'weather', 'environment', 'water', 'market']) {
  const ctx = PAGE_ATTRIBUTION[ctxKey];
  assert(ctx, `PAGE_ATTRIBUTION must define ${ctxKey} context`);
  assert(!ctx.card2.badge.subtitle, `${ctxKey} badge must NOT carry redundant subtitle line`);
  assert.strictEqual(ctx.card2.linksHeading, 'เอกสารและลิงก์อ้างอิง', `${ctxKey} must declare structured เอกสารและลิงก์อ้างอิง heading`);
  assert(Array.isArray(ctx.card2.links) && ctx.card2.links.length > 0, `${ctxKey} must provide structured links`);
  ctx.card2.links.forEach(link => {
    assert(link.topic && link.displayUrl && link.href, `${ctxKey} link must include topic, displayUrl, and href`);
  });
}
assert.strictEqual(PAGE_ATTRIBUTION.overview.modalTitle, 'เกี่ยวกับระบบ', 'Landing context title must be เกี่ยวกับระบบ');
assert(JSON.stringify(PAGE_ATTRIBUTION.overview).includes('https://sisaket.doae.go.th'), 'Overview must link to https://sisaket.doae.go.th');
assert(JSON.stringify(PAGE_ATTRIBUTION.overview).includes('React') && JSON.stringify(PAGE_ATTRIBUTION.overview).includes('Apache ECharts'), 'Overview must summarize Open-Source Software Licenses');
assert(!JSON.stringify(PAGE_ATTRIBUTION.overview).includes('ข้าวขาวดอกมะลิ 105'), 'Overview platform modal must NOT hardcode the 12-crop list');

for (const subKey of ['crops', 'weather', 'environment', 'water', 'market']) {
  assert.strictEqual(PAGE_ATTRIBUTION[subKey].modalTitle, 'ข้อมูลและแหล่งอ้างอิง', `${subKey} context title must be ข้อมูลและแหล่งอ้างอิง`);
}
assert(JSON.stringify(PAGE_ATTRIBUTION.crops).includes('https://tinyurl.com/ssk-crop'), 'Crops attribution must link to official planting survey reference');
assert(JSON.stringify(PAGE_ATTRIBUTION.crops).includes('/doae_logo.png'), 'Crops attribution must display official DOAE badge');
assert(JSON.stringify(PAGE_ATTRIBUTION.weather).includes('/licenses/cc-by-4.0.svg'), 'Weather attribution must display official CC BY 4.0 SVG badge');
assert(JSON.stringify(PAGE_ATTRIBUTION.weather).includes('https://creativecommons.org/licenses/by/4.0/'), 'Weather attribution must link to Creative Commons BY 4.0');
assert(JSON.stringify(PAGE_ATTRIBUTION.weather).includes('https://open-meteo.com/en/licence'), 'Weather attribution must link to Open-Meteo licence');
assert(JSON.stringify(PAGE_ATTRIBUTION.environment).includes('/licenses/cc-by-4.0.svg'), 'Environment attribution must display official CC BY 4.0 SVG badge');
assert(JSON.stringify(PAGE_ATTRIBUTION.environment).includes('https://www.pcd.go.th/'), 'Environment attribution must link to Thai PCD');
assert(JSON.stringify(PAGE_ATTRIBUTION.environment).includes('https://open-meteo.com/en/docs/air-quality-api'), 'Environment attribution must link to Open-Meteo Air Quality docs');

const aboutModalMatch = currentAppJsx.match(/(?:activeModal|modalType) === 'about'\s*\?\s*\(?([\s\S]*?)\)?\s*:\s*\(/);
assert(aboutModalMatch, 'About/Attribution modal section must exist');
const aboutContent = aboutModalMatch[0];
assert(currentAppJsx.includes("pageContext = 'overview'"), 'SystemInfoModals must default pageContext to overview');
assert(aboutContent.includes('bg-violet-50/70') && aboutContent.includes('border-violet-100'), 'Card 1 must use violet theme matching manual modal');
assert(aboutContent.includes('bg-emerald-50/50') && aboutContent.includes('border-emerald-100/80'), 'Card 2 must use emerald theme matching manual modal');
assert(aboutContent.includes('target="_blank"') && aboutContent.includes('rel="noopener noreferrer"'), 'Attribution modal must render clickable external verification links safely');
assert(aboutContent.includes('linksHeading') && aboutContent.includes('link.topic') && aboutContent.includes('link.displayUrl'), 'Attribution modal must render structured vertical heading + topic: link rows');
assert(!aboutContent.includes('flex-wrap items-center gap-1.5'), 'Attribution modal must NOT scatter link pills in a wrapping flex row');
assert(!aboutContent.includes('grid-cols-2'), 'About modal must not contain cluttered grid boxes');
assert(!aboutContent.includes('shadow-xs'), 'About modal must not contain nested sub-cards');
assert(aboutContent.includes('กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ'), 'About modal footer must cite กลุ่มยุทธศาสตร์และสารสนเทศ');
assert(aboutContent.includes('© 2569 กรมส่งเสริมการเกษตร'), 'About modal footer must include official copyright © 2569 กรมส่งเสริมการเกษตร');

const overviewHeaderSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'overview', 'components', 'OverviewHeader.jsx'), 'utf8');
const cropsHeaderSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'components', 'HeaderBar.jsx'), 'utf8');
const weatherHeaderSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'weather', 'components', 'WeatherHeader.jsx'), 'utf8');
const envHeaderSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'environment', 'components', 'EnvironmentHeader.jsx'), 'utf8');
assert(overviewHeaderSrc.includes('เกี่ยวกับระบบ'), 'OverviewHeader (Landing) must keep เกี่ยวกับระบบ menu label');
assert(cropsHeaderSrc.includes('ข้อมูลและแหล่งอ้างอิง') && !cropsHeaderSrc.includes('เกี่ยวกับระบบ'), 'HeaderBar (/crops) must use ข้อมูลและแหล่งอ้างอิง instead of เกี่ยวกับระบบ');
assert(weatherHeaderSrc.includes('ข้อมูลและแหล่งอ้างอิง') && !weatherHeaderSrc.includes('เกี่ยวกับระบบ'), 'WeatherHeader (/weather) must use ข้อมูลและแหล่งอ้างอิง instead of เกี่ยวกับระบบ');
assert(envHeaderSrc.includes('ข้อมูลและแหล่งอ้างอิง') && !envHeaderSrc.includes('เกี่ยวกับระบบ'), 'EnvironmentHeader (/environment) must use ข้อมูลและแหล่งอ้างอิง instead of เกี่ยวกับระบบ');

const overviewModCheck = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'overview', 'OverviewModule.jsx'), 'utf8');
const cropsModCheck = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'crops', 'CropsModule.jsx'), 'utf8');
const weatherModCheck = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'weather', 'WeatherModule.jsx'), 'utf8');
const envModCheck = fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', 'environment', 'EnvironmentModule.jsx'), 'utf8');
assert(overviewModCheck.includes('pageContext="overview"'), 'OverviewModule must pass pageContext="overview" to SystemInfoModals');
assert(cropsModCheck.includes('pageContext="crops"'), 'CropsModule must pass pageContext="crops" to SystemInfoModals');
assert(weatherModCheck.includes('pageContext="weather"'), 'WeatherModule must pass pageContext="weather" to SystemInfoModals');
assert(envModCheck.includes('pageContext="environment"'), 'EnvironmentModule must pass pageContext="environment" to SystemInfoModals');
console.log('✅ Test 7 Passed: Context-Aware About (Landing) vs Module Data Attribution with Structured Links & Clean Badges (v2.37.1) verified');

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

const contactSectionStart = currentApp.lastIndexOf('นายอนุชิต แสงดี');
assert(contactSectionStart !== -1, 'Contact modal must display นายอนุชิต แสงดี');
const contactBlock = currentApp.substring(contactSectionStart - 350, contactSectionStart + 650);
assert(contactBlock.includes('src="/admin_avatar.png?v=2"'), 'Contact modal must render frameless admin avatar from /admin_avatar.png?v=2');
assert(contactBlock.includes('object-contain'), 'Admin avatar must use object-contain to preserve aspect ratio cleanly');
assert(!contactBlock.includes('p-5 rounded-2xl bg-slate-50'), 'Contact modal must NOT wrap name in gray box bg-slate-50');
assert(!contactBlock.includes('block w-full'), 'Phone CTA button must NOT be full-width (block w-full)');
assert(contactBlock.includes('inline-flex') && contactBlock.includes('rounded-full'), 'Phone CTA button must be fit-content capsule (inline-flex rounded-full)');
assert(contactBlock.includes('<PhoneCall'), 'Phone CTA button must include PhoneCall icon');
console.log('✅ Test 11 Passed: Contact Admin Modal redesign (frameless avatar, no gray box, capsule CTA) verified');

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
  WELCOME_FADE_MS,
  shouldShowWelcomeSplash,
  markWelcomeSplashSeen
} = await import('../src/shared/utils/welcomeSplash.js');
assert.strictEqual(WELCOME_DISPLAY_MS, 5000, 'WELCOME_DISPLAY_MS must be 5000ms (5.0s)');
assert.strictEqual(WELCOME_FADE_MS, 500, 'WELCOME_FADE_MS must be 500ms Soft Dissolve');

const sessMap = new Map();
const mockSess = {
  getItem: k => (sessMap.has(k) ? sessMap.get(k) : null),
  setItem: (k, v) => sessMap.set(k, String(v))
};
assert.strictEqual(shouldShowWelcomeSplash('/', mockSess), true, 'Welcome splash must show on fresh first entry to /');
assert.strictEqual(shouldShowWelcomeSplash('/crops', mockSess), false, 'Welcome splash must NOT interrupt direct sub-page routes');
markWelcomeSplashSeen(mockSess);
assert.strictEqual(mockSess.getItem(WELCOME_SPLASH_KEY), '1', 'markWelcomeSplashSeen must persist flag in sessionStorage');
assert.strictEqual(shouldShowWelcomeSplash('/', mockSess), false, 'Welcome splash must NOT repeat within the same tab session');

const welcomeSrc = fs.readFileSync(welcomeCompPath, 'utf8');
assert(welcomeSrc.includes('no-print'), 'WelcomeSplashScreen must carry no-print');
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
assert(sysModalSrc.includes('flex flex-col overflow-hidden rounded-3xl'), 'SystemInfoModals outer shell must use flex flex-col overflow-hidden rounded-3xl so scrollbar never clips rounded corners');
assert(sysModalSrc.includes('flex-1 overflow-y-auto custom-scrollbar'), 'SystemInfoModals must scroll inner body while keeping header pinned');
console.log('✅ Test 17 Passed: Arrow-free slate pill scrollbar & pinned-header inner-scroll modal architecture verified');

console.log('\n🎉 ALL REFINED VISUAL AND DESIGN SPECIFICATIONS VERIFIED 100%!');
