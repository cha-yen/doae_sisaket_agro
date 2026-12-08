import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('🧪 Running TDD tests: /water, /market, GISTDA PM2.5 toggle & 5-module Landing Hub (v2.38.0)...\n');

const waterFormatPath = path.join(ROOT, 'src', 'shared', 'utils', 'waterFormat.js');
const marketFormatPath = path.join(ROOT, 'src', 'shared', 'utils', 'marketFormat.js');
assert(fs.existsSync(waterFormatPath), 'src/shared/utils/waterFormat.js must exist');
assert(fs.existsSync(marketFormatPath), 'src/shared/utils/marketFormat.js must exist');

const { buildWaterPayload } = await import('../src/shared/utils/waterFormat.js');
const waterSample = buildWaterPayload({
  damRaw: {
    data: {
      dam_medium: [
        {
          dam_date: '2026-12-08',
          dam_storage: 37.84,
          dam_storage_percent: 102.09,
          dam_inflow: 0.4,
          dam_released: 0.2,
          dam: { dam_name: { th: 'อ่างเก็บน้ำห้วยศาลา' }, normal_storage: 37.07 },
          geocode: { province_name: { th: 'ศรีสะเกษ' }, amphoe_name: { th: 'ภูสิงห์' } },
          agency: { agency_shortname: { th: 'ชป.' } }
        },
        {
          dam_date: '2026-12-08',
          dam_storage: 10.0,
          dam_storage_percent: 50.0,
          dam: { dam_name: { th: 'อ่างเก็บน้ำจังหวัดอื่น' }, normal_storage: 20.0 },
          geocode: { province_name: { th: 'เชียงใหม่' }, amphoe_name: { th: 'เมืองเชียงใหม่' } }
        }
      ]
    }
  },
  ridRaw: {
    data: [
      {
        region: 'ภาคตะวันออกเฉียงเหนือ',
        reservoir: [
          { name: 'อ่างเก็บน้ำห้วยศาลา', storage: 37.065, volume: 37.84, percent_storage: 102.09, inflow: 0.52, outflow: 0.31 }
        ]
      }
    ]
  },
  waterlevelRaw: {
    data: [
      {
        waterlevel_datetime: '2026-12-08 12:00',
        waterlevel_msl: '114.50',
        storage_percent: '60.81',
        situation_level: 3,
        river_name: 'ห้วยสำราญ',
        station: { tele_station_name: { th: 'สะพานขาว' }, min_bank: 118 },
        geocode: { province_name: { th: 'ศรีสะเกษ' }, amphoe_name: { th: 'เมืองศรีสะเกษ' } },
        agency: { agency_shortname: { th: 'ชป.' } }
      }
    ]
  },
  rainRaw: {
    data: [
      {
        rain_24h: 12.4,
        rainfall_datetime: '2026-12-08 12:00',
        station: { tele_station_name: { th: 'บ้านสันติสุข' } },
        geocode: { province_name: { th: 'ศรีสะเกษ' }, amphoe_name: { th: 'ภูสิงห์' }, tumbon_name: { th: 'ดงรัก' } },
        agency: { agency_shortname: { th: 'ทน.' } }
      }
    ]
  },
  missingEnvKeys: []
}, new Date('2026-12-08T06:00:00Z'));

assert.strictEqual(waterSample.reservoirs.length, 1, 'buildWaterPayload must filter strictly to Sisaket reservoirs');
assert.strictEqual(waterSample.reservoirs[0].inflow, 0.52, 'buildWaterPayload must merge RID inflow onto matching Sisaket reservoir');
assert.strictEqual(waterSample.waterlevels.length, 1, 'buildWaterPayload must include Sisaket river waterlevel stations');
assert.strictEqual(waterSample.rainfall.length, 1, 'buildWaterPayload must include Sisaket 24h rain stations');
assert.strictEqual(waterSample.summary.maxRain24hMm, 12.4, 'buildWaterPayload must compute maxRain24hMm');
console.log('✅ Test 1 Passed: buildWaterPayload filters Sisaket reservoirs, merges RID inflow/outflow, waterlevels & rain24h');

const { extractPriorityPriceFeeds, buildMarketPayload } = await import('../src/shared/utils/marketFormat.js');
const mockCatalog = {
  result: {
    count: 2,
    results: [
      {
        id: 'rice-105',
        title: 'ราคาตลาดกลางตลาดสำคัญสินค้าข้าวเปลือกเจ้าหอมมะลิ',
        organization: { title: 'ศูนย์สารสนเทศการเกษตร' },
        metadata_modified: '2026-12-08T03:00:00',
        resources: [
          { format: 'JSON', url: 'https://example.test/daily-rice' }
        ]
      },
      {
        id: 'other-1',
        title: 'ราคาสุกรรายเดือน',
        organization: { title: 'ศูนย์สารสนเทศการเกษตร' },
        metadata_modified: '2026-12-01T03:00:00',
        resources: [
          { format: 'JSON', url: 'https://example.test/pork' }
        ]
      }
    ]
  }
};
const feeds = extractPriorityPriceFeeds(mockCatalog);
assert(feeds.length === 1 && feeds[0].cropKey === 'jasmine-rice', 'extractPriorityPriceFeeds must discover priority Sisaket JSON feeds dynamically');

