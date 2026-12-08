import { formatThaiDateTimeNow, formatThaiShortDate } from './weatherFormat.js';

export const THAI_PM25_THRESHOLD = 37.5;

export function getThaiPm25Level(pm25Val) {
  const v = Number(pm25Val) || 0;
  if (v <= 15) {
    return {
      key: 'excellent',
      label: 'ดีมาก',
      color: '#0284c7',
      bgCls: 'bg-sky-50 text-sky-700 border-sky-200/70',
      advice: 'คุณภาพอากาศดีมาก เหมาะสมต่อการทำงานเกษตรและกิจกรรมกลางแจ้งตามปกติ'
    };
  }
  if (v <= 25) {
    return {
      key: 'good',
      label: 'ดี',
      color: '#10b981',
      bgCls: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
      advice: 'คุณภาพอากาศดี สามารถปฏิบัติงานเกษตรกลางแจ้งได้ตามปกติ'
    };
  }
  if (v <= 37.5) {
    return {
      key: 'moderate',
      label: 'ปานกลาง',
      color: '#f59e0b',
      bgCls: 'bg-amber-50 text-amber-800 border-amber-200/70',
      advice: 'กลุ่มเสี่ยงควรสังเกตอาการผิดปกติหากทำงานกลางแจ้งเป็นเวลานาน'
    };
  }
  if (v <= 75) {
    return {
      key: 'unhealthy-sensitive',
      label: 'เริ่มมีผลกระทบต่อสุขภาพ',
      color: '#f97316',
      bgCls: 'bg-orange-50 text-orange-800 border-orange-200/70',
      advice: 'ลดระยะเวลาทำงานกลางแจ้ง สวมหน้ากากป้องกันฝุ่น และงดเผาในที่โล่ง'
    };
  }
  return {
    key: 'unhealthy',
    label: 'มีผลกระทบต่อสุขภาพ',
    color: '#e11d48',
    bgCls: 'bg-rose-50 text-rose-700 border-rose-200/70',
    advice: 'หลีกเลี่ยงงานกลางแจ้ง สวมหน้ากาก N95 และงดการเผาเศษวัสดุเกษตรทันที'
  };
}

function round1(val) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : 0;
}

function getBangkokHourPrefix(nowDate) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false
  }).formatToParts(nowDate);
  const get = type => parts.find(p => p.type === type)?.value || '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:00`;
}

function buildHourly48(hourly, nowIsoPrefix) {
  const times = Array.isArray(hourly?.time) ? hourly.time : [];
  if (times.length === 0) return [];
  let nowIdx = times.findIndex(t => t >= nowIsoPrefix);
  if (nowIdx === -1) nowIdx = Math.max(0, times.length - 24);
  const startIdx = Math.max(0, Math.min(nowIdx - 24, Math.max(0, times.length - 48)));
  const sliceTimes = times.slice(startIdx, startIdx + 48);
  return sliceTimes.map((t, offset) => {
    const idx = startIdx + offset;
    const hourStr = t.slice(11, 16) || '00:00';
    const shortDate = formatThaiShortDate(t.slice(0, 10));
    return {
      time: t,
      hourLabel: hourStr,
      label: `${shortDate} ${hourStr}`,
      isForecast: t > nowIsoPrefix,
      pm25: round1(hourly.pm2_5?.[idx]),
      pm10: round1(hourly.pm10?.[idx]),
      usAqi: Math.round(Number(hourly.us_aqi?.[idx]) || 0)
    };
  });
}

