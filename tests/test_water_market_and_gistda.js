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

const {
  extractMarketPriceFeeds,
  buildMarketPayload,
  formatMarketSourceDate,
  formatMarketSourceAge,
  getMarketFreshness,
  getMarketCachePolicy
} = await import('../src/shared/utils/marketFormat.js');
const mockCatalog = {
  result: {
    count: 4,
    results: [
      {
        id: 'rice-daily',
        title: 'ราคาตลาดกลางรายวันข้าวเปลือกเจ้าหอมมะลิ 105',
        organization: { title: 'ศูนย์ข้อมูลเกษตรแห่งชาติ' },
        metadata_modified: '2026-12-08T03:00:00',
        resources: [
          { format: 'JSON', url: 'https://example.test/daily-prices-rice' }
        ]
      },
      {
        id: 'rice-weekly',
        title: 'ราคาข้าวเปลือกรายสัปดาห์',
        organization: { title: 'ศูนย์สารสนเทศการเกษตร' },
        metadata_modified: '2026-12-01T03:00:00',
        resources: [
          { format: 'JSON', url: 'https://example.test/weekly-prices-rice' }
        ]
      },
      {
        id: 'pork-monthly',
        title: 'ราคาสุกรรายเดือน',
        organization: { title: 'ศูนย์สารสนเทศการเกษตร' },
        resources: [
          { format: 'JSON', url: 'https://example.test/monthly-prices-pork' }
        ]
      },
      {
        id: 'eggs-daily',
        title: 'ราคาไข่ไก่รายวัน',
        organization: { title: 'สำนักงานเศรษฐกิจการเกษตร' },
        resources: [
          { format: 'JSON', url: 'https://example.test/daily-prices-eggs' }
        ]
      }
    ]
  }
};
const feeds = extractMarketPriceFeeds(mockCatalog);
assert.strictEqual(feeds.length, 4, 'extractMarketPriceFeeds must include all eligible catalog price feeds, not only priority crops');
assert(feeds.some(feed => feed.id === 'eggs-daily'), 'extractMarketPriceFeeds must include price datasets outside the dashboard crop list');
const dailyFeed = feeds.find(feed => feed.id === 'rice-daily');
const weeklyFeed = feeds.find(feed => feed.id === 'rice-weekly');
const monthlyFeed = feeds.find(feed => feed.id === 'pork-monthly');
const eggsFeed = feeds.find(feed => feed.id === 'eggs-daily');
assert.strictEqual(dailyFeed.frequencyKey, 'daily');
assert.strictEqual(weeklyFeed.frequencyKey, 'weekly');
assert.strictEqual(monthlyFeed.frequencyKey, 'monthly');

const priceFeedResults = [
  {
    feed: dailyFeed,
    rows: [
      { data_date: '2026-12-07', product_name: 'ข้าวเปลือกเจ้าหอมมะลิ 105', value: '999', unit: 'บาท/ตัน', province: 'ศรีสะเกษ' },
      { data_date: '2026-12-08', product_name: 'ข้าวเปลือกเจ้าหอมมะลิ 105', value: '16,500', unit: 'บาท/ตัน', market_name: 'โรงสีร้อยเอ็ด', province: 'ร้อยเอ็ด' },
      { data_date: '2026-12-08', product_name: 'ข้าวเปลือกเจ้าหอมมะลิ 105', value: 13700, unit: 'บาท/ตัน', market_name: 'โรงสียโสธร', province: 'ยโสธร' },
      { data_date: '2026-12-08', product_name: 'ไม่ใช่ราคาประจำวัน', week_price: 50000, unit: 'บาท/ตัน', province: 'ศรีสะเกษ' }
    ]
  },
  {
    feed: weeklyFeed,
    rows: [
      { data_date: '2026-12-01', product_name: 'ข้าวเปลือก', value: 15000, unit: 'บาท/ตัน', province: 'ร้อยเอ็ด' }
    ]
  },
  {
    feed: monthlyFeed,
    rows: [
      { year_th: 2569, month: 11, product_name: 'สุกร', value: 85, unit: 'บาท/กก.', province: 'กรุงเทพมหานคร' },
      { year_th: 2569, month: 12, product_name: 'สุกร', value: 90, unit: 'บาท/กก.', province: 'กรุงเทพมหานคร' }
    ]
  },
  {
    feed: eggsFeed,
    rows: [
      { data_date: '2026-12-08T05:30:00Z', product_name: 'ไข่ไก่', value: 4.5, unit: 'บาท/ฟอง', country: 'ประเทศไทย' }
    ]
  },
  {
    feed: { ...eggsFeed, id: 'local-time-feed' },
    rows: [
      { data_date: '2026-12-08 12:00', product_name: 'ไข่ไก่', value: 4.6, unit: 'บาท/ฟอง' }
    ]
  }
];

