const THAI_SHORT_MONTHS = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

const THAI_WEEKDAYS_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

export function getWmoWeatherMeta(code) {
  const num = Number(code);
  if (num === 0) return { label: 'ท้องฟ้าแจ่มใส', category: 'clear' };
  if (num === 1 || num === 2) return { label: 'มีเมฆบางส่วน', category: 'partly-cloudy' };
  if (num === 3) return { label: 'มีเมฆมาก', category: 'cloudy' };
  if (num === 45 || num === 48) return { label: 'มีหมอก', category: 'fog' };
  if ([51, 53, 55, 56, 57].includes(num)) return { label: 'ฝนปรอยๆ', category: 'drizzle' };
  if ([61, 63, 66, 80, 81].includes(num)) return { label: 'ฝนตกเล็กน้อยถึงปานกลาง', category: 'rain' };
  if ([65, 67, 82].includes(num)) return { label: 'ฝนตกหนัก', category: 'rain' };
  if ([95, 96, 99].includes(num)) return { label: 'ฝนฟ้าคะนอง', category: 'storm' };
  return { label: 'สภาพอากาศปกติ', category: 'cloudy' };
}

export function formatThaiShortDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return isoDate;
  const mIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (mIdx < 0 || mIdx > 11) return isoDate;
  return `${day} ${THAI_SHORT_MONTHS[mIdx]}`;
}

export function formatThaiWeekdayShort(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0));
  return THAI_WEEKDAYS_SHORT[dt.getUTCDay()] || '';
}

