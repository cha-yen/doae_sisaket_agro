import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing v2.26.0 Compact Landing (/), Deep-Dive /weather & /environment, & Decoupled GAS Versioning ---');

const aqPath = path.join(ROOT, 'src', 'shared', 'utils', 'airQualityFormat.js');
assert(fs.existsSync(aqPath), 'src/shared/utils/airQualityFormat.js must exist');

const { getThaiPm25Level, buildAirQualityPayload } = await import('../src/shared/utils/airQualityFormat.js');
const { buildWeatherPayload } = await import('../src/shared/utils/weatherFormat.js');
const { SISAKET_DISTRICTS_22 } = await import('../src/shared/constants/districts22.js');

assert.strictEqual(getThaiPm25Level(12).key, 'excellent');
assert.strictEqual(getThaiPm25Level(12).label, 'ดีมาก');
assert.strictEqual(getThaiPm25Level(20).key, 'good');
assert.strictEqual(getThaiPm25Level(30).key, 'moderate');
assert.strictEqual(getThaiPm25Level(45).key, 'unhealthy-sensitive');
assert.strictEqual(getThaiPm25Level(85).key, 'unhealthy');
console.log('✓ Thailand PCD PM2.5 5-level standard verified');

const hourlyTimes72 = [];
for (let h = 0; h < 72; h++) {
  const dt = new Date(Date.UTC(2026, 11, 4, 17 + h, 0, 0));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const hh = String(dt.getUTCHours()).padStart(2, '0');
  hourlyTimes72.push(`${y}-${m}-${d}T${hh}:00`);
}

const mockEnvBatch22 = SISAKET_DISTRICTS_22.map((dist, idx) => ({
  latitude: dist.lat,
  longitude: dist.lon,
  current: {
    pm2_5: idx === 2 ? 44.8 : (idx === 4 ? 11.2 : 22 + (idx % 10)),
    pm10: 35 + idx,
    us_aqi: 65 + idx
  },
  hourly: {
    time: hourlyTimes72,
    pm2_5: hourlyTimes72.map((_, hi) => 18 + ((hi + idx) % 25)),
    pm10: hourlyTimes72.map((_, hi) => 30 + ((hi + idx) % 30)),
    us_aqi: hourlyTimes72.map((_, hi) => 55 + ((hi + idx) % 40))
  }
}));

const envPayload = buildAirQualityPayload(mockEnvBatch22, SISAKET_DISTRICTS_22, new Date('2026-12-05T14:00:00+07:00'));
assert.strictEqual(envPayload.source, 'Open-Meteo Air Quality API');
assert.strictEqual(envPayload.thresholdPm25, 37.5);
assert.strictEqual(envPayload.districts.length, 22, 'Environment payload must cover all 22 districts');
assert.strictEqual(envPayload.province.exceedCount, 1, 'Must count districts exceeding 37.5 ug/m3 accurately');
assert.strictEqual(envPayload.province.highestDistrict.name, SISAKET_DISTRICTS_22[2].name);
assert.strictEqual(envPayload.province.lowestDistrict.name, SISAKET_DISTRICTS_22[4].name);
assert.strictEqual(envPayload.districts[0].hourly48.length, 48, 'Each district must include 48-hour PM2.5 series');
console.log('✓ buildAirQualityPayload 22-district aggregation and 48h series verified');

const mockWeatherBatch22 = SISAKET_DISTRICTS_22.map((dist, idx) => ({
  latitude: dist.lat,
  longitude: dist.lon,
  current: {
    temperature_2m: 28 + (idx % 6),
    apparent_temperature: 31,
    relative_humidity_2m: 62,
    precipitation: 0,
    weather_code: 2,
    wind_speed_10m: 6.5
  },
  hourly: {
    time: hourlyTimes72,
    temperature_2m: hourlyTimes72.map((_, hi) => 24 + (hi % 10)),
    precipitation_probability: hourlyTimes72.map((_, hi) => (hi * 5) % 80),
    precipitation: hourlyTimes72.map((_, hi) => (hi % 6 === 0 ? 1.5 : 0)),
    weather_code: hourlyTimes72.map(() => 2)
  },
  daily: {
    time: ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'],
    weather_code: [2, 0, 2, 61, 80, 2, 0],
    temperature_2m_max: [33, 34, 33, 31, 30, 32, 33],
    temperature_2m_min: [22, 21, 22, 23, 22, 21, 20],
    precipitation_sum: [0.5, 0, 0, 8.2, 11.4, 0, 0],
    precipitation_probability_max: [20, 10, 15, 70, 80, 15, 10]
  }
}));

