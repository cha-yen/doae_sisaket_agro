import { formatThaiDateTimeNow } from './weatherFormat.js';

function round2(val) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

function round1(val) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : 0;
}

function isSisaketGeo(item) {
  const provTh = item?.geocode?.province_name?.th || '';
  if (provTh) return provTh.includes('ศรีสะเกษ');
  return JSON.stringify(item || '').includes('ศรีสะเกษ');
}

function normalizeReservoirKey(name) {
  return String(name || '')
    .replace(/^อ่างเก็บน้ำ/, '')
    .replace(/\s+/g, '')
    .trim();
}

export function getReservoirStatus(percent) {
  const p = Number(percent) || 0;
  if (p > 100) {
    return {
      key: 'overflow',
      label: 'เกินความจุเก็บกัก',
      color: '#e11d48',
      bgCls: 'bg-rose-50 text-rose-700 border-rose-200/70'
    };
  }
  if (p >= 80) {
    return {
      key: 'high',
      label: 'น้ำมาก',
      color: '#0284c7',
      bgCls: 'bg-sky-50 text-sky-700 border-sky-200/70'
    };
  }
  if (p >= 50) {
    return {
      key: 'normal',
      label: 'น้ำปานกลาง',
      color: '#10b981',
      bgCls: 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
    };
  }
  if (p >= 30) {
    return {
      key: 'low',
      label: 'น้ำน้อย',
      color: '#f59e0b',
      bgCls: 'bg-amber-50 text-amber-800 border-amber-200/70'
    };
  }
  return {
    key: 'critical-low',
    label: 'น้ำน้อยวิกฤต',
    color: '#f97316',
    bgCls: 'bg-orange-50 text-orange-800 border-orange-200/70'
  };
}

export function getRiverSituationStatus(level) {
  const lv = Number(level) || 3;
  if (lv >= 5) {
    return {
      key: 'overflow',
      label: 'น้ำล้นตลิ่ง',
      color: '#e11d48',
      bgCls: 'bg-rose-50 text-rose-700 border-rose-200/70'
    };
  }
  if (lv === 4) {
    return {
      key: 'high',
      label: 'น้ำมาก (เฝ้าระวัง)',
      color: '#f97316',
      bgCls: 'bg-orange-50 text-orange-800 border-orange-200/70'
    };
  }
  if (lv === 3) {
    return {
      key: 'normal',
      label: 'น้ำปกติ',
      color: '#10b981',
      bgCls: 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
    };
  }
  if (lv === 2) {
    return {
      key: 'low',
      label: 'น้ำน้อย',
      color: '#f59e0b',
      bgCls: 'bg-amber-50 text-amber-800 border-amber-200/70'
    };
  }
  return {
    key: 'critical-low',
    label: 'น้ำน้อยวิกฤต',
    color: '#d97706',
    bgCls: 'bg-amber-100/80 text-amber-900 border-amber-300/80'
  };
}

function buildRidLookup(ridRaw) {
  const map = new Map();
  const regions = Array.isArray(ridRaw?.data) ? ridRaw.data : [];
  for (const reg of regions) {
    const items = Array.isArray(reg?.reservoir) ? reg.reservoir : [];
    for (const r of items) {
      const key = normalizeReservoirKey(r?.name);
      if (key && !map.has(key)) {
        map.set(key, r);
      }
    }
  }
  return map;
}

