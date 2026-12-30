import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTrendXAxis } from '../src/modules/crops/utils/trendChartAxis.js';
import { selectTrendHistory } from '../src/modules/crops/utils/trendChartHistory.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

const sourceAttributionSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/components/SourceAttributionModal.jsx'),
  'utf8'
);
assert.ok(
  sourceAttributionSrc.includes('<Tooltip'),
  'SourceAttributionModal uses <Tooltip in JSX'
);
assert.match(
  sourceAttributionSrc,
  /import\s+Tooltip\s+from\s+['"]\.\.\/\.\.\/\.\.\/shared\/components\/Tooltip\.jsx['"]/,
  'SourceAttributionModal must import Tooltip to prevent ReferenceError crash'
);

const districtModalSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/components/DistrictUpdateModal.jsx'),
  'utf8'
);
const backdropMatch = districtModalSrc.match(/return\s*\(\s*<div\s+onClick=\{([^}]+)\}/);
assert.ok(backdropMatch, 'DistrictUpdateModal backdrop div must have an onClick handler');
assert.equal(
  backdropMatch[1].trim(),
  'handleRequestClose',
  'DistrictUpdateModal backdrop click must invoke handleRequestClose so unsaved changes prompt exit confirmation'
);
assert.match(
  districtModalSrc,
  /try\s*\{[\s\S]*?await\s+onSave\(payload\)[\s\S]*?\}\s*catch[\s\S]*?setSubmitError\([\s\S]*?\}\s*finally\s*\{[\s\S]*?setIsSaving\(false\)/,
  'DistrictUpdateModal handleSubmit must wrap await onSave(payload) in try/catch/finally, preserve modal with inline error on failure, and reset isSaving in finally'
);
const submitBlockMatch = districtModalSrc.match(/const handleSubmit = async[\s\S]*?\n  \};/);
assert.ok(submitBlockMatch, 'DistrictUpdateModal must define async handleSubmit');
const submitBlock = submitBlockMatch[0];
const awaitIdx = submitBlock.indexOf('await onSave(payload)');
const closeIdx = submitBlock.indexOf('onClose()');
const catchIdx = submitBlock.lastIndexOf('catch (err)');
assert.ok(awaitIdx > 0 && closeIdx > awaitIdx && closeIdx < catchIdx, 'onClose() must only run inside try block after await onSave(payload) succeeds');
assert.match(
  districtModalSrc,
  /role="alert"[\s\S]*?\{submitError\}/,
  'DistrictUpdateModal must render inline alert for submitError'
);

const cropsModuleSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/CropsModule.jsx'),
  'utf8'
);
const saveBlockMatch = cropsModuleSrc.match(/const handleSaveDistrictData = async[\s\S]*?\n  \};/);
assert.ok(saveBlockMatch, 'CropsModule must define async handleSaveDistrictData');
const saveBlock = saveBlockMatch[0];
assert.match(
  saveBlock,
  /await\s+fetch\(['"]\/api\/update['"]/,
  'CropsModule handleSaveDistrictData must await fetch("/api/update", ...)'
);
assert.match(
  saveBlock,
  /withSuccessHandler\([\s\S]*?withFailureHandler\([\s\S]*?updateDistrictData\(payload\)/,
  'CropsModule handleSaveDistrictData must promisify GAS google.script.run updateDistrictData'
);
assert.match(
  saveBlock,
  /!resp\.ok/,
  'CropsModule handleSaveDistrictData must verify resp.ok'
);
assert.match(
  saveBlock,
  /status\s*===\s*['"]error['"]/,
  'CropsModule handleSaveDistrictData must check server error status in JSON response'
);
assert.match(
  saveBlock,
  /throw new Error\(/,
  'CropsModule handleSaveDistrictData must throw an Error on server failure instead of swallowing'
);
const fetchCallIdx = saveBlock.indexOf("fetch('/api/update'");
const cacheWriteIdx = saveBlock.indexOf('writeCropsCache(');
const setDataIdx = saveBlock.indexOf('setData(');
assert.ok(
  fetchCallIdx > -1 && setDataIdx > fetchCallIdx && cacheWriteIdx > fetchCallIdx,
  'CropsModule must await server confirmation before calling setData and writeCropsCache'
);
assert.match(
  saveBlock,
  /history:/,
  'CropsModule handleSaveDistrictData must upsert currentMonth entry inside updatedData.history'
);
assert.match(
  saveBlock,
  /reported:\s*true[\s\S]*?area:\s*payload\.totalArea[\s\S]*?hh:\s*payload\.totalHH[\s\S]*?crops:\s*payload\.crops/,
  'CropsModule history upsert must record { reported: true, area, hh, crops } for payload.district'
);

assert.match(
  cropsModuleSrc,
  /toastTimerRef/,
  'CropsModule must track toast timeout in a ref'
);
assert.match(
  cropsModuleSrc,
  /clearTimeout\(toastTimerRef\.current\)/,
  'CropsModule showToast must clear any prior toast timeout'
);
assert.match(
  cropsModuleSrc,
  /let\s+isMounted\s*=\s*true[\s\S]*?return\s*\(\)\s*=>\s*\{[\s\S]*?isMounted\s*=\s*false[\s\S]*?clearTimeout\(/,
  'CropsModule initial fetch useEffect must guard against unmount and clear loader timeout'
);

const filteredHistory = selectTrendHistory([
  {
    month: 'ตุลาคม 2569',
    reportedDistricts: 10,
    area: 5000,
    hh: 500,
    districts: { 'ขุขันธ์': { reported: true, area: 300, hh: 30 } }
  },
  {
    month: 'พฤศจิกายน 2569',
    reportedDistricts: 10,
    area: 5200,
    hh: 520,
    districts: { 'ขุขันธ์': { reported: false, area: 0, hh: 0 } }
  },
  {
    month: 'ธันวาคม 2569',
    reportedDistricts: 10,
    area: 5500,
    hh: 550,
    districts: { 'ขุขันธ์': { reported: true, area: 400, hh: 40 } }
  }
], 'ขุขันธ์');
assert.deepEqual(
  filteredHistory.map(h => [h.month, h.xPosition]),
  [['ตุลาคม 2569', 0], ['ธันวาคม 2569', 2]],
  'selectTrendHistory must omit single-district reported:false months while preserving calendar gap'
);

const trendCardSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/components/TrendChartCard.jsx'),
  'utf8'
);
assert.match(
  trendCardSrc,
  /selectTrendHistory\(data\?\.history,\s*selectedDistrict\)/,
  'TrendChartCard must pass selectedDistrict into selectTrendHistory'
);
assert.ok(
  trendCardSrc.includes('cumulativeSeries.labels.length === 0') &&
  trendCardSrc.includes('ยังไม่มีข้อมูลการรายงานสำหรับแสดงแนวโน้ม'),
  'TrendChartCard must render clean empty-state notice when no trend months exist'
);
assert.ok(
  !trendCardSrc.includes('if (vals.length === 1)'),
  'TrendChartCard must remove unreachable vals.length === 1 branch in buildWaveCurveData'
);
assert.ok(
  !trendCardSrc.includes('rawDiffArea') && !trendCardSrc.includes('rawDiffHH'),
  'TrendChartCard must remove unused diff computation'
);

const axes = createTrendXAxis(['ตุลาคม 2569', 'พฤศจิกายน 2569'], [0, 1], '#1e293b');
assert.equal(axes[0].axisLabel.hideOverlap, true, 'createTrendXAxis must enable hideOverlap: true');

const systemInfoModalSrc = fs.readFileSync(
  path.join(ROOT, 'src/shared/components/SystemInfoModals.jsx'),
  'utf8'
);
assert.ok(
  systemInfoModalSrc.includes("e.key === 'Escape'") &&
  systemInfoModalSrc.includes('role="dialog"') &&
  systemInfoModalSrc.includes('aria-modal="true"') &&
  systemInfoModalSrc.includes('aria-labelledby="system-info-modal-title"'),
  'SystemInfoModals must support Escape-key close and accessible dialog ARIA attributes'
);
assert.ok(
  sourceAttributionSrc.includes("e.key === 'Escape'") &&
  sourceAttributionSrc.includes('role="dialog"') &&
  sourceAttributionSrc.includes('aria-modal="true"') &&
  sourceAttributionSrc.includes('aria-labelledby="source-attribution-modal-title"'),
  'SourceAttributionModal must support Escape-key close and accessible dialog ARIA attributes'
);

const routeErrBoundarySrc = fs.readFileSync(
  path.join(ROOT, 'src/shared/components/RouteErrorBoundary.jsx'),
  'utf8'
);
assert.ok(
  routeErrBoundarySrc.includes('role="alert"') && routeErrBoundarySrc.includes('aria-live="assertive"'),
  'RouteErrorBoundary fallback card must declare role="alert" and aria-live="assertive"'
);

assert.ok(
  districtModalSrc.includes("e.key === 'Escape'") &&
  districtModalSrc.includes('role="dialog"') &&
  districtModalSrc.includes('aria-modal="true"') &&
  districtModalSrc.includes('aria-labelledby="district-update-modal-title"'),
  'DistrictUpdateModal must support draft-safe Escape close and accessible dialog ARIA attributes'
);

const headerBarSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/components/HeaderBar.jsx'),
  'utf8'
);
assert.ok(
  headerBarSrc.includes("aria-expanded={openDropdown === 'month'}") &&
  headerBarSrc.includes("aria-expanded={openDropdown === 'district'}") &&
  headerBarSrc.includes("aria-expanded={openDropdown === 'more'}") &&
  headerBarSrc.includes('aria-haspopup="menu"'),
  'HeaderBar dropdown triggers must expose aria-expanded and aria-haspopup attributes'
);
assert.ok(
  headerBarSrc.includes('role="listbox"') &&
  headerBarSrc.includes('role="option"') &&
  headerBarSrc.includes('aria-selected={active}') &&
  headerBarSrc.includes("aria-selected={selectedDistrict === 'ALL'}") &&
  headerBarSrc.includes('role="menu"') &&
  headerBarSrc.includes('role="menuitem"'),
  'HeaderBar popups must expose semantic listbox/option/aria-selected and menu/menuitem ARIA roles'
);
assert.ok(
  cropsModuleSrc.includes('role="status"') && cropsModuleSrc.includes('aria-live="polite"'),
  'CropsModule toast banner must declare role="status" and aria-live="polite"'
);

const dataTableSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/components/DataTableSection.jsx'),
  'utf8'
);
assert.ok(
  dataTableSrc.includes("e.key === 'Escape'") &&
  dataTableSrc.includes('aria-label="ค้นหาชื่ออำเภอ"') &&
  dataTableSrc.includes("aria-expanded={openDropdown === 'group'}") &&
  dataTableSrc.includes("aria-expanded={openDropdown === 'sort'}"),
  'DataTableSection must support Escape-key dropdown close, search aria-label, and dropdown aria-expanded'
);
assert.ok(
  dataTableSrc.includes('role="listbox"') &&
  dataTableSrc.includes('aria-label="กรองตามกลุ่มสินค้า"') &&
  dataTableSrc.includes('aria-label="เรียงลำดับตาราง"') &&
  dataTableSrc.includes('role="option"') &&
  dataTableSrc.includes('aria-selected={isSel}'),
  'DataTableSection group and sort popups must expose semantic listbox, option, and aria-selected ARIA roles'
);

const kpiTimelineSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/components/KpiAndTimelineSection.jsx'),
  'utf8'
);
assert.ok(
  kpiTimelineSrc.includes('aria-expanded={isTimelineExpanded}') &&
  kpiTimelineSrc.includes('aria-controls="district-timeline-grid"') &&
  kpiTimelineSrc.includes('id="district-timeline-grid"'),
  'KpiAndTimelineSection timeline toggle must wire aria-expanded and aria-controls to district-timeline-grid'
);

const deepDiveSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/components/DeepDiveChartCard.jsx'),
  'utf8'
);
assert.ok(
  deepDiveSrc.includes("e.key === 'Escape'") &&
  deepDiveSrc.includes('aria-expanded={cropDropdownOpen}') &&
  deepDiveSrc.includes('aria-haspopup="listbox"'),
  'DeepDiveChartCard dropdown must support Escape close and ARIA expanded/haspopup attributes'
);
assert.ok(
  deepDiveSrc.includes('role="listbox"') &&
  deepDiveSrc.includes('aria-label="เลือกชนิดพืช"') &&
  deepDiveSrc.includes('role="option"') &&
  deepDiveSrc.includes('aria-selected={isSel}'),
  'DeepDiveChartCard popup must expose semantic listbox, option, and aria-selected ARIA roles'
);

const comparisonSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/components/ComparisonChartCard.jsx'),
  'utf8'
);
assert.ok(
  comparisonSrc.includes("e.key === 'Escape'") &&
  comparisonSrc.includes('aria-expanded={cmpCropDropdownOpen}') &&
  comparisonSrc.includes('aria-haspopup="listbox"'),
  'ComparisonChartCard dropdown must support Escape close and ARIA expanded/haspopup attributes'
);
assert.ok(
  comparisonSrc.includes('role="listbox"') &&
  comparisonSrc.includes('aria-label="เลือกขอบเขตพืชเปรียบเทียบ"') &&
  comparisonSrc.includes('role="option"') &&
  comparisonSrc.includes("aria-selected={activeCmpScope === 'ALL'}") &&
  comparisonSrc.includes('aria-selected={isSel}'),
  'ComparisonChartCard popup must expose semantic listbox, option, and aria-selected ARIA roles'
);

const overviewGridSrc = fs.readFileSync(
  path.join(ROOT, 'src/modules/crops/components/OverviewChartsGrid.jsx'),
  'utf8'
);
assert.ok(
  trendCardSrc.includes('role="group"') &&
  trendCardSrc.includes("aria-pressed={trendMetric === 'all'}") &&
  trendCardSrc.includes("aria-pressed={trendMetric === 'area'}") &&
  trendCardSrc.includes("aria-pressed={trendMetric === 'hh'}"),
  'TrendChartCard metric toggle buttons must expose role="group" and aria-pressed'
);
assert.ok(
  overviewGridSrc.includes('role="group"') &&
  overviewGridSrc.includes('type="button"') &&
  overviewGridSrc.includes("aria-pressed={donutMetric === 'area'}") &&
  overviewGridSrc.includes("aria-pressed={donutMetric === 'hh'}"),
  'OverviewChartsGrid donut metric toggles must declare type="button", role="group", and aria-pressed'
);
assert.ok(
  comparisonSrc.includes('role="group"') &&
  comparisonSrc.includes("aria-pressed={cmpMetric === 'area'}") &&
  comparisonSrc.includes("aria-pressed={cmpMetric === 'farmers'}"),
  'ComparisonChartCard metric toggle buttons must expose role="group" and aria-pressed'
);

const { lockBodyScroll, unlockBodyScroll } = await import('../src/shared/hooks/useBodyScrollLock.js');
const mockBody = { dataset: {}, style: { overflow: 'auto' } };
lockBodyScroll(mockBody);
assert.equal(mockBody.style.overflow, 'hidden');
assert.equal(mockBody.dataset.scrollLockCount, '1');
lockBodyScroll(mockBody);
assert.equal(mockBody.dataset.scrollLockCount, '2');
unlockBodyScroll(mockBody);
assert.equal(mockBody.style.overflow, 'hidden', 'Nested lock must keep overflow hidden until last unlock');
assert.equal(mockBody.dataset.scrollLockCount, '1');
unlockBodyScroll(mockBody);
assert.equal(mockBody.style.overflow, 'auto', 'Final unlock must restore original body overflow');
assert.equal(mockBody.dataset.scrollLockCount, undefined);

const screenLoaderSrc = fs.readFileSync(
  path.join(ROOT, 'src/shared/components/ScreenLoaderOverlay.jsx'),
  'utf8'
);
for (const [label, src] of [
  ['SystemInfoModals', systemInfoModalSrc],
  ['SourceAttributionModal', sourceAttributionSrc],
  ['DistrictUpdateModal', districtModalSrc],
  ['ScreenLoaderOverlay', screenLoaderSrc]
]) {
  assert.ok(src.includes('useBodyScrollLock'), `${label} must lock background scroll via useBodyScrollLock`);
}

for (const [label, src] of [
  ['SystemInfoModals', systemInfoModalSrc],
  ['SourceAttributionModal', sourceAttributionSrc],
  ['DistrictUpdateModal', districtModalSrc]
]) {
  assert.ok(
    src.includes('tabIndex={-1}') && src.includes('preventScroll: true'),
    `${label} must programmatically focus its dialog container with preventScroll: true on open`
  );
}

assert.ok(
  cropsModuleSrc.includes('fetchSeqRef') &&
  cropsModuleSrc.includes('fetchAbortRef') &&
  cropsModuleSrc.includes('new AbortController()') &&
  cropsModuleSrc.includes('signal: controller.signal'),
  'CropsModule fetchData must guard against stale month-switch races via AbortController and request sequence counter'
);

const animatedCounterSrc = fs.readFileSync(
  path.join(ROOT, 'src/shared/hooks/useAnimatedCounter.js'),
  'utf8'
);
assert.ok(
  animatedCounterSrc.includes('prefers-reduced-motion: reduce') &&
  animatedCounterSrc.includes('Number.isFinite'),
  'useAnimatedCounter must respect prefers-reduced-motion: reduce and guard non-finite targets'
);

const tooltipSrc = fs.readFileSync(
  path.join(ROOT, 'src/shared/components/Tooltip.jsx'),
  'utf8'
);
assert.ok(
  tooltipSrc.includes("e.key === 'Escape'") && tooltipSrc.includes('setVisible(false)'),
  'Tooltip must dismiss on Escape keypress per WCAG 1.4.13'
);

assert.ok(
  cropsModuleSrc.includes("addEventListener('visibilitychange'") &&
  cropsModuleSrc.includes('document.hidden'),
  'CropsModule countdown timer must pause when document.hidden and resync on visibilitychange'
);

const cloudsCanvasSrc = fs.readFileSync(
  path.join(ROOT, 'src/shared/components/WelcomeCloudsCanvas.jsx'),
  'utf8'
);
assert.ok(
  cloudsCanvasSrc.includes("addEventListener('visibilitychange'") &&
  cloudsCanvasSrc.includes("addEventListener('webglcontextlost'"),
  'WelcomeCloudsCanvas must pause WebGL rendering when tab is hidden and handle webglcontextlost gracefully'
);

const {
  CROPS_CACHE_PREFIX,
  CROPS_CACHE_TS_PREFIX,
  pruneLegacyCropsCache,
  writeCropsCache
} = await import('../src/shared/utils/cropsCache.js');

const kv = new Map([
  ['doae_sisaket_cache_v5_old', '{"old":true}'],
  ['doae_sisaket_cache_ts_v6_old', '100'],
  [`${CROPS_CACHE_PREFIX}ธันวาคม 2569`, '{"districts":[]}'],
  [`${CROPS_CACHE_TS_PREFIX}ธันวาคม 2569`, '500'],
  ['unrelated_key', 'keep']
]);
let failFirstWrite = true;
const mockStore = {
  get length() { return kv.size; },
  key(i) { return Array.from(kv.keys())[i] ?? null; },
  getItem(k) { return kv.has(k) ? kv.get(k) : null; },
  removeItem(k) { kv.delete(k); },
  setItem(k, v) {
    if (failFirstWrite) {
      failFirstWrite = false;
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    }
    kv.set(k, String(v));
  }
};
const prunedCount = pruneLegacyCropsCache(mockStore);
assert.equal(prunedCount, 2, 'pruneLegacyCropsCache must remove legacy v1..v6 keys only');
assert.equal(kv.has('doae_sisaket_cache_v5_old'), false);
assert.equal(kv.has('doae_sisaket_cache_ts_v6_old'), false);
assert.equal(kv.has(`${CROPS_CACHE_PREFIX}ธันวาคม 2569`), true);
assert.equal(kv.get('unrelated_key'), 'keep');

writeCropsCache('มกราคม 2570', { currentMonth: 'มกราคม 2570', districts: [] }, 900, mockStore);
assert.equal(kv.has(`${CROPS_CACHE_PREFIX}มกราคม 2570`), true, 'writeCropsCache must retry after pruning on QuotaExceededError');
assert.equal(kv.has(`${CROPS_CACHE_PREFIX}ธันวาคม 2569`), false, 'writeCropsCache quota recovery must evict oldest v7 month');

const fetchDataMatch = cropsModuleSrc.match(/const fetchData = useCallback\([\s\S]*?\n  \}, \[\]\);/);
assert.ok(fetchDataMatch, 'CropsModule must define fetchData callback');
assert.ok(
  fetchDataMatch[0].includes('if (!resp.ok)'),
  'CropsModule fetchData must check resp.ok before parsing dashboard JSON'
);
assert.ok(
  fetchDataMatch[0].includes('return true;') && fetchDataMatch[0].includes('return false;'),
  'CropsModule fetchData must return explicit boolean success/failure status for callers'
);

const refreshMatch = cropsModuleSrc.match(/const handleRefresh = async[\s\S]*?\n  \};/);
assert.ok(refreshMatch, 'CropsModule must define handleRefresh');
assert.ok(
  refreshMatch[0].includes('ไม่สามารถซิงก์ข้อมูลล่าสุดได้ชั่วคราว กรุณาลองใหม่อีกครั้ง') &&
  refreshMatch[0].includes('isMountedRef.current'),
  'CropsModule handleRefresh must show failure toast when sync fails and guard unmount in timer'
);

