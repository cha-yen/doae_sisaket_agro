import { formatThaiDateTimeNow, formatThaiShortDate } from './weatherFormat.js';

export const MARKET_FREQUENCIES = ['daily', 'weekly', 'monthly', 'unknown'];

export const MARKET_FREQUENCY_LABELS = {
  daily: 'รายวัน',
  weekly: 'รายสัปดาห์',
  monthly: 'รายเดือน',
  unknown: 'ไม่ระบุรอบ'
};

export const MARKET_CACHE_TTL_SECONDS = {
  daily: 900,
  weekly: 3600,
  monthly: 21600,
  unknown: 900
};

export const MARKET_REFRESH_CACHE_SECONDS = 15;

const SISAKET_CROP_PATTERN = /ข้าว|หอมแดง|กระเทียม|พริก|ข้าวโพด|มันสำปะหลัง|อ้อย|ทุเรียน|ส้มโอ|มะพร้าว|ยางพารา|ปาล์ม/;
const THAI_SHORT_MONTHS = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

function getFrequency(title, url) {
  const source = `${title} ${url}`.toLowerCase();
  const matches = [];
  if (/รายวัน|daily/.test(source)) matches.push('daily');
  if (/รายสัปดาห์|รายอาทิตย์|weekly/.test(source)) matches.push('weekly');
  if (/รายเดือน|monthly/.test(source)) matches.push('monthly');
  return matches.length === 1 ? matches[0] : 'unknown';
}

function getText(value) {
  if (typeof value === 'string' || typeof value === 'number') return String(value).trim();
  if (value && typeof value === 'object') {
    return String(value.th || value.name || value.en || '').trim();
  }
  return '';
}

function validDateParts(value) {
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) return null;
  return { year, month, day };
}

function formatThaiDateWithYear(value) {
  const parts = validDateParts(value);
  if (!parts) return value || '-';
  return `${parts.day} ${THAI_SHORT_MONTHS[parts.month - 1]} ${parts.year + 543}`;
}

function normalizeYear(value) {
  const year = Number(value);
  if (!Number.isInteger(year) || year < 1) return null;
  return year > 2400 ? year - 543 : year;
}

