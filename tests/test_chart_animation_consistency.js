import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing EChartBox Animation Consistency & Smooth Morph (TDD v2.22.0) ---');

const chartsSrc = fs.readFileSync(path.join(ROOT, 'src', 'ChartsSection.jsx'), 'utf-8');

const echartBoxEnd = chartsSrc.indexOf('function formatPct(');
assert(echartBoxEnd > 0, 'EChartBox definition must exist before formatPct');
const echartBoxSrc = chartsSrc.substring(chartsSrc.indexOf('function EChartBox('), echartBoxEnd);

assert(echartBoxSrc.includes('clearOnChange = false'), 'EChartBox must default clearOnChange to false for smooth morphing');
assert(echartBoxSrc.includes('isReadyRef'), 'EChartBox must track isReady via ref so chart instance is not disposed on isReady changes');
assert(echartBoxSrc.includes('lastSizeRef'), 'EChartBox must track lastSizeRef to prevent ResizeObserver from cancelling active animations');
assert(echartBoxSrc.includes('getBoundingClientRect'), 'EChartBox must synchronously check initial viewport visibility on mount');
assert(echartBoxSrc.includes('entranceDuration = 1000'), 'EChartBox must preserve 1000ms default initial entrance animation');
assert(echartBoxSrc.includes("width: 'auto', height: 'auto'"), 'EChartBox resize must keep width: auto, height: auto for PDF print compatibility');
assert(echartBoxSrc.includes('animationDurationUpdate: 600'), 'EChartBox must use 600ms Smooth Morph animationDurationUpdate');
assert(echartBoxSrc.includes("replaceMerge: ['series']"), 'EChartBox must use replaceMerge: [series] so charts smoothly morph without white flash');

const initEffectMatch = echartBoxSrc.match(/const chart = echarts\.init\([\s\S]*?return \(\) => \{[\s\S]*?chart\.dispose\(\);[\s\S]*?\};[\s\S]*?\}, \[([^\]]*)\]\);/);
assert(initEffectMatch, 'EChartBox init useEffect must exist');
assert.strictEqual(initEffectMatch[1].trim(), '', 'EChartBox init useEffect dependency array must be [] (never teardown on isReady toggle)');
console.log('✓ EChartBox lifecycle, ResizeObserver guard, sync viewport check, and Smooth Morph verified');

const requiredSeriesIds = [
  "id: 'trend-area-wave'",
  "id: 'trend-area-pts'",
  "id: 'trend-hh-wave'",
  "id: 'trend-hh-pts'",
  "id: 'overview-area'",
  "id: 'overview-hh'",
  "id: 'donut-groups'",
  "id: 'deepdive-area'",
  "id: 'deepdive-hh'",
  "id: 'cmp-ov-reg'",
  "id: 'cmp-ov-survey'",
  "id: 'cmp-dist-reg'",
  "id: 'cmp-dist-survey'"
];
for (const sid of requiredSeriesIds) {
  assert(chartsSrc.includes(sid), `ChartsSection must assign stable series ${sid} for consistent Smooth Morph`);
}
console.log('✓ All 13 series across 5 charts have stable IDs for ECharts morphing');

assert(!chartsSrc.includes('clearOnChange={true}'), 'Donut chart must NOT force clearOnChange={true} white flash on switch');
assert(chartsSrc.includes('key="cmp-overview"') && chartsSrc.includes('key="cmp-district"'), 'Comparison chart must split React keys between horizontal overview and vertical district charts');
console.log('✓ Comparison chart orientation keys separated and Donut white-flash cleared');

assert(!/^\s*\/\/|^\s*\/\*|\*\//m.test(chartsSrc), 'ChartsSection.jsx must strictly obey Zero Comments rule');
console.log('✓ Zero comments rule verified in ChartsSection.jsx');

console.log('\n--- ALL v2.22.0 CHART ANIMATION CONSISTENCY TESTS PASSED ---');