const marketSample = buildMarketPayload({
  catalogRaw: mockCatalog,
  priceFeedResults: [
    {
      feed: feeds[0],
      rows: [
        { data_date: '2026-12-08', product_name: 'ข้าวเปลือกเจ้าหอมมะลิ 105', market_name: 'โรงสีร้อยเอ็ด', province: 'ร้อยเอ็ด', day_price: 16500, unit: 'บาท/ตัน' },
        { data_date: '2026-12-08', product_name: 'ข้าวเปลือกเจ้าหอมมะลิ 105', market_name: 'โรงสียโสธร', province: 'ยโสธร', day_price: 13700, unit: 'บาท/ตัน' }
      ]
    }
  ]
}, new Date('2026-12-08T06:00:00Z'));
assert.strictEqual(marketSample.summary.totalCatalogDatasets, 2, 'buildMarketPayload must report catalog total');
assert.strictEqual(marketSample.livePrices.length, 1, 'buildMarketPayload must summarize live crop price cards');
assert.strictEqual(marketSample.livePrices[0].avgPrice, 15100, 'buildMarketPayload must average latest market prices accurately');
assert.strictEqual(marketSample.livePrices[0].minPrice, 13700, 'buildMarketPayload must compute minPrice');
assert.strictEqual(marketSample.livePrices[0].maxPrice, 16500, 'buildMarketPayload must compute maxPrice');
console.log('✅ Test 2 Passed: extractPriorityPriceFeeds & buildMarketPayload compute live OAE/NABC prices cleanly');

const { buildGistdaAirQualityPayload } = await import('../src/shared/utils/airQualityFormat.js');
const { SISAKET_DISTRICTS_22 } = await import('../src/shared/constants/districts22.js');
const gistdaSample = buildGistdaAirQualityPayload({
  data: [
    { ap_tn: 'เมืองศรีสะเกษ', pm25: 28.4, pm25Avg24hr: 31.2, dt: '2026-12-08T13:00:00.000Z' },
    { ap_tn: 'ศิลาลาด', pm25: 42.1, pm25Avg24hr: 46.3, dt: '2026-12-08T13:00:00.000Z' }
  ]
}, SISAKET_DISTRICTS_22, new Date('2026-12-08T06:00:00Z'));
assert.strictEqual(gistdaSample.districts.length, 22, 'buildGistdaAirQualityPayload must map all 22 Sisaket districts');
assert.strictEqual(gistdaSample.province.isGistda, true, 'buildGistdaAirQualityPayload must tag province.isGistda = true');
const silalad = gistdaSample.districts.find(d => d.name === 'ศิลาลาด');
assert(silalad && silalad.pm25 === 42.1 && silalad.pm25Avg24hr === 46.3, 'buildGistdaAirQualityPayload must preserve hourly and 24h average PM2.5');
console.log('✅ Test 3 Passed: buildGistdaAirQualityPayload maps all 22 districts with hourly & 24h average PM2.5');

const { VALID_ROUTES, ROUTE_TITLES, ROUTE_LOADING_MESSAGES } = await import('../src/shared/hooks/useRouteTransition.js');
assert(VALID_ROUTES.has('/water') && VALID_ROUTES.has('/market'), 'VALID_ROUTES must register /water and /market');
assert(ROUTE_TITLES['/water'] && ROUTE_TITLES['/market'], 'ROUTE_TITLES must define /water and /market');
assert(ROUTE_LOADING_MESSAGES['/water'] && ROUTE_LOADING_MESSAGES['/market'], 'ROUTE_LOADING_MESSAGES must define /water and /market');

const { PAGE_ATTRIBUTION } = await import('../src/shared/constants/pageAttribution.js');
assert(PAGE_ATTRIBUTION.water && PAGE_ATTRIBUTION.market, 'PAGE_ATTRIBUTION must define water and market contexts');
assert(JSON.stringify(PAGE_ATTRIBUTION.environment).includes('GISTDA'), 'environment attribution must cite GISTDA alongside Open-Meteo & PCD');

const requiredNewFiles = [
  'api/_agroWater.js',
  'api/_agroMarket.js',
  'src/modules/water/WaterModule.jsx',
  'src/modules/water/components/WaterHeader.jsx',
  'src/modules/water/components/WaterKpiGrid.jsx',
  'src/modules/water/components/WaterChartsGrid.jsx',
  'src/modules/water/components/WaterDataTabsCard.jsx',
  'src/modules/market/MarketModule.jsx',
  'src/modules/market/components/MarketHeader.jsx',
  'src/modules/market/components/MarketKpiGrid.jsx',
  'src/modules/market/components/MarketLivePricesGrid.jsx',
  'src/modules/market/components/MarketCatalogTableCard.jsx',
  'src/modules/overview/components/WaterOverviewCard.jsx',
  'src/modules/overview/components/MarketOverviewCard.jsx'
];
for (const rel of requiredNewFiles) {
  assert(fs.existsSync(path.join(ROOT, rel)), `Missing required v2.38.0 module file: ${rel}`);
}

const envModSrc = fs.readFileSync(path.join(ROOT, 'src', 'modules', 'environment', 'EnvironmentModule.jsx'), 'utf8');
assert(envModSrc.includes('/api/agro?type=gistda') && envModSrc.includes('sourceMode'), 'EnvironmentModule must support GISTDA PM2.5 source toggle');

const overviewModSrc = fs.readFileSync(path.join(ROOT, 'src', 'modules', 'overview', 'OverviewModule.jsx'), 'utf8');
assert(overviewModSrc.includes('WaterOverviewCard') && overviewModSrc.includes('MarketOverviewCard'), 'OverviewModule must render WaterOverviewCard and MarketOverviewCard in bottom row');
console.log('✅ Test 4 Passed: Routes, modules, GISTDA toggle, attribution & 5-module Landing Hub verified');

console.log('\n🎉 ALL v2.38.0 WATER, MARKET & GISTDA TESTS PASSED!');
