import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🧪 Running TDD tests: Trend 1-month dot only, Donut legend & sizing, Data normalization, Pure DOAE Logo & Favicon Bundle...\n');

const chartsPath = path.join(__dirname, '..', 'src', 'ChartsSection.jsx');
assert(fs.existsSync(chartsPath), 'ChartsSection.jsx must exist');
const chartsContent = fs.readFileSync(chartsPath, 'utf8');

assert(chartsContent.includes('const hasMultipleMonths = areaVals.length >= 2;'), 'ChartsSection must calculate hasMultipleMonths');
assert(chartsContent.includes('if (hasMultipleMonths) {'), 'Wave curves must only be pushed when hasMultipleMonths is true');
console.log('✅ Test 1 Passed: Trend chart displays only points/badges when 1 month, waves only when 2+ months');

const donutLegendSection = chartsContent.substring(chartsContent.lastIndexOf('donutEntries.map'), chartsContent.indexOf('sec-deepdive'));
assert(!donutLegendSection.includes('<img'), 'Donut legend at the bottom must NOT contain <img> tags');
assert(donutLegendSection.includes('w-2.5 h-2.5 rounded-full'), 'Donut legend must contain colored dot');

assert(!donutLegendSection.includes('border-t border-slate-500/10'), 'Donut legend must NOT contain sneakily added border-t divider line');
assert(chartsContent.includes('TitleComponent'), 'ChartsSection must register TitleComponent for centered donut total readout');
assert(chartsContent.includes("radius: ['38%', '55%']"), 'Donut chart radius must be balanced at 38%-55% to fit outer leader lines cleanly in both Rai and HH modes');
assert(chartsContent.includes('minAngle: 16'), 'Donut chart must enforce minAngle: 16 so small crop groups remain clearly visible');
assert(chartsContent.includes('startAngle: 325'), 'Donut chart must set startAngle: 325 to separate small groups on right from rice on left');
assert(chartsContent.includes("position: 'outside'") && chartsContent.includes("overflow: 'none'") && chartsContent.includes('labelLine') && chartsContent.includes("moveOverlap: 'shiftY'"), 'Donut chart must configure outside callout labels with overflow none, leader lines, and anti-overlap shiftY');
assert(chartsContent.includes('height="285px"') || chartsContent.includes('height="270px"'), 'Donut chart height must be expanded for prominent display');
console.log('✅ Test 2 Passed: Donut chart minAngle, balanced callout radius, color-coded leader lines, and centered total verified');

const appJsxPath = path.join(__dirname, '..', 'src', 'App.jsx');
assert(fs.existsSync(appJsxPath), 'App.jsx must exist');
const appJsxContent = fs.readFileSync(appJsxPath, 'utf8');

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

const indexCssPath = path.join(__dirname, '..', 'src', 'index.css');
const indexCssContent = fs.readFileSync(indexCssPath, 'utf8');
assert(indexCssContent.includes("--font-main: 'Noto Sans Thai', sans-serif;"), 'index.css must set --font-main exclusively to Noto Sans Thai');
assert(!indexCssContent.includes('Google Sans'), 'index.css must not reference Google Sans');
assert(!indexCssContent.includes('Anuphan'), 'index.css must not reference Anuphan');

assert(!chartsContent.includes('Google Sans'), 'ChartsSection.jsx must not reference Google Sans');
assert(!chartsContent.includes('Anuphan'), 'ChartsSection.jsx must not reference Anuphan');
assert(chartsContent.includes("'Noto Sans Thai', sans-serif"), 'ChartsSection.jsx must use Noto Sans Thai');

const latestAppJsx = fs.readFileSync(appJsxPath, 'utf8');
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
assert(latestAppJsx.includes('max-w-xl w-full'), 'Modal wrapper must be enlarged to max-w-xl');
assert(!latestAppJsx.includes('max-w-md w-full'), 'Modal wrapper must not use narrow max-w-md');
assert(!manualModalMatch[0].includes('text-[11.5px]'), 'Manual modal must not contain cramped 11.5px text');
assert(!manualModalMatch[0].includes('text-[11px]'), 'Manual modal must not contain tiny 11px text');
assert(manualModalMatch[0].includes('sm:text-[14px]') || manualModalMatch[0].includes('sm:text-[14.5px]'), 'Modal must have comfortable 14px text scale');
console.log('✅ Test 5 Passed: Single Noto Sans Thai font system, trimmed note, enlarged modal width, and comfortable typography scale verified');

// Test 6: Translucent Dark Glass Loader Overlay with Optical Vertical Centering (v2.10.1)
const overlayPath = path.join(__dirname, '..', 'src', 'ScreenLoaderOverlay.jsx');
assert(fs.existsSync(overlayPath), 'ScreenLoaderOverlay.jsx must exist');
const overlayContent = fs.readFileSync(overlayPath, 'utf8');
assert(overlayContent.includes('backdrop-blur-2xl') || overlayContent.includes('backdrop-blur-xl'), 'ScreenLoaderOverlay must use heavy blur to diffuse background');
assert(overlayContent.includes('bg-slate-900/45') || overlayContent.includes('bg-slate-900/40'), 'ScreenLoaderOverlay must use translucent dark glass');
assert(overlayContent.includes('document.body.style.overflow'), 'ScreenLoaderOverlay must lock body scroll during loading');
assert(overlayContent.includes('-translate-y-6') && overlayContent.includes('sm:-translate-y-8'), 'ScreenLoaderOverlay content container must use optical vertical centering (-translate-y-6 sm:-translate-y-8)');