const monthChangeMatch = cropsModuleSrc.match(/const handleMonthChange = async[\s\S]*?\n  \};/);
assert.ok(monthChangeMatch, 'CropsModule must define handleMonthChange');
assert.ok(
  monthChangeMatch[0].includes('isMountedRef.current'),
  'CropsModule handleMonthChange must guard unmount before clearing screenLoading'
);

assert.ok(
  cropsModuleSrc.includes('DISTRICT_NAMES.includes(initDist)'),
  'CropsModule must validate ?district= query param against official DISTRICT_NAMES'
);

const exportFetchMatch = cropsModuleSrc.match(/const fetchMonthDatasetForExport = useCallback\([\s\S]*?\n  \}, \[\]\);/);
assert.ok(exportFetchMatch, 'CropsModule must define fetchMonthDatasetForExport');
assert.ok(
  exportFetchMatch[0].includes('if (!resp.ok) return null;'),
  'CropsModule fetchMonthDatasetForExport must verify resp.ok before parsing JSON'
);

const exportExcelMatch = cropsModuleSrc.match(/const handleExportExcel = async[\s\S]*?\n  \};/);
assert.ok(exportExcelMatch, 'CropsModule must define handleExportExcel');
assert.ok(
  exportExcelMatch[0].includes('isExportingRef.current') &&
  exportExcelMatch[0].includes('isMountedRef.current'),
  'CropsModule handleExportExcel must prevent concurrent re-entry via isExportingRef and guard unmount in timer'
);

console.log('PASS all /crops stability, modal safety, a11y, persistence, and trend chart tests');
