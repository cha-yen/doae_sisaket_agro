import { formatThaiDateTimeNow, formatThaiShortDate } from './weatherFormat.js';

const PRIORITY_FEED_RULES = [
  {
    cropKey: 'jasmine-rice',
    cropName: 'ข้าวขาวดอกมะลิ 105',
    group: 'สินค้าข้าว',
    tone: 'amber',
    pattern: /ข้าวเปลือกเจ้าหอมมะลิ|ข้าวหอมมะลิ/
  },
  {
    cropKey: 'cassava',
    cropName: 'มันสำปะหลังโรงงาน',
    group: 'พืชไร่',
    tone: 'orange',
    pattern: /มันสำปะหลังสด|สินค้ามันสำปะหลัง/
  },
  {
    cropKey: 'maize',
    cropName: 'ข้าวโพดเลี้ยงสัตว์',
    group: 'พืชไร่',
    tone: 'amber',
    pattern: /ข้าวโพดเลี้ยงสัตว์/
  },
  {
    cropKey: 'rubber',
    cropName: 'ยางพารา',
    group: 'ไม้ยืนต้น',
    tone: 'teal',
    pattern: /สินค้ายางพารา/
  },
  {
    cropKey: 'oil-palm',
    cropName: 'ปาล์มน้ำมัน',
    group: 'ไม้ยืนต้น',
    tone: 'emerald',
    pattern: /ผลปาล์มน้ำมัน|สินค้าปาล์มน้ำมัน/
  },
  {
    cropKey: 'coconut',
    cropName: 'มะพร้าว',
    group: 'ไม้ยืนต้น',
    tone: 'sky',
    pattern: /มะพร้าวแห้ง|สินค้ามะพร้าว/
  }
];

const SISAKET_CROP_PATTERN = /ข้าว|หอมแดง|กระเทียม|พริก|ข้าวโพด|มันสำปะหลัง|อ้อย|ทุเรียน|ส้มโอ|มะพร้าว|ยางพารา|ปาล์ม/;

function detectFrequency(title, url) {
  if (/รายวัน|ตลาดกลาง/.test(title) || /daily-prices/.test(url)) return { label: 'รายวัน', rank: 3 };
  if (/รายสัปดาห์/.test(title) || /weekly-prices/.test(url)) return { label: 'รายสัปดาห์', rank: 2 };
  return { label: 'รายเดือน', rank: 1 };
}

function round2(val) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

export function extractPriorityPriceFeeds(catalogRaw) {
  const results = Array.isArray(catalogRaw?.result?.results) ? catalogRaw.result.results : [];
  const chosen = new Map();

  for (const ds of results) {
    const title = String(ds?.title || '');
    const jsonRes = (ds?.resources || []).find(
      r => String(r?.format || '').toUpperCase() === 'JSON' && typeof r?.url === 'string' && r.url.startsWith('http')
    );
    if (!jsonRes) continue;

    for (const rule of PRIORITY_FEED_RULES) {
      if (!rule.pattern.test(title)) continue;
      const freq = detectFrequency(title, jsonRes.url);
      const prev = chosen.get(rule.cropKey);
      if (!prev || freq.rank > prev.rank) {
        chosen.set(rule.cropKey, {
          cropKey: rule.cropKey,
          cropName: rule.cropName,
          group: rule.group,
          tone: rule.tone,
          datasetTitle: title,
          frequency: freq.label,
          rank: freq.rank,
          url: jsonRes.url
        });
      }
      break;
    }
  }

  return PRIORITY_FEED_RULES
    .map(r => chosen.get(r.cropKey))
    .filter(Boolean);
}