const marketSample = buildMarketPayload({
  catalogRaw: mockCatalog,
  priceFeedResults,
  frequency: 'daily'
}, new Date('2026-12-08T06:00:00Z'));
assert.strictEqual(marketSample.summary.totalCatalogDatasets, 4, 'buildMarketPayload must report catalog total');
assert.strictEqual(marketSample.livePrices.length, 3, 'buildMarketPayload must include every dated daily feed, including products outside the crops dashboard');
assert.strictEqual(marketSample.livePrices[0].avgPrice, 15100, 'buildMarketPayload must parse NABC value and average only the latest daily date');
assert.strictEqual(marketSample.livePrices[0].minPrice, 13700, 'buildMarketPayload must compute minPrice from the latest daily records');
assert.strictEqual(marketSample.livePrices[0].maxPrice, 16500, 'buildMarketPayload must compute maxPrice');
assert.strictEqual(marketSample.livePrices[0].dataDate, '2026-12-08', 'daily view must report the actual latest source date');
assert.strictEqual(marketSample.livePrices[0].sourceName, 'ศูนย์ข้อมูลเกษตรแห่งชาติ');
assert.strictEqual(marketSample.livePrices[0].unit, 'บาท/ตัน');
assert(marketSample.livePrices[0].geographicScope.includes('ร้อยเอ็ด') && marketSample.livePrices[0].geographicScope.includes('ยโสธร'));
assert(!marketSample.livePrices[0].geographicScope.includes('ศรีสะเกษ'), 'daily view must not mislabel nationwide/reference prices as Sisaket prices');
assert.strictEqual(marketSample.livePrices[0].sourceDateState, 'date-only');
assert.strictEqual(formatMarketSourceDate(marketSample.livePrices[0]), '8 ธ.ค. 2569');
const formattedTimestamp = formatMarketSourceDate({
  sourceDateKind: 'timestamp',
  sourceDateState: 'valid',
  sourceDateRaw: '2000-01-01T00:00:00Z',
  sourceDateDisplay: '2000-01-01T00:00:00Z'
});
assert(formattedTimestamp.includes('1 ม.ค. 2543') && formattedTimestamp.includes('00:00:00 UTC'));
assert(!formattedTimestamp.includes('2000-01-01T'), 'formatted source timestamps should be readable without losing date, time, or timezone');
assert.strictEqual(formatMarketSourceDate({
  sourceDateKind: 'timestamp',
  sourceDateState: 'valid',
  sourceDateRaw: '2000-02-30T00:00:00Z'
}), 'วันที่ต้นทางไม่ถูกต้อง', 'invalid source timestamps must not be presented as valid dates');
assert.strictEqual(formatMarketSourceDate({ sourceDateState: 'missing' }), 'ไม่พบวันที่ในข้อมูลต้นทาง');
assert.strictEqual(formatMarketSourceAge(marketSample.livePrices[0], new Date('2026-12-08T06:00:00Z')), 'ลงวันที่วันนี้ (ไม่ระบุเวลา)');
assert.strictEqual(
  formatMarketSourceAge({ sourceDateState: 'date-only', sourceDate: '2026-12-01' }, new Date('2026-12-08T06:00:00Z')),
  'ลงวันที่ผ่านมา 7 วัน (ไม่ระบุเวลา)',
  'source-date age must be calculated dynamically without inventing a stale cutoff'
);

const weeklySample = buildMarketPayload({
  catalogRaw: mockCatalog,
  priceFeedResults,
  frequency: 'weekly'
}, new Date('2026-12-08T06:00:00Z'));
assert.strictEqual(weeklySample.livePrices.length, 1, 'weekly view must contain only weekly-feed records');
assert.strictEqual(weeklySample.livePrices[0].frequencyKey, 'weekly');

const monthlySample = buildMarketPayload({
  catalogRaw: mockCatalog,
  priceFeedResults,
  frequency: 'monthly'
}, new Date('2026-12-08T06:00:00Z'));
assert.strictEqual(monthlySample.livePrices.length, 1, 'monthly view must contain only monthly-feed records');
assert.strictEqual(monthlySample.livePrices[0].sourceDateKind, 'month-period', 'monthly period must not be fabricated into the first day of a month');
assert.strictEqual(monthlySample.livePrices[0].sourceDateDisplay, 'เดือน ธ.ค. 2569');

const emptyDailySample = buildMarketPayload({
  catalogRaw: mockCatalog,
  priceFeedResults: priceFeedResults.filter(result => result.feed.frequencyKey !== 'daily'),
  frequency: 'daily'
}, new Date('2026-12-08T06:00:00Z'));
assert.strictEqual(emptyDailySample.livePrices.length, 0, 'empty daily feed must not substitute weekly or monthly data');