export function formatThaiDateTimeNow(dateObj = new Date()) {
  const d = dateObj instanceof Date && !isNaN(dateObj.getTime()) ? dateObj : new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(d);
  const get = type => parts.find(p => p.type === type)?.value || '';
  const day = Number(get('day'));
  const monthIdx = Number(get('month')) - 1;
  const thaiYear = Number(get('year')) + 543;
  const hour = get('hour').padStart(2, '0');
  const minute = get('minute').padStart(2, '0');
  return `${day} ${THAI_SHORT_MONTHS[monthIdx] || ''} ${thaiYear} เวลา ${hour}:${minute} น.`;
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

function mapDaily7(daily) {
  const dailyTimes = Array.isArray(daily?.time) ? daily.time : [];
  return dailyTimes.slice(0, 7).map((dateStr, i) => {
    const code = Number(daily.weather_code?.[i] ?? 0);
    const meta = getWmoWeatherMeta(code);
    return {
      date: dateStr,
      label: formatThaiShortDate(dateStr),
      weekday: formatThaiWeekdayShort(dateStr),
      tempMax: round1(daily.temperature_2m_max?.[i]),
      tempMin: round1(daily.temperature_2m_min?.[i]),
      rainMm: round1(daily.precipitation_sum?.[i]),
      rainProb: Math.round(Number(daily.precipitation_probability_max?.[i]) || 0),
      weatherCode: code,
      conditionTh: meta.label,
      category: meta.category
    };
  });
}

function mapHourly24(hourly, nowIsoPrefix) {
  const times = Array.isArray(hourly?.time) ? hourly.time : [];
  if (times.length === 0) return [];
  let startIdx = times.findIndex(t => t >= nowIsoPrefix);
  if (startIdx === -1) startIdx = Math.max(0, times.length - 24);
  const slice = times.slice(startIdx, startIdx + 24);
  return slice.map((t, offset) => {
    const idx = startIdx + offset;
    const code = Number(hourly.weather_code?.[idx] ?? 0);
    const meta = getWmoWeatherMeta(code);
    return {
      time: t,
      hourLabel: t.slice(11, 16) || '00:00',
      temp: round1(hourly.temperature_2m?.[idx]),
      rainProb: Math.round(Number(hourly.precipitation_probability?.[idx]) || 0),
      rainMm: round1(hourly.precipitation?.[idx]),
      weatherCode: code,
      conditionTh: meta.label,
      category: meta.category
    };
  });
}

export function buildWeatherPayload(rawBatch, districts22, nowDate = new Date()) {
  const batch = Array.isArray(rawBatch) ? rawBatch : (rawBatch ? [rawBatch] : []);
  const nowIsoPrefix = getBangkokHourPrefix(nowDate);

  const districts = districts22.map((dist, idx) => {
    const item = batch[idx] || batch[0] || {};
    const cur = item.current || {};
    const daily = item.daily || {};
    const weatherCode = Number(cur.weather_code ?? daily.weather_code?.[0] ?? 0);
    const meta = getWmoWeatherMeta(weatherCode);
    return {
      id: dist.id,
      name: dist.name,
      lat: dist.lat,
      lon: dist.lon,
      temp: round1(cur.temperature_2m),
      feelsLike: round1(cur.apparent_temperature ?? cur.temperature_2m),
      tempMax: round1(daily.temperature_2m_max?.[0] ?? cur.temperature_2m),
      tempMin: round1(daily.temperature_2m_min?.[0] ?? cur.temperature_2m),
      humidity: Math.round(Number(cur.relative_humidity_2m) || 0),
      currentRainMm: round1(cur.precipitation),
      rainMm: round1(daily.precipitation_sum?.[0]),
      rainProb: Math.round(Number(daily.precipitation_probability_max?.[0]) || 0),
      windKmh: round1(cur.wind_speed_10m),
      weatherCode,
      conditionTh: meta.label,
      category: meta.category,
      hourly24: mapHourly24(item.hourly, nowIsoPrefix),
      forecast7d: mapDaily7(daily)
    };
  });

  const centerIdx = Math.max(0, districts22.findIndex(d => d.name === 'เมืองศรีสะเกษ'));
  const centerDistrict = districts[centerIdx] || districts[0];
  const forecast7d = centerDistrict?.forecast7d || [];
  const hourly24 = centerDistrict?.hourly24 || [];

  const hottestDistrict = [...districts].sort((a, b) => (b.tempMax - a.tempMax) || (b.temp - a.temp))[0] || centerDistrict;
  const rainiestDistrict = [...districts].sort((a, b) => (b.rainProb - a.rainProb) || (b.rainMm - a.rainMm))[0] || centerDistrict;
  const rainAlertCount = districts.filter(d => d.rainProb >= 50).length;
  const avgTemp = districts.length > 0
    ? round1(districts.reduce((sum, d) => sum + d.temp, 0) / districts.length)
    : 0;

  return {
    source: 'Open-Meteo Weather API',
    fetchedAt: nowDate.toISOString(),
    fetchedAtThai: formatThaiDateTimeNow(nowDate),
    province: {
      name: 'ศรีสะเกษ',
      stationName: centerDistrict?.name || 'เมืองศรีสะเกษ',
      temp: centerDistrict?.temp ?? 0,
      feelsLike: centerDistrict?.feelsLike ?? 0,
      tempMax: centerDistrict?.tempMax ?? 0,
      tempMin: centerDistrict?.tempMin ?? 0,
      avgTemp,
      humidity: centerDistrict?.humidity ?? 0,
      windKmh: centerDistrict?.windKmh ?? 0,
      rainMm: centerDistrict?.rainMm ?? 0,
      rainProb: centerDistrict?.rainProb ?? 0,
      weatherCode: centerDistrict?.weatherCode ?? 0,
      conditionTh: centerDistrict?.conditionTh || 'สภาพอากาศปกติ',
      category: centerDistrict?.category || 'cloudy',
      rainAlertCount,
      hottestDistrict: hottestDistrict ? { name: hottestDistrict.name, tempMax: hottestDistrict.tempMax, temp: hottestDistrict.temp } : null,
      rainiestDistrict: rainiestDistrict ? { name: rainiestDistrict.name, rainProb: rainiestDistrict.rainProb, rainMm: rainiestDistrict.rainMm } : null
    },
    hourly24,
    forecast7d,
    districts
  };
}