const weatherPayload = buildWeatherPayload(mockWeatherBatch22, SISAKET_DISTRICTS_22, new Date('2026-12-05T14:00:00+07:00'));
assert.strictEqual(weatherPayload.districts[0].hourly24.length, 24, 'Each district must include 24-hour forecast');
assert.strictEqual(weatherPayload.districts[0].forecast7d.length, 7, 'Each district must include 7-day forecast');
console.log('✓ weatherFormat per-district hourly24 & forecast7d verified');

const agroApiSrc = fs.readFileSync(path.join(ROOT, 'api', 'agro.js'), 'utf-8');
assert(!agroApiSrc.includes('https://air-quality-api.open-meteo.com'), 'api/agro.js must NOT hardcode Open-Meteo Air Quality URL — read via OPEN_METEO_AIR_QUALITY_URL');
assert(agroApiSrc.includes('OPEN_METEO_AIR_QUALITY_URL'), 'api/agro.js must read OPEN_METEO_AIR_QUALITY_URL from env');
assert(agroApiSrc.includes("type === 'environment'"), 'api/agro.js must handle type=environment');
assert(agroApiSrc.includes('fetchSisaketEnvironment'), 'api/agro.js must export fetchSisaketEnvironment');

const appSrc = fs.readFileSync(path.join(ROOT, 'src', 'App.jsx'), 'utf-8');
assert(appSrc.includes("'/crops'") && appSrc.includes("'/weather'") && appSrc.includes("'/environment'"), 'src/App.jsx must route /, /crops, /weather, and /environment');
assert(appSrc.includes('WeatherModule') && appSrc.includes('EnvironmentModule'), 'src/App.jsx must lazy-load WeatherModule and EnvironmentModule');
console.log('✓ api/agro.js dual endpoint and 4-route App.jsx History Router verified');