const invalidDateFeed = {
  ...dailyFeed,
  id: 'invalid-date-feed',
  datasetTitle: 'ราคาพืชรายวัน วันที่ผิดพลาด'
};
const missingDateFeed = {
  ...dailyFeed,
  id: 'missing-date-feed',
  datasetTitle: 'ราคาพืชรายวัน ไม่มีวันที่'
};
const freshnessSample = buildMarketPayload({
  catalogRaw: mockCatalog,
  priceFeedResults: [
    { feed: invalidDateFeed, rows: [{ data_date: '2026-02-30', value: 10 }] },
    { feed: missingDateFeed, rows: [{ value: 11 }] },
    { feed: eggsFeed, rows: [{ data_date: '2026-12-08T05:30:00Z', value: 4.5 }] },
    { feed: { ...eggsFeed, id: 'local-time-feed' }, rows: [{ data_date: '2026-12-08 12:00', value: 4.6 }] }
  ],
  frequency: 'daily'
}, new Date('2026-12-08T06:00:00Z'));
assert.deepStrictEqual(
  freshnessSample.dateIssues.map(issue => issue.state).sort(),
  ['invalid', 'missing', 'unverifiable'],
  'missing, invalid, and timezone-ambiguous source dates must be reported explicitly'
);
assert.strictEqual(freshnessSample.livePrices[0].sourceDateDisplay, '2026-12-08T05:30:00Z');
assert.strictEqual(formatMarketSourceAge(freshnessSample.livePrices[0], new Date('2026-12-08T06:00:00Z')), 'ผ่านมา 30 นาที');
const unverifiableDate = freshnessSample.livePrices.find(item => item.cropKey === 'local-time-feed');
assert.strictEqual(unverifiableDate.sourceDateState, 'unverifiable', 'timestamps without a timezone must not get an invented age');
assert.strictEqual(formatMarketSourceAge(unverifiableDate, new Date('2026-12-08T06:00:00Z')), 'ตรวจสอบอายุไม่ได้ (ไม่ระบุเขตเวลา)');
const now = new Date('2026-12-08T06:00:00Z');
const timestampRecord = sourceTimestamp => ({ sourceDateState: 'valid', sourceTimestamp });
assert.strictEqual(
  getMarketFreshness(timestampRecord('2026-12-07T06:00:00Z'), 'daily', now).status,
  'within-interval',
  'a daily record exactly 24 hours old is not stale'
);
assert.strictEqual(
  getMarketFreshness(timestampRecord('2026-12-07T05:59:59Z'), 'daily', now).status,
  'stale',
  'a daily record older than 24 hours is stale'
);
assert.strictEqual(
  getMarketFreshness(timestampRecord('2026-12-01T06:00:00Z'), 'weekly', now).status,
  'within-interval',
  'a weekly record exactly seven days old is not stale'
);
assert.strictEqual(
  getMarketFreshness(timestampRecord('2026-12-01T05:59:59Z'), 'weekly', now).status,
  'stale',
  'a weekly record older than seven days is stale'
);
const monthlyNow = new Date('2026-12-31T12:00:00+07:00');
assert.strictEqual(
  getMarketFreshness(timestampRecord('2026-11-30T12:00:00+07:00'), 'monthly', monthlyNow).status,
  'within-interval',
  'a monthly timestamp exactly one calendar month old is not stale'
);
assert.strictEqual(
  getMarketFreshness(timestampRecord('2026-11-30T11:59:59+07:00'), 'monthly', monthlyNow).status,
  'stale',
  'a monthly timestamp older than one calendar month is stale'
);
assert.strictEqual(
  getMarketFreshness({ sourceDateState: 'period', sourceDateKind: 'month-period', sourcePeriodKey: '2026-10' }, 'monthly', now).status,
  'stale',
  'a monthly period more than one calendar month behind is stale'
);
assert.strictEqual(
  getMarketFreshness({ sourceDateState: 'period', sourceDateKind: 'month-period', sourcePeriodKey: '2026-11' }, 'monthly', now).status,
  'within-interval',
  'the previous monthly period is within one reporting interval'
);
assert.strictEqual(
  getMarketFreshness({ sourceDateState: 'period', sourceDateKind: 'week-period', sourcePeriodKey: '2026-W48' }, 'weekly', now).status,
  'unverifiable',
  'weekly periods with no confirmed week-boundary convention must not get an invented stale status'
);
assert.strictEqual(getMarketFreshness({ sourceDateState: 'date-only', sourceDate: '2026-12-01' }, 'daily', now).status, 'unverifiable');
assert.strictEqual(getMarketFreshness(unverifiableDate, 'daily', now).status, 'unverifiable');
assert.strictEqual(getMarketFreshness({ sourceDateState: 'missing' }, 'daily', now).status, 'unverifiable');
assert.strictEqual(getMarketFreshness({ sourceDateState: 'invalid' }, 'daily', now).status, 'unverifiable');
assert.strictEqual(getMarketCachePolicy('daily').browser, 'public, max-age=0, s-maxage=900, stale-while-revalidate=1800');
assert.strictEqual(getMarketCachePolicy('weekly').browser, 'public, max-age=0, s-maxage=3600, stale-while-revalidate=7200');
assert.strictEqual(getMarketCachePolicy('monthly').browser, 'public, max-age=0, s-maxage=21600, stale-while-revalidate=43200');
assert.strictEqual(getMarketCachePolicy('daily', true).browser, 'no-store, max-age=0, must-revalidate');
assert(getMarketCachePolicy('daily', true).cdn.includes('s-maxage=15'), 'explicit refresh must use a separate short CDN freshness window');