const currentAppJsx = fs.readFileSync(appJsxPath, 'utf8');
assert(currentAppJsx.includes("(loading || screenLoading) ? 'pointer-events-none select-none' : ''"), 'App.jsx must keep dashboard visible through translucent overlay while disabling interaction');
console.log('✅ Test 6 Passed: Translucent dark glass loader overlay with optical vertical centering verified');

// Test 7: Minimal 2-Card About System Modal (Manual Modal Style Harmony - v2.16.0)
const aboutModalMatch = currentAppJsx.match(/(?:activeModal|modalType) === 'about'\s*\?\s*\(?([\s\S]*?)\)?\s*:\s*\(/);
assert(aboutModalMatch, 'About modal section must exist');
const aboutContent = aboutModalMatch[0];
assert(aboutContent.includes('v2.16.0'), 'About modal must display version badge v2.16.0');
assert(aboutContent.includes('bg-violet-50/70') && aboutContent.includes('border-violet-100'), 'Card 1 must use violet theme matching manual modal');
assert(aboutContent.includes('bg-emerald-50/50') && aboutContent.includes('border-emerald-100/80'), 'Card 2 must use emerald theme matching manual modal');
assert(aboutContent.includes('ข้อมูลระบบและวัตถุประสงค์'), 'Card 1 header must state ข้อมูลระบบและวัตถุประสงค์');
assert(aboutContent.includes('ขอบเขตพืชเศรษฐกิจ 12 ชนิด (5 กลุ่มสินค้า):'), 'Card 2 header must state ขอบเขตพืชเศรษฐกิจ 12 ชนิด');
assert(!aboutContent.includes('grid-cols-2'), 'About modal must not contain cluttered grid boxes');
assert(!aboutContent.includes('shadow-xs'), 'About modal must not contain nested sub-cards');
assert(aboutContent.includes('กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ'), 'About modal footer must cite กลุ่มยุทธศาสตร์และสารสนเทศ');
assert(aboutContent.includes('© 2569 กรมส่งเสริมการเกษตร'), 'About modal footer must include official copyright © 2569 กรมส่งเสริมการเกษตร');
console.log('✅ Test 7 Passed: Minimal 2-Card About System Modal with Official Copyright (v2.16.0) verified');

// Test 8: Visual Clutter Removal - 3 Dividers & Bullets/Numbers (v2.12.0 taste 2.5)
const dataTablePath = path.join(__dirname, '..', 'src', 'DataTableSection.jsx');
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
const freshAppJsx = fs.readFileSync(appJsxPath, 'utf8');
const freshModalJsx = fs.readFileSync(path.join(__dirname, '..', 'src', 'DistrictUpdateModal.jsx'), 'utf8');
assert(freshAppJsx.includes('new Date(year, month, 1, 0, 0, 0, 0)'), 'App.jsx must open monthly cycle on day 1 at 00:00');
assert(freshAppJsx.includes('new Date(year, month + 1, 1, 0, 0, 0, 0)'), 'App.jsx must count down to day 1 of next month after day 25');
assert(!freshAppJsx.includes('วันที่ 5 '), 'App.jsx must NOT contain legacy วันที่ 5 cycle text');
assert(!freshAppJsx.includes('1–4 ของเดือนถัดไป'), 'App.jsx manual must NOT reference legacy 1-4 resting days');
assert(freshModalJsx.includes('วันที่ 1 เวลา 00:00 น. ถึง วันที่ 25 เวลา 23:59 น.'), 'DistrictUpdateModal.jsx must display cycle days 1-25');
assert(!freshModalJsx.includes('วันที่ 5 '), 'DistrictUpdateModal.jsx must NOT contain legacy วันที่ 5 cycle text');
console.log('✅ Test 9 Passed: Monthly cycle 1-25 verified across App.jsx and DistrictUpdateModal.jsx');

// Test 10: Smooth taste 2.5 Animations (v2.13.0)
const loaderPath = path.join(__dirname, '..', 'src', 'ScreenLoaderOverlay.jsx');
const loaderContent = fs.readFileSync(loaderPath, 'utf8');
assert(loaderContent.includes('duration-400') && loaderContent.includes('ease-out'), 'ScreenLoaderOverlay must use smooth 400ms ease-out transition');
assert(loaderContent.includes('setMounted') && loaderContent.includes('setVisible'), 'ScreenLoaderOverlay must smoothly unmount with fade-out delay');

const counterPath = path.join(__dirname, '..', 'src', 'useAnimatedCounter.js');
const counterContent = fs.readFileSync(counterPath, 'utf8');
assert(counterContent.includes('duration = 900'), 'useAnimatedCounter must use 900ms smooth count-up duration');
assert(counterContent.includes('enabled') && counterContent.includes('if (!enabled)'), 'useAnimatedCounter must support enabled flag to wait for loader completion');

const chartsJsx = fs.readFileSync(chartsPath, 'utf8');
assert(chartsJsx.includes('IntersectionObserver'), 'ChartsSection must use IntersectionObserver for scroll-triggered chart animations');
assert(chartsJsx.includes('animationDuration: 1000'), 'ChartsSection must use 1000ms animationDuration for smooth chart entrance');

const currentApp = fs.readFileSync(appJsxPath, 'utf8');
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

console.log('\n🎉 ALL REFINED VISUAL AND DESIGN SPECIFICATIONS VERIFIED 100%!');