function extractSourceDate(row, frequency) {
  const sourceDateFields = [
    'data_date',
    'report_datetime',
    'report_date',
    'observation_datetime',
    'observation_date',
    'date_time',
    'datetime',
    'date'
  ];
  const sourceField = sourceDateFields.find(field => row?.[field] !== undefined && row?.[field] !== null && String(row[field]).trim());
  if (sourceField) {
    const raw = String(row[sourceField]).trim();
    const datePart = raw.slice(0, 10);
    if (validDateParts(raw)) {
      return {
        sourceDateField: sourceField,
        sourceDateRaw: raw,
        sourceDate: raw,
        sourceDateKind: 'date',
        sourceDateState: 'date-only',
        sourceDateDisplay: formatThaiDateWithYear(raw),
        sourceTimestamp: '',
        groupKey: raw,
        sortValue: raw
      };
    }

    const zonedTimestamp = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(raw);
    const localTimestamp = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(raw);
    const timestamp = Date.parse(raw);
    if (zonedTimestamp && validDateParts(datePart) && Number.isFinite(timestamp)) {
      return {
        sourceDateField: sourceField,
        sourceDateRaw: raw,
        sourceDate: datePart,
        sourceDateKind: 'timestamp',
        sourceDateState: 'valid',
        sourceDateDisplay: raw,
        sourceTimestamp: new Date(timestamp).toISOString(),
        groupKey: datePart,
        sortValue: timestamp
      };
    }
    if (localTimestamp && validDateParts(datePart)) {
      return {
        sourceDateField: sourceField,
        sourceDateRaw: raw,
        sourceDate: datePart,
        sourceDateKind: 'timestamp-without-timezone',
        sourceDateState: 'unverifiable',
        sourceDateDisplay: `${raw} (ไม่ระบุเขตเวลา)`,
        sourceTimestamp: '',
        groupKey: datePart,
        sortValue: raw.replace(' ', 'T')
      };
    }

    return {
      sourceDateField: sourceField,
      sourceDateRaw: raw,
      sourceDate: '',
      sourceDateKind: 'invalid',
      sourceDateState: 'invalid',
      sourceDateDisplay: 'วันที่ต้นทางไม่ถูกต้อง',
      sourceTimestamp: '',
      groupKey: '',
      sortValue: ''
    };
  }

  const year = normalizeYear(row?.year_th ?? row?.year);
  const month = Number(row?.month);
  if (year && Number.isInteger(month) && month >= 1 && month <= 12 && frequency === 'monthly') {
    const period = `${year}-${String(month).padStart(2, '0')}`;
    return {
      sourceDateField: 'year/month',
      sourceDateRaw: `${row?.year_th ?? row?.year}-${row?.month}`,
      sourceDate: '',
      sourceDateKind: 'month-period',
      sourceDateState: 'period',
      sourceDateDisplay: `เดือน ${THAI_SHORT_MONTHS[month - 1]} ${year + 543}`,
      sourceTimestamp: '',
      groupKey: period,
      sortValue: period
    };
  }

  const week = Number(row?.week ?? row?.week_no ?? row?.week_number);
  if (year && Number.isInteger(week) && week >= 1 && week <= 53 && frequency === 'weekly') {
    const period = `${year}-W${String(week).padStart(2, '0')}`;
    return {
      sourceDateField: 'year/week',
      sourceDateRaw: `${row?.year_th ?? row?.year}-W${week}`,
      sourceDate: '',
      sourceDateKind: 'week-period',
      sourceDateState: 'period',
      sourceDateDisplay: `สัปดาห์ที่ ${week} ปี ${year + 543}`,
      sourceTimestamp: '',
      groupKey: period,
      sortValue: period
    };
  }

  return {
    sourceDateField: '',
    sourceDateRaw: '',
    sourceDate: '',
    sourceDateKind: 'missing',
    sourceDateState: 'missing',
    sourceDateDisplay: 'ไม่พบวันที่ในข้อมูลต้นทาง',
    sourceTimestamp: '',
    groupKey: '',
    sortValue: ''
  };
}

export function formatMarketSourceDate(record = {}) {
  if (record.sourceDateState === 'valid' && record.sourceDateKind === 'timestamp') {
    const raw = String(record.sourceDateRaw || '');
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(\.\d+)?)?(Z|([+-])(\d{2}):(\d{2}))$/i);
    const dateParts = validDateParts(raw.slice(0, 10));
    if (
      !match ||
      !dateParts ||
      !Number.isFinite(Date.parse(raw)) ||
      Number(match[4]) > 23 ||
      Number(match[5]) > 59 ||
      Number(match[6] || 0) > 59 ||
      (match[10] && Number(match[10]) > 23) ||
      (match[11] && Number(match[11]) > 59)
    ) return 'วันที่ต้นทางไม่ถูกต้อง';

    const dateLabel = new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(Date.UTC(dateParts.year, dateParts.month - 1, dateParts.day)));
    const timeLabel = `${match[4]}:${match[5]}${match[6] ? `:${match[6]}${match[7] || ''}` : ''}`;
    const zoneLabel = match[8].toUpperCase() === 'Z'
      ? 'UTC'
      : `UTC${match[9]}${match[10]}:${match[11]}`;
    return `${dateLabel} ${timeLabel} ${zoneLabel}`;
  }

  if (record.sourceDateState === 'invalid') return record.sourceDateDisplay || 'วันที่ต้นทางไม่ถูกต้อง';
  return record.sourceDateDisplay || 'ไม่พบวันที่ในข้อมูลต้นทาง';
}