const { default: agroHandler } = await import('../api/agro.js');
const originalFetch = globalThis.fetch;
const originalCatalogUrl = process.env.OAE_CATALOG_API_URL;
const apiFetches = [];
process.env.OAE_CATALOG_API_URL = 'https://example.test/catalog';
globalThis.fetch = async input => {
  const url = String(input);
  apiFetches.push(url);
  if (url.startsWith(process.env.OAE_CATALOG_API_URL)) {
    return new Response(JSON.stringify(mockCatalog), { status: 200 });
  }
  const feed = feeds.find(item => item.url === url);
  const result = priceFeedResults.find(item => item.feed.id === feed?.id);
  if (!result) throw new Error(`Unexpected upstream request: ${url}`);
  return new Response(JSON.stringify({ data: result.rows }), { status: 200 });
};
function createMockResponse() {
  return {
    headers: {},
    statusCode: 0,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
    },
    json(payload) {
      this.body = payload;
      return payload;
    }
  };
}
try {
  const refreshResponse = createMockResponse();
  await agroHandler({
    method: 'GET',
    query: { type: 'market', frequency: 'daily', refresh: '1' }
  }, refreshResponse);
  assert.strictEqual(refreshResponse.statusCode, 200);
  assert.strictEqual(refreshResponse.body.frequency, 'daily');
  assert(refreshResponse.headers['Cache-Control'].includes('no-store'));
  assert(refreshResponse.headers['Vercel-CDN-Cache-Control'].includes('s-maxage=15'));
  assert(apiFetches.every(url => !url.includes('weekly-prices') && !url.includes('monthly-prices')), 'daily API requests must not fetch weekly/monthly feeds');
  assert.strictEqual(apiFetches.length, 3, 'explicit daily refresh must fetch catalog plus only the two daily price feeds');

  apiFetches.length = 0;
  const weeklyResponse = createMockResponse();
  await agroHandler({
    method: 'GET',
    query: { type: 'market', frequency: 'weekly' }
  }, weeklyResponse);
  assert(weeklyResponse.headers['Cache-Control'].includes('s-maxage=3600'), 'weekly responses must use their source-aware cache duration');
  assert.strictEqual(apiFetches.length, 2, 'weekly requests must fetch catalog plus weekly feeds only');
} finally {
  globalThis.fetch = originalFetch;
  if (originalCatalogUrl === undefined) delete process.env.OAE_CATALOG_API_URL;
  else process.env.OAE_CATALOG_API_URL = originalCatalogUrl;
}
const marketModuleSource = fs.readFileSync(path.join(ROOT, 'src', 'modules', 'market', 'MarketModule.jsx'), 'utf8');
assert(marketModuleSource.includes("query.set('refresh', '1')") && marketModuleSource.includes("cache: force ? 'no-store' : 'default'"));
const marketGridSource = fs.readFileSync(path.join(ROOT, 'src', 'modules', 'market', 'components', 'MarketLivePricesGrid.jsx'), 'utf8');
assert(marketGridSource.includes('getMarketFreshness') && marketGridSource.includes('freshness.statusLabel'));
const overviewSource = fs.readFileSync(path.join(ROOT, 'src', 'modules', 'overview', 'OverviewModule.jsx'), 'utf8');
assert(overviewSource.includes("query.set('refresh', '1')") && overviewSource.includes("cache: force ? 'no-store' : 'default'"));
const overviewMarketCardSource = fs.readFileSync(path.join(ROOT, 'src', 'modules', 'overview', 'components', 'MarketOverviewCard.jsx'), 'utf8');
assert(overviewMarketCardSource.includes('getMarketFreshness') && overviewMarketCardSource.includes('heroFreshness.statusLabel'));
assert(overviewMarketCardSource.includes('formatMarketSourceDate(heroItem)') && overviewMarketCardSource.includes('break-words'));
console.log('✅ Test 2 Passed: Market feeds stay frequency-specific, source values/date/provenance are preserved, and refresh caching is bounded');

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