export function buildWaterPayload(
  { damRaw = null, ridRaw = null, waterlevelRaw = null, rainRaw = null, missingEnvKeys = [] },
  nowDate = new Date()
) {
  const ridLookup = buildRidLookup(ridRaw);

  const damGroups = ['dam_medium', 'dam_daily', 'dam_hourly', 'dam_small_tele'];
  const rawDams = [];
  for (const key of damGroups) {
    const arr = damRaw?.data?.[key];
    if (Array.isArray(arr)) rawDams.push(...arr);
  }
  const seenDam = new Set();
  const reservoirs = rawDams
    .filter(isSisaketGeo)
    .map(item => {
      const name = item?.dam?.dam_name?.th || item?.dam?.dam_name?.en || '-';
      const amphoe = item?.geocode?.amphoe_name?.th || '-';
      const key = `${normalizeReservoirKey(name)}_${amphoe}`;
      if (seenDam.has(key)) return null;
      seenDam.add(key);

      const ridMatch = ridLookup.get(normalizeReservoirKey(name)) || null;
      const storage = round2(item?.dam_storage ?? ridMatch?.volume ?? 0);
      const capacity = round2(item?.dam?.normal_storage ?? ridMatch?.storage ?? 0);
      const percent = round2(
        item?.dam_storage_percent ??
        ridMatch?.percent_storage ??
        (capacity > 0 ? (storage / capacity) * 100 : 0)
      );
      const inflowRaw = ridMatch?.inflow ?? item?.dam_inflow;
      const outflowRaw = ridMatch?.outflow ?? item?.dam_released;

      return {
        id: key,
        name,
        amphoe,
        storage,
        capacity,
        percent,
        inflow: inflowRaw !== null && inflowRaw !== undefined ? round2(inflowRaw) : null,
        outflow: outflowRaw !== null && outflowRaw !== undefined ? round2(outflowRaw) : null,
        date: item?.dam_date || ridRaw?.date || '',
        agency: item?.agency?.agency_shortname?.th || 'ชป.',
        hasRidFlow: Boolean(ridMatch),
        status: getReservoirStatus(percent)
      };
    })
    .filter(Boolean)
    .sort((a, b) => (b.percent - a.percent) || a.name.localeCompare(b.name, 'th'));

  const wlRawArr = Array.isArray(waterlevelRaw?.data) ? waterlevelRaw.data : [];
  const waterlevels = wlRawArr
    .filter(isSisaketGeo)
    .map(item => {
      const levelMsl = round2(item?.waterlevel_msl);
      const minBank = round2(item?.station?.min_bank);
      const percent = round2(item?.storage_percent);
      const situationLevel = Number(item?.situation_level) || 3;
      return {
        id: String(item?.station?.id || item?.id || item?.station?.tele_station_name?.th),
        name: item?.station?.tele_station_name?.th || '-',
        amphoe: item?.geocode?.amphoe_name?.th || '-',
        river: item?.river_name || '-',
        levelMsl,
        minBank,
        percent,
        situationLevel,
        status: getRiverSituationStatus(situationLevel),
        measuredAt: item?.waterlevel_datetime || '',
        agency: item?.agency?.agency_shortname?.th || 'สสน.'
      };
    })
    .sort((a, b) => (b.percent - a.percent) || a.name.localeCompare(b.name, 'th'));

  const rainRawArr = Array.isArray(rainRaw?.data) ? rainRaw.data : [];
  const rainfall = rainRawArr
    .filter(isSisaketGeo)
    .map(item => ({
      id: String(item?.station?.id || item?.id || `${item?.station?.tele_station_name?.th}_${item?.geocode?.amphoe_name?.th}`),
      name: item?.station?.tele_station_name?.th || '-',
      amphoe: item?.geocode?.amphoe_name?.th || '-',
      tambon: item?.geocode?.tumbon_name?.th || '-',
      rain24h: round1(item?.rain_24h),
      measuredAt: item?.rainfall_datetime || '',
      agency: item?.agency?.agency_shortname?.th || 'สสน.'
    }))
    .sort((a, b) => (b.rain24h - a.rain24h) || a.amphoe.localeCompare(b.amphoe, 'th'));

  const totalStorageMcm = round2(reservoirs.reduce((s, r) => s + r.storage, 0));
  const totalCapacityMcm = round2(reservoirs.reduce((s, r) => s + r.capacity, 0));
  const avgStoragePercent = totalCapacityMcm > 0
    ? round1((totalStorageMcm / totalCapacityMcm) * 100)
    : (reservoirs.length > 0 ? round1(reservoirs.reduce((s, r) => s + r.percent, 0) / reservoirs.length) : 0);
  const overflowCount = reservoirs.filter(r => r.percent > 100).length;
  const watchRiverCount = waterlevels.filter(w => w.situationLevel >= 4).length;
  const maxRainStation = rainfall[0] || null;
  const rainActiveCount = rainfall.filter(r => r.rain24h > 0).length;

  return {
    source: 'คลังข้อมูลน้ำแห่งชาติ (สสน. ThaiWater) · กรมชลประทาน (RID)',
    fetchedAt: nowDate.toISOString(),
    fetchedAtThai: formatThaiDateTimeNow(nowDate),
    missingEnvKeys: Array.isArray(missingEnvKeys) ? missingEnvKeys : [],
    summary: {
      reservoirCount: reservoirs.length,
      avgStoragePercent,
      totalStorageMcm,
      totalCapacityMcm,
      overflowCount,
      waterlevelCount: waterlevels.length,
      watchRiverCount,
      rainStationCount: rainfall.length,
      maxRain24hMm: maxRainStation ? maxRainStation.rain24h : 0,
      maxRainStationName: maxRainStation ? `${maxRainStation.name} (อ.${maxRainStation.amphoe})` : '-',
      rainActiveCount
    },
    reservoirs,
    waterlevels,
    rainfall
  };
}