function extractNumericPrice(row, frequency) {
  const fieldByFrequency = {
    daily: 'day_price',
    weekly: 'week_price',
    monthly: 'month_price'
  };
  const candidates = [row?.value, row?.[fieldByFrequency[frequency]]];
  for (const candidate of candidates) {
    if (candidate === null || candidate === undefined || candidate === '') continue;
    const n = Number(String(candidate).replace(/,/g, '').trim());
    if (Number.isFinite(n) && n > 0) return n;
  }
  return 0;
}

function round2(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number * 100) / 100 : 0;
}

function compareSourceDates(a, b) {
  if (typeof a.sortValue === 'number' && typeof b.sortValue === 'number') {
    return b.sortValue - a.sortValue;
  }
  return String(b.sortValue).localeCompare(String(a.sortValue));
}

function getGeographicScope(rows) {
  const countries = new Set();
  const regions = new Set();
  const provinces = new Set();
  const markets = new Set();
  for (const row of rows) {
    const country = getText(row?.country_name || row?.country);
    const region = getText(row?.region_name || row?.region);
    const province = getText(row?.province_name || row?.province);
    const market = getText(row?.market_name || row?.market);
    if (country) countries.add(country);
    if (region) regions.add(region);
    if (province) provinces.add(province);
    if (market) markets.add(market);
  }
  const formatValues = values => {
    const list = Array.from(values);
    if (list.length <= 4) return list.join(', ');
    return `${list.slice(0, 3).join(', ')} และอีก ${list.length - 3} พื้นที่`;
  };
  const detail = provinces.size
    ? formatValues(provinces)
    : regions.size
      ? formatValues(regions)
      : markets.size
        ? `ตลาด ${formatValues(markets)}`
        : '';
  const countryLabel = formatValues(countries);
  if (countryLabel && detail) return `${countryLabel} · ${detail}`;
  if (countryLabel) return `ประเทศ ${countryLabel}`;
  if (detail) return detail;
  return 'ไม่ระบุพื้นที่ในข้อมูลต้นทาง';
}

function getSourceObservationAge(record, nowDate = new Date()) {
  if (record.sourceDateState === 'date-only' && record.sourceDate) {
    const parts = validDateParts(record.sourceDate);
    if (!parts) return 'ตรวจสอบอายุข้อมูลไม่ได้';
    const nowParts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(nowDate);
    const get = type => nowParts.find(part => part.type === type)?.value || '';
    const today = `${get('year')}-${get('month')}-${get('day')}`;
    const todayParts = validDateParts(today);
    const dayDiff = Math.floor(
      (Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day) -
        Date.UTC(parts.year, parts.month - 1, parts.day)) / 86400000
    );
    if (dayDiff < 0) return 'วันที่ต้นทางอยู่ในอนาคต; ตรวจสอบอายุไม่ได้';
    return dayDiff === 0 ? 'ลงวันที่วันนี้ (ไม่ระบุเวลา)' : `ลงวันที่ผ่านมา ${dayDiff} วัน (ไม่ระบุเวลา)`;
  }

  if (record.sourceDateState === 'valid' && record.sourceTimestamp) {
    const sourceMs = Date.parse(record.sourceTimestamp);
    const ageMs = nowDate.getTime() - sourceMs;
    if (!Number.isFinite(ageMs)) return 'ตรวจสอบอายุข้อมูลไม่ได้';
    if (ageMs < 0) return 'เวลาในข้อมูลต้นทางอยู่ในอนาคต; ตรวจสอบอายุไม่ได้';
    if (ageMs < 60000) return 'ผ่านมาน้อยกว่า 1 นาที';
    const ageMinutes = Math.floor(ageMs / 60000);
    if (ageMinutes < 60) return `ผ่านมา ${ageMinutes} นาที`;
    const ageHours = Math.floor(ageMinutes / 60);
    if (ageHours < 48) return `ผ่านมา ${ageHours} ชั่วโมง`;
    return `ผ่านมา ${Math.floor(ageHours / 24)} วัน`;
  }

  if (record.sourceDateState === 'period') return 'ระบุเป็นรอบข้อมูล ไม่มีเวลารายงาน';
  if (record.sourceDateState === 'unverifiable') return 'ตรวจสอบอายุไม่ได้ (ไม่ระบุเขตเวลา)';
  return record.sourceDateState === 'invalid'
    ? 'ตรวจสอบอายุไม่ได้ (วันที่ต้นทางไม่ถูกต้อง)'
    : 'ตรวจสอบอายุไม่ได้ (ไม่มีวันที่ต้นทาง)';
}