export function buildAirQualityPayload(rawBatch, districts22, nowDate = new Date()) {
  const batch = Array.isArray(rawBatch) ? rawBatch : (rawBatch ? [rawBatch] : []);
  const nowIsoPrefix = getBangkokHourPrefix(nowDate);

  const districts = districts22.map((dist, idx) => {
    const item = batch[idx] || batch[0] || {};
    const cur = item.current || {};
    const pm25 = round1(cur.pm2_5);
    const pm10 = round1(cur.pm10);
    const usAqi = Math.round(Number(cur.us_aqi) || 0);
    const level = getThaiPm25Level(pm25);
    return {
      id: dist.id,
      name: dist.name,
      lat: dist.lat,
      lon: dist.lon,
      pm25,
      pm10,
      usAqi,
      level,
      hourly48: buildHourly48(item.hourly, nowIsoPrefix)
    };
  });

  const avgPm25 = districts.length > 0
    ? round1(districts.reduce((sum, d) => sum + d.pm25, 0) / districts.length)
    : 0;
  const avgPm10 = districts.length > 0
    ? round1(districts.reduce((sum, d) => sum + d.pm10, 0) / districts.length)
    : 0;
  const avgUsAqi = districts.length > 0
    ? Math.round(districts.reduce((sum, d) => sum + d.usAqi, 0) / districts.length)
    : 0;

  const sortedDesc = [...districts].sort((a, b) => (b.pm25 - a.pm25) || a.name.localeCompare(b.name, 'th'));
  const highestDistrict = sortedDesc[0] || null;
  const lowestDistrict = sortedDesc[sortedDesc.length - 1] || null;
  const exceedCount = districts.filter(d => d.pm25 > THAI_PM25_THRESHOLD).length;
  const level = getThaiPm25Level(avgPm25);

  return {
    source: 'Open-Meteo Air Quality API',
    standard: 'เกณฑ์มาตรฐาน PM2.5 กรมควบคุมมลพิษ (37.5 µg/m³)',
    thresholdPm25: THAI_PM25_THRESHOLD,
    fetchedAt: nowDate.toISOString(),
    fetchedAtThai: formatThaiDateTimeNow(nowDate),
    province: {
      name: 'ศรีสะเกษ',
      avgPm25,
      avgPm10,
      avgUsAqi,
      level,
      exceedCount,
      highestDistrict: highestDistrict ? { name: highestDistrict.name, pm25: highestDistrict.pm25, level: highestDistrict.level } : null,
      lowestDistrict: lowestDistrict ? { name: lowestDistrict.name, pm25: lowestDistrict.pm25, level: lowestDistrict.level } : null
    },
    districts
  };
}

export function buildGistdaAirQualityPayload(gistdaRaw, districts22, nowDate = new Date()) {
  const rows = Array.isArray(gistdaRaw?.data) ? gistdaRaw.data : [];
  const lookup = new Map();
  for (const row of rows) {
    const key = String(row?.ap_tn || '').replace(/^อำเภอ/, '').trim();
    if (key) lookup.set(key, row);
  }

  let latestDt = '';
  const districts = districts22.map(dist => {
    const match = lookup.get(dist.name) || null;
    const pm25 = round1(match?.pm25 ?? 0);
    const pm25Avg24hr = round1(match?.pm25Avg24hr ?? pm25);
    if (match?.dt && (!latestDt || String(match.dt) > latestDt)) {
      latestDt = String(match.dt);
    }
    const level = getThaiPm25Level(pm25);
    return {
      id: dist.id,
      name: dist.name,
      lat: dist.lat,
      lon: dist.lon,
      pm25,
      pm25Avg24hr,
      pm10: 0,
      usAqi: 0,
      measuredAt: match?.dt || '',
      level,
      hourly48: []
    };
  });

  const avgPm25 = districts.length > 0
    ? round1(districts.reduce((sum, d) => sum + d.pm25, 0) / districts.length)
    : 0;
  const avgPm25_24h = districts.length > 0
    ? round1(districts.reduce((sum, d) => sum + d.pm25Avg24hr, 0) / districts.length)
    : 0;

  const sortedDesc = [...districts].sort((a, b) => (b.pm25 - a.pm25) || a.name.localeCompare(b.name, 'th'));
  const highestDistrict = sortedDesc[0] || null;
  const lowestDistrict = sortedDesc[sortedDesc.length - 1] || null;
  const exceedCount = districts.filter(d => d.pm25 > THAI_PM25_THRESHOLD).length;
  const level = getThaiPm25Level(avgPm25);
  const measuredDate = latestDt ? new Date(latestDt) : nowDate;

  return {
    source: 'GISTDA เช็คฝุ่น (ข้อมูลดาวเทียมระดับอำเภอ)',
    standard: 'เกณฑ์มาตรฐาน PM2.5 กรมควบคุมมลพิษ (37.5 µg/m³)',
    thresholdPm25: THAI_PM25_THRESHOLD,
    fetchedAt: nowDate.toISOString(),
    fetchedAtThai: formatThaiDateTimeNow(Number.isNaN(measuredDate.getTime()) ? nowDate : measuredDate),
    province: {
      name: 'ศรีสะเกษ',
      isGistda: true,
      avgPm25,
      avgPm25_24h,
      avgPm10: 0,
      avgUsAqi: 0,
      level,
      exceedCount,
      highestDistrict: highestDistrict ? { name: highestDistrict.name, pm25: highestDistrict.pm25, level: highestDistrict.level } : null,
      lowestDistrict: lowestDistrict ? { name: lowestDistrict.name, pm25: lowestDistrict.pm25, level: lowestDistrict.level } : null
    },
    districts
  };
}
