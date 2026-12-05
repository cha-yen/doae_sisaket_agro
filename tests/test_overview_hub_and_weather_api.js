import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing v2.25.0 Executive Bento Hub (/), Weather API (/api/agro), & Hub<->Crops Routing ---');

const weatherFormatPath = path.join(ROOT, 'src', 'shared', 'utils', 'weatherFormat.js');
assert(fs.existsSync(weatherFormatPath), 'src/shared/utils/weatherFormat.js must exist');

const {
  getWmoWeatherMeta,
  formatThaiShortDate,
  formatThaiDateTimeNow,
  buildWeatherPayload
} = await import('../src/shared/utils/weatherFormat.js');
const { SISAKET_DISTRICTS_22 } = await import('../src/shared/constants/districts22.js');

assert.strictEqual(getWmoWeatherMeta(0).category, 'clear');
assert.strictEqual(getWmoWeatherMeta(0).label, 'ท้องฟ้าแจ่มใส');
assert.strictEqual(getWmoWeatherMeta(2).category, 'partly-cloudy');
assert.strictEqual(getWmoWeatherMeta(61).category, 'rain');
assert.strictEqual(getWmoWeatherMeta(95).category, 'storm');
assert.strictEqual(getWmoWeatherMeta(999).label, 'สภาพอากาศปกติ');
console.log('✓ WMO weather code Thai mapping verified');

assert.strictEqual(formatThaiShortDate('2026-12-05'), '5 ธ.ค.');
assert.strictEqual(formatThaiShortDate('2026-01-14'), '14 ม.ค.');
const sampleThaiNow = formatThaiDateTimeNow(new Date('2026-12-05T08:15:00+07:00'));
assert(sampleThaiNow.includes('5 ธ.ค. 2569') && sampleThaiNow.includes('น.'), `Unexpected Thai datetime: ${sampleThaiNow}`);
console.log('✓ Thai short date and date-time formatters verified');

const mockBatch22 = SISAKET_DISTRICTS_22.map((d, idx) => ({
  latitude: d.lat,
  longitude: d.lon,
  current: {
    temperature_2m: 28 + (idx % 7),
    apparent_temperature: 30 + (idx % 7),
    relative_humidity_2m: 55 + (idx % 20),
    precipitation: idx === 0 ? 4.2 : 0,
    weather_code: idx === 0 ? 63 : (idx % 3 === 0 ? 2 : 0),
    wind_speed_10m: 8 + (idx % 6)
  },
  daily: {
    time: ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'],
    weather_code: [idx === 0 ? 63 : 2, 2, 0, 61, 80, 2, 0],
    temperature_2m_max: [33 + (idx === 5 ? 4 : 0), 34, 33, 31, 30, 32, 33],
    temperature_2m_min: [22, 21, 22, 23, 22, 21, 20],
    precipitation_sum: [idx === 0 ? 18.5 : 0.4, 0, 0, 6.5, 12.2, 0.2, 0],
    precipitation_probability_max: [idx === 0 ? 85 : 20, 15, 10, 65, 75, 20, 10]
  }
}));

const payload = buildWeatherPayload(mockBatch22, SISAKET_DISTRICTS_22, new Date('2026-12-05T09:30:00+07:00'));
assert.strictEqual(payload.source, 'Open-Meteo Weather API');
assert.strictEqual(payload.districts.length, 22, 'Payload must contain all 22 districts');
assert.strictEqual(payload.forecast7d.length, 7, 'Payload must contain 7-day forecast');
assert.strictEqual(payload.province.hottestDistrict.name, SISAKET_DISTRICTS_22[5].name, 'Must identify hottest district accurately');
assert.strictEqual(payload.province.rainiestDistrict.name, SISAKET_DISTRICTS_22[0].name, 'Must identify highest rain-chance district accurately');
assert.strictEqual(payload.province.rainAlertCount, 1, 'Must count districts with rainProb >= 50 accurately');
assert(payload.fetchedAtThai.includes('2569') && payload.fetchedAtThai.includes('น.'), 'Must include Thai formatted fetchedAtThai');
console.log('✓ buildWeatherPayload 22-district aggregation and 7-day forecast verified');