function getBangkokDateTimeParts(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
    hourCycle: 'h23'
  }).formatToParts(date);
  const get = type => parts.find(part => part.type === type)?.value || '00';
  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
    millisecond: get('fractionalSecond')
  };
}

function getOneBangkokCalendarMonthAgo(nowDate) {
  const parts = getBangkokDateTimeParts(nowDate);
  const monthIndex = parts.month - 2;
  const year = parts.year + Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12 + 1;
  const day = Math.min(parts.day, new Date(Date.UTC(year, month, 0)).getUTCDate());
  const monthText = String(month).padStart(2, '0');
  const dayText = String(day).padStart(2, '0');
  const timestamp = `${year}-${monthText}-${dayText}T${parts.hour}:${parts.minute}:${parts.second}.${parts.millisecond}+07:00`;
  return Date.parse(timestamp);
}

function getMonthPeriodAgeStatus(record, nowDate) {
  const match = String(record.sourcePeriodKey || '').match(/^(\d{4})-(\d{2})$/);
  if (!match) return 'unverifiable';
  const sourceYear = Number(match[1]);
  const sourceMonth = Number(match[2]);
  if (sourceMonth < 1 || sourceMonth > 12) return 'unverifiable';
  const nowParts = getBangkokDateTimeParts(nowDate);
  const monthDifference = (nowParts.year - sourceYear) * 12 + nowParts.month - sourceMonth;
  if (monthDifference < 0) return 'unverifiable';
  return monthDifference > 1 ? 'stale' : 'within-interval';
}

export function getMarketFreshness(record, frequency = 'unknown', nowDate = new Date()) {
  const ageLabel = getSourceObservationAge(record || {}, nowDate);
  let status = 'unverifiable';

  if (record?.sourceDateState === 'valid' && record?.sourceTimestamp) {
    const sourceMs = Date.parse(record.sourceTimestamp);
    if (Number.isFinite(sourceMs) && sourceMs <= nowDate.getTime()) {
      if (frequency === 'daily') {
        status = nowDate.getTime() - sourceMs > 24 * 60 * 60 * 1000 ? 'stale' : 'within-interval';
      } else if (frequency === 'weekly') {
        status = nowDate.getTime() - sourceMs > 7 * 24 * 60 * 60 * 1000 ? 'stale' : 'within-interval';
      } else if (frequency === 'monthly') {
        status = sourceMs < getOneBangkokCalendarMonthAgo(nowDate) ? 'stale' : 'within-interval';
      }
    }
  } else if (
    record?.sourceDateState === 'period' &&
    record?.sourceDateKind === 'month-period' &&
    frequency === 'monthly'
  ) {
    status = getMonthPeriodAgeStatus(record, nowDate);
  }

  return {
    status,
    ageLabel,
    statusLabel: status === 'stale'
      ? 'ข้อมูลเกินรอบรายงาน'
      : status === 'within-interval'
        ? 'อยู่ในรอบรายงาน'
        : 'ตรวจสอบสถานะรอบรายงานไม่ได้จากข้อมูลต้นทาง'
  };
}