const compactLandingFiles = [
  'src/modules/overview/OverviewModule.jsx',
  'src/modules/overview/components/OverviewHeader.jsx',
  'src/modules/overview/components/CropsOverviewCard.jsx',
  'src/modules/overview/components/WeatherOverviewCard.jsx',
  'src/modules/overview/components/EnvironmentOverviewCard.jsx'
];
let landingBundle = '';
for (const rel of compactLandingFiles) {
  const full = path.join(ROOT, rel);
  assert(fs.existsSync(full), `Missing compact landing file: ${rel}`);
  const src = fs.readFileSync(full, 'utf-8');
  assert(!/^\s*\/\/|^\s*\/\*|\*\//m.test(src), `Zero comments violated in ${rel}`);
  landingBundle += '\n' + src;
}
assert(!landingBundle.includes('<EChartBox'), 'Compact Landing (/) must NOT embed deep ECharts — keep deep charts inside sub-pages');
assert(!fs.existsSync(path.join(ROOT, 'src', 'modules', 'overview', 'components', 'WeatherForecastCard.jsx')), 'Old deep WeatherForecastCard must be moved out of overview');
assert(!fs.existsSync(path.join(ROOT, 'src', 'modules', 'overview', 'components', 'DistrictWeatherRankCard.jsx')), 'Old deep DistrictWeatherRankCard must be moved out of overview');
assert(!fs.existsSync(path.join(ROOT, 'src', 'modules', 'overview', 'components', 'ProvincialHighlightsBar.jsx')), 'ProvincialHighlightsBar.jsx must be deleted');
console.log('✓ Compact Asymmetric 7:5 Landing (/) verified: 3 cards, zero deep charts, zero highlights bar');

const weatherFiles = [
  'src/modules/weather/WeatherModule.jsx',
  'src/modules/weather/components/WeatherHeader.jsx',
  'src/modules/weather/components/WeatherKpiGrid.jsx',
  'src/modules/weather/components/WeatherHourlyCard.jsx',
  'src/modules/weather/components/WeatherSevenDayCard.jsx',
  'src/modules/weather/components/WeatherDistrictTableCard.jsx'
];
let weatherBundle = '';
for (const rel of weatherFiles) {
  const full = path.join(ROOT, rel);
  assert(fs.existsSync(full), `Missing /weather sub-page file: ${rel}`);
  const src = fs.readFileSync(full, 'utf-8');
  assert(!/^\s*\/\/|^\s*\/\*|\*\//m.test(src), `Zero comments violated in ${rel}`);
  assert(src.split(/\r?\n/).length <= 1000, `Hard 1,000-line ceiling violated in ${rel}`);
  weatherBundle += '\n' + src;
}
assert(weatherBundle.includes('ศูนย์ข้อมูลฯ') && weatherBundle.includes('onBackHome'), '/weather must include back button to Landing');
assert(weatherBundle.includes('<KpiStatCard'), '/weather WeatherKpiGrid must use canonical KpiStatCard');
assert(!/w-(?:9|10|11|12|13) h-(?:9|10|11|12|13) rounded-(?:xl|2xl) bg-/.test(weatherBundle), '/weather icons must be frameless');
assert(!/<EChartBox[^>]*onClick=/.test(weatherBundle), '/weather charts must not attach onClick handlers');
assert(!weatherBundle.includes('shadowBlur'), '/weather chart lines must not use shadowBlur');

const envFiles = [
  'src/modules/environment/EnvironmentModule.jsx',
  'src/modules/environment/components/EnvironmentHeader.jsx',
  'src/modules/environment/components/EnvironmentKpiGrid.jsx',
  'src/modules/environment/components/EnvironmentTrendCard.jsx',
  'src/modules/environment/components/EnvironmentDistrictChartCard.jsx',
  'src/modules/environment/components/EnvironmentDistrictTableCard.jsx'
];
let envBundle = '';
for (const rel of envFiles) {
  const full = path.join(ROOT, rel);
  assert(fs.existsSync(full), `Missing /environment sub-page file: ${rel}`);
  const src = fs.readFileSync(full, 'utf-8');
  assert(!/^\s*\/\/|^\s*\/\*|\*\//m.test(src), `Zero comments violated in ${rel}`);
  assert(src.split(/\r?\n/).length <= 1000, `Hard 1,000-line ceiling violated in ${rel}`);
  envBundle += '\n' + src;
}
assert(envBundle.includes('ศูนย์ข้อมูลฯ') && envBundle.includes('onBackHome'), '/environment must include back button to Landing');
assert(envBundle.includes('<KpiStatCard'), '/environment EnvironmentKpiGrid must use canonical KpiStatCard');
assert(!/w-(?:9|10|11|12|13) h-(?:9|10|11|12|13) rounded-(?:xl|2xl) bg-/.test(envBundle), '/environment icons must be frameless');
assert(envBundle.includes('37.5'), '/environment must display Thai PCD 37.5 ug/m3 standard threshold');
assert(!/<EChartBox[^>]*onClick=/.test(envBundle), '/environment charts must not attach onClick handlers');
assert(!envBundle.includes('shadowBlur'), '/environment chart lines must not use shadowBlur');
console.log('✓ Deep-dive /weather and /environment sub-pages verified');

const gasConfigSrc = fs.readFileSync(path.join(ROOT, 'gas', '01_ConfigAndHelpers.gs'), 'utf-8');
assert(gasConfigSrc.includes("SCRIPT_VERSION: 'v2.24.0'"), 'GAS SCRIPT_VERSION must remain decoupled at v2.24.0 when gas/*.gs logic is unchanged');
console.log('✓ Decoupled GAS versioning verified (SCRIPT_VERSION remains v2.24.0)');

console.log('\n--- ALL v2.26.0 LANDING & SUB-PAGES TESTS PASSED ---');