const agroApiPath = path.join(ROOT, 'api', 'agro.js');
assert(fs.existsSync(agroApiPath), 'api/agro.js must exist');
const agroApiSrc = fs.readFileSync(agroApiPath, 'utf-8');
assert(agroApiSrc.includes('https://api.open-meteo.com/v1/forecast'), 'api/agro.js must call Open-Meteo Forecast API');
assert(agroApiSrc.includes('s-maxage=900'), 'api/agro.js must configure 15-min CDN Cache-Control');
assert(agroApiSrc.includes('AbortController'), 'api/agro.js must enforce fetch timeout via AbortController');
assert(!/^\s*\/\/|^\s*\/\*|\*\//m.test(agroApiSrc), 'api/agro.js must obey Zero Comments rule');

const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf-8'));
const agroRewriteIdx = vercelCfg.rewrites.findIndex(r => r.source === '/api/agro');
const catchAllIdx = vercelCfg.rewrites.findIndex(r => r.source === '/(.*)');
assert(agroRewriteIdx !== -1 && agroRewriteIdx < catchAllIdx, 'vercel.json must route /api/agro before catch-all rewrite');

const viteCfgSrc = fs.readFileSync(path.join(ROOT, 'vite.config.js'), 'utf-8');
assert(viteCfgSrc.includes('/api/agro'), 'vite.config.js devApiMiddleware must mirror /api/agro locally');
console.log('✓ api/agro.js, vercel.json rewrite, and vite.config.js local mirror verified');

const appSrc = fs.readFileSync(path.join(ROOT, 'src', 'App.jsx'), 'utf-8');
assert(appSrc.includes('React.lazy') || appSrc.includes('lazy('), 'src/App.jsx must lazy-load CropsModule');
assert(appSrc.includes("'/crops'"), 'src/App.jsx must support /crops route');
assert(appSrc.includes('pushState') && appSrc.includes('popstate'), 'src/App.jsx must use History API pushState and popstate');

const cropsModuleSrc = fs.readFileSync(path.join(ROOT, 'src', 'modules', 'crops', 'CropsModule.jsx'), 'utf-8');
assert(cropsModuleSrc.includes('onBackHome'), 'CropsModule.jsx must accept and forward onBackHome prop');

const headerBarSrc = fs.readFileSync(path.join(ROOT, 'src', 'modules', 'crops', 'components', 'HeaderBar.jsx'), 'utf-8');
assert(headerBarSrc.includes('onBackHome') && headerBarSrc.includes('ศูนย์ข้อมูลฯ'), 'HeaderBar.jsx must render compact back pill button to Overview Hub when onBackHome is provided');
console.log('✓ Root History Router (src/App.jsx) and compact /crops back button verified');

const overviewFiles = [
  'src/modules/overview/OverviewModule.jsx',
  'src/modules/overview/components/OverviewHeader.jsx',
  'src/modules/overview/components/CropsOverviewCard.jsx',
  'src/modules/overview/components/WeatherOverviewCard.jsx',
  'src/modules/overview/components/EnvironmentOverviewCard.jsx',
  'src/modules/overview/components/ProvincialHighlightsBar.jsx'
];

let overviewBundle = '';
for (const rel of overviewFiles) {
  const full = path.join(ROOT, rel);
  assert(fs.existsSync(full), `Missing overview module file: ${rel}`);
  const src = fs.readFileSync(full, 'utf-8');
  assert(!/^\s*\/\/|^\s*\/\*|\*\//m.test(src), `Zero comments rule violated in ${rel}`);
  assert(src.split(/\r?\n/).length <= 1000, `Hard 1,000-line ceiling violated in ${rel}`);
  overviewBundle += '\n' + src;
}

assert(overviewBundle.includes('/api/dashboard'), 'OverviewModule must fetch real crops summary from /api/dashboard');
assert(overviewBundle.includes('/api/agro?type=weather'), 'OverviewModule must fetch real Sisaket weather from /api/agro?type=weather');
assert(overviewBundle.includes('/api/agro?type=environment'), 'OverviewModule must fetch real Sisaket PM2.5 from /api/agro?type=environment');
assert(!/Coming Soon|เร็วๆ นี้|กำลังพัฒนา/i.test(overviewBundle), 'Overview Hub must NOT contain Coming Soon placeholder cards');
assert(!/<EChartBox[^>]*onClick=/.test(overviewBundle), 'Overview charts must NOT attach onClick handlers to EChartBox');
assert(!overviewBundle.includes('shadowBlur'), 'Overview forecast wave lines must NOT use shadowBlur');
assert(overviewBundle.includes('GROUP_COLORS[name]?.main'), 'CropsSummaryBentoCard must read hex color from GROUP_COLORS[name].main');
assert(!/bg-violet-|text-violet-|border-violet-|from-violet-|to-violet-/.test(overviewBundle), 'Overview Hub must avoid violet/lavender slop');
console.log('✓ Executive Bento Hub components verified (real APIs, zero placeholders, /taste polish, zero comments)');

console.log('\n--- ALL v2.25.0 OVERVIEW HUB & WEATHER API TESTS PASSED ---');