export function extractMarketPriceFeeds(catalogRaw) {
  const datasets = Array.isArray(catalogRaw?.result?.results) ? catalogRaw.result.results : [];
  return datasets.flatMap(dataset => {
    const title = String(dataset?.title || '');
    if (!/ราคา|price/i.test(title)) return [];
    const resource = (Array.isArray(dataset?.resources) ? dataset.resources : []).find(
      item => String(item?.format || '').toUpperCase() === 'JSON' &&
        typeof item?.url === 'string' &&
        item.url.startsWith('http')
    );
    if (!resource) return [];
    const frequencyKey = getFrequency(title, resource.url);
    const id = String(dataset?.id || resource.url);
    return [{
      id,
      cropKey: id,
      cropName: title,
      datasetTitle: title,
      sourceName: dataset?.organization?.title || 'ศูนย์ข้อมูลเกษตรแห่งชาติ (NABC)',
      frequencyKey,
      frequency: MARKET_FREQUENCY_LABELS[frequencyKey],
      url: resource.url,
      isSisaketCrop: SISAKET_CROP_PATTERN.test(title)
    }];
  });
}

export function formatMarketSourceAge(record, nowDate = new Date()) {
  return getSourceObservationAge(record || {}, nowDate);
}

export function getMarketCachePolicy(frequency = 'daily', forceRefresh = false) {
  if (forceRefresh) {
    const ttl = MARKET_REFRESH_CACHE_SECONDS;
    return {
      browser: 'no-store, max-age=0, must-revalidate',
      cdn: `public, s-maxage=${ttl}, stale-while-revalidate=0`
    };
  }
  const ttl = MARKET_CACHE_TTL_SECONDS[frequency] || MARKET_CACHE_TTL_SECONDS.unknown;
  return {
    browser: `public, max-age=0, s-maxage=${ttl}, stale-while-revalidate=${ttl * 2}`,
    cdn: ''
  };
}