function extractNumericPrice(row) {
  const candidates = [
    row?.day_price,
    row?.week_price,
    row?.month_price,
    row?.price,
    row?.price_avg,
    row?.avg_price,
    row?.price_min
  ];
  for (const c of candidates) {
    const n = Number(c);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return 0;
}

function extractRowDate(row) {
  if (row?.data_date) return String(row.data_date).slice(0, 10);
  if (row?.date) return String(row.date).slice(0, 10);
  if (row?.year_th && row?.month) {
    const y = Number(row.year_th) > 2400 ? Number(row.year_th) - 543 : Number(row.year_th);
    const m = String(row.month).padStart(2, '0');
    const d = String(row.day || '01').padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return '';
}

export function buildMarketPayload(
  { catalogRaw = null, priceFeedResults = [] },
  nowDate = new Date()
) {
  const rawDatasets = Array.isArray(catalogRaw?.result?.results) ? catalogRaw.result.results : [];
  const totalCatalogDatasets = Number(catalogRaw?.result?.count) || rawDatasets.length;

  const catalog = rawDatasets.map(ds => {
    const title = String(ds?.title || '-');
    const resources = Array.isArray(ds?.resources) ? ds.resources : [];
    const formats = Array.from(
      new Set(resources.map(r => String(r?.format || '').toUpperCase()).filter(Boolean))
    );
    const primaryRes = resources.find(r => String(r?.format || '').toUpperCase() === 'JSON') || resources[0] || null;
    const modDate = ds?.metadata_modified ? String(ds.metadata_modified).slice(0, 10) : '';
    return {
      id: ds?.id || title,
      title,
      org: ds?.organization?.title || 'สำนักงานเศรษฐกิจการเกษตร (สศก.)',
      modifiedDate: modDate,
      modifiedThai: modDate ? formatThaiShortDate(modDate) : '-',
      isSisaketCrop: SISAKET_CROP_PATTERN.test(title),
      formats,
      resourceUrl: primaryRes?.url || ''
    };
  });

  const livePrices = (Array.isArray(priceFeedResults) ? priceFeedResults : [])
    .map(({ feed, rows }) => {
      const validRows = (Array.isArray(rows) ? rows : [])
        .map(r => ({
          price: extractNumericPrice(r),
          date: extractRowDate(r),
          productName: r?.product_name || feed.cropName,
          marketName: r?.market_name || '',
          province: r?.province || '',
          unit: r?.unit || 'บาท/กก.'
        }))
        .filter(r => r.price > 0);

      if (validRows.length === 0) return null;

      validRows.sort((a, b) => b.date.localeCompare(a.date));
      const latestDate = validRows[0].date;
      const latestRows = latestDate
        ? validRows.filter(r => r.date === latestDate)
        : validRows;

      const prices = latestRows.map(r => r.price);
      const avgPrice = round2(prices.reduce((s, p) => s + p, 0) / prices.length);
      const minPrice = round2(Math.min(...prices));
      const maxPrice = round2(Math.max(...prices));
      const sampleMarkets = latestRows
        .slice(0, 3)
        .map(r => ({
          market: r.marketName || r.province || 'ตลาดอ้างอิง สศก.',
          province: r.province || '',
          price: round2(r.price)
        }));

      return {
        cropKey: feed.cropKey,
        cropName: feed.cropName,
        productName: latestRows[0].productName,
        group: feed.group,
        tone: feed.tone,
        frequency: feed.frequency,
        avgPrice,
        minPrice,
        maxPrice,
        unit: latestRows[0].unit,
        dataDate: latestDate,
        dataDateThai: latestDate ? formatThaiShortDate(latestDate) : '-',
        marketsCount: latestRows.length,
        sampleMarkets,
        sourceUrl: feed.url
      };
    })
    .filter(Boolean);

  const sisaketMatchedCount = catalog.filter(c => c.isSisaketCrop).length;
  const latestDates = livePrices.map(p => p.dataDate).filter(Boolean).sort().reverse();
  const latestPriceDate = latestDates[0] || '';

  return {
    source: 'สำนักงานเศรษฐกิจการเกษตร (สศก.) · ศูนย์ข้อมูลเกษตรแห่งชาติ (NABC)',
    fetchedAt: nowDate.toISOString(),
    fetchedAtThai: formatThaiDateTimeNow(nowDate),
    summary: {
      totalCatalogDatasets,
      sisaketMatchedCount,
      liveCropCount: livePrices.length,
      latestPriceDate,
      latestPriceDateThai: latestPriceDate ? formatThaiShortDate(latestPriceDate) : '-'
    },
    livePrices,
    catalog
  };
}
