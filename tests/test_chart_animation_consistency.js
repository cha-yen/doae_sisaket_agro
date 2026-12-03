import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing EChartBox Animation, Horizontal Line Stroke, Zero Scrollbar Shift & Donut Redraw (TDD v2.22.1) ---');

const chartsSrc = fs.readFileSync(path.join(ROOT, 'src', 'ChartsSection.jsx'), 'utf-8');
const cssSrc = fs.readFileSync(path.join(ROOT, 'src', 'index.css'), 'utf-8');
const loaderSrc = fs.readFileSync(path.join(ROOT, 'src', 'ScreenLoaderOverlay.jsx'), 'utf-8');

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

assert(cssSrc.includes('scrollbar-gutter: stable'), 'index.css must declare scrollbar-gutter: stable on html to prevent 17px Windows scrollbar layout shift during first-load chart animations');
const overflowEffectMatch = loaderSrc.match(/useEffect\(\(\) => \{[\s\S]*?document\.body\.style\.overflow = 'hidden'[\s\S]*?\}, \[([^\]]*)\]\);/);
assert(overflowEffectMatch, 'ScreenLoaderOverlay overflow lock effect must exist');
assert.strictEqual(overflowEffectMatch[1].trim(), 'show', 'ScreenLoaderOverlay must unlock body overflow immediately on [show] instead of waiting 400ms on [mounted]');
console.log('✓ Zero scrollbar layout shift (scrollbar-gutter: stable + [show] overflow unlock) verified');

const trendAreaWaveMatch = chartsSrc.match(/id: 'trend-area-wave'[\s\S]*?id: 'trend-area-pts'/);
const trendHhWaveMatch = chartsSrc.match(/id: 'trend-hh-wave'[\s\S]*?id: 'trend-hh-pts'/);
assert(trendAreaWaveMatch && trendHhWaveMatch, 'Both trend wave series must exist');
assert(!trendAreaWaveMatch[0].includes('shadowBlur'), 'trend-area-wave lineStyle must NOT use shadowBlur SVG filter which clips horizontal lines to 0-1px');
assert(!trendHhWaveMatch[0].includes('shadowBlur'), 'trend-hh-wave lineStyle must NOT use shadowBlur SVG filter which clips horizontal lines to 0-1px');
assert(trendAreaWaveMatch[0].includes('width: 4') && trendHhWaveMatch[0].includes('width: 4'), 'Both trend wave lines must keep bold 4px stroke width');
console.log('✓ Trend wave lines free of SVG shadowBlur clipping filter (full 4px thickness preserved)');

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
console.log('✓ All 13 series across 5 charts have stable IDs');

assert(chartsSrc.includes('<EChartBox option={donutOption} height="285px" clearOnChange={true}'), 'Donut chart must enable clearOnChange={true} so toggling ไร่/ครัวเรือน visibly redraws the ring');
assert(chartsSrc.includes('donutInteracted ? 600 : 1000'), 'Donut chart must use 1000ms on initial reveal and 600ms crisp expansion redraw on switch toggle');
assert(chartsSrc.includes('key="cmp-overview"') && chartsSrc.includes('key="cmp-district"'), 'Comparison chart must split React keys between horizontal overview and vertical district charts');
console.log('✓ Donut 600ms switch redraw and comparison chart orientation keys verified');

for (const [label, src] of [['ChartsSection.jsx', chartsSrc], ['ScreenLoaderOverlay.jsx', loaderSrc]]) {
  assert(!/^\s*\/\/|^\s*\/\*|\*\//m.test(src), `${label} must strictly obey Zero Comments rule`);
}
console.log('✓ Zero comments rule verified across modified source files');

console.log('\n--- ALL v2.22.1 CHART ANIMATION & STROKE TESTS PASSED ---');