export function buildMarketPayload(
  { catalogRaw = null, priceFeedResults = [], frequency = 'daily' },
  nowDate = new Date()
) {
  const selectedFrequency = MARKET_FREQUENCIES.includes(frequency) ? frequency : 'daily';
  const rawDatasets = Array.isArray(catalogRaw?.result?.results) ? catalogRaw.result.results : [];
  const totalCatalogDatasets = Number(catalogRaw?.result?.count) || rawDatasets.length;

  const catalog = rawDatasets.map(dataset => {
    const title = String(dataset?.title || '-');
    const resources = Array.isArray(dataset?.resources) ? dataset.resources : [];
    const formats = Array.from(
      new Set(resources.map(resource => String(resource?.format || '').toUpperCase()).filter(Boolean))
    );
    const primaryResource = resources.find(resource => String(resource?.format || '').toUpperCase() === 'JSON') || resources[0] || null;
    const modifiedDate = dataset?.metadata_modified ? String(dataset.metadata_modified).slice(0, 10) : '';
    return {
      id: dataset?.id || title,
      title,
      org: dataset?.organization?.title || 'สำนักงานเศรษฐกิจการเกษตร (สศก.)',
      modifiedDate,
      modifiedThai: modifiedDate ? formatThaiShortDate(modifiedDate) : '-',
      isSisaketCrop: SISAKET_CROP_PATTERN.test(title),
      formats,
      resourceUrl: primaryResource?.url || ''
    };
  });

  const matchingResults = (Array.isArray(priceFeedResults) ? priceFeedResults : [])
    .filter(result => result?.feed?.frequencyKey === selectedFrequency);
  const dateIssues = [];
  const livePrices = matchingResults
    .map(({ feed, rows }) => {
      const sourceRows = Array.isArray(rows) ? rows : [];
      const mappedRows = sourceRows.map(row => ({
        row,
        price: extractNumericPrice(row, selectedFrequency),
        record: extractSourceDate(row, selectedFrequency)
      }));
      const priceRows = mappedRows.filter(item => item.price > 0);
      const validRows = priceRows.filter(item => item.record.groupKey && item.record.sortValue !== '');
      const dateIssueCounts = new Map();
      priceRows.forEach(item => {
        const state = item.record.sourceDateState;
        if (['invalid', 'missing', 'unverifiable'].includes(state)) {
          dateIssueCounts.set(state, (dateIssueCounts.get(state) || 0) + 1);
        }
      });
      dateIssueCounts.forEach((recordCount, state) => {
        dateIssues.push({
          feedId: feed.id,
          datasetTitle: feed.datasetTitle,
          frequency: feed.frequency,
          state,
          recordCount
        });
      });
      if (validRows.length === 0) {
        return null;
      }

      validRows.sort((a, b) => compareSourceDates(a.record, b.record));
      const latestGroupKey = validRows[0].record.groupKey;
      const latestRows = validRows.filter(item => item.record.groupKey === latestGroupKey);
      const latestRecord = [...latestRows].sort((a, b) => compareSourceDates(a.record, b.record))[0].record;
      const prices = latestRows.map(item => item.price);
      const avgPrice = round2(prices.reduce((sum, price) => sum + price, 0) / prices.length);
      const minPrice = round2(Math.min(...prices));
      const maxPrice = round2(Math.max(...prices));
      const geographicScope = getGeographicScope(latestRows.map(item => item.row));
      const sampleMarkets = latestRows.slice(0, 3).map(item => ({
        market: getText(item.row?.market_name || item.row?.market) || getText(item.row?.province || item.row?.province_name) || 'ไม่ระบุจุดตลาด',
        province: getText(item.row?.province || item.row?.province_name),
        price: round2(item.price)
      }));

      return {
        cropKey: feed.id,
        cropName: feed.cropName,
        productName: getText(latestRows[0].row?.product_name) || feed.datasetTitle,
        datasetTitle: feed.datasetTitle,
        sourceName: feed.sourceName,
        group: 'สินค้าเกษตร',
        tone: 'amber',
        frequency: feed.frequency,
        frequencyKey: selectedFrequency,
        avgPrice,
        minPrice,
        maxPrice,
        unit: getText(latestRows[0].row?.unit) || 'ไม่ระบุหน่วยในข้อมูลต้นทาง',
        dataDate: latestRecord.sourceDate,
        dataDateThai: latestRecord.sourceDate
          ? formatThaiDateWithYear(latestRecord.sourceDate)
          : latestRecord.sourceDateDisplay,
        sourcePeriodKey: latestRecord.groupKey,
        sourceDate: latestRecord.sourceDate,
        sourceDateRaw: latestRecord.sourceDateRaw,
        sourceDateKind: latestRecord.sourceDateKind,
        sourceDateState: latestRecord.sourceDateState,
        sourceDateDisplay: latestRecord.sourceDateDisplay,
        sourceTimestamp: latestRecord.sourceTimestamp,
        geographicScope,
        marketsCount: latestRows.length,
        sampleMarkets,
        sourceUrl: feed.url
      };
    })
    .filter(Boolean);

  const sisaketMatchedCount = catalog.filter(item => item.isSisaketCrop).length;
  const latestPriceRecord = [...livePrices].sort((a, b) => b.sourcePeriodKey.localeCompare(a.sourcePeriodKey))[0];
  const latestPriceDate = latestPriceRecord?.dataDate || '';

  return {
    source: 'สำนักงานเศรษฐกิจการเกษตร (สศก.) · ศูนย์ข้อมูลเกษตรแห่งชาติ (NABC)',
    frequency: selectedFrequency,
    frequencyLabel: MARKET_FREQUENCY_LABELS[selectedFrequency],
    fetchedAt: nowDate.toISOString(),
    fetchedAtThai: formatThaiDateTimeNow(nowDate),
    summary: {
      totalCatalogDatasets,
      sisaketMatchedCount,
      liveCropCount: livePrices.length,
      priceFeedCount: matchingResults.length,
      latestPriceDate,
      latestPriceDateThai: latestPriceRecord?.sourceDateDisplay || '-'
    },
    livePrices,
    dateIssues,
    catalog
  };
}
