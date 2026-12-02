const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const OFFICIAL_CROPS = [
  'ข้าวขาวดอกมะลิ 105',
  'หอมแดง',
  'กระเทียม',
  'พริก',
  'ข้าวโพดเลี้ยงสัตว์',
  'มันสำปะหลังโรงงาน',
  'อ้อยโรงงาน',
  'ทุเรียน',
  'ส้มโอ',
  'มะพร้าว',
  'ยางพารา',
  'ปาล์มน้ำมัน'
];

const CROP_ALIASES = [
  ['ข้าวหอมมะลิ', 'ข้าวขาวดอกมะลิ 105'],
  ['ข้าวขาวดอกมะลิ', 'ข้าวขาวดอกมะลิ 105'],
  ['ข้าวนาปี', 'ข้าวขาวดอกมะลิ 105'],
  ['หอมแดง', 'หอมแดง'],
  ['กระเทียม', 'กระเทียม'],
  ['พริก', 'พริก'],
  ['ข้าวโพด', 'ข้าวโพดเลี้ยงสัตว์'],
  ['มันสำปะหลัง', 'มันสำปะหลังโรงงาน'],
  ['อ้อย', 'อ้อยโรงงาน'],
  ['ทุเรียน', 'ทุเรียน'],
  ['ส้มโอ', 'ส้มโอ'],
  ['มะพร้าว', 'มะพร้าว'],
  ['ยางพารา', 'ยางพารา'],
  ['ปาล์ม', 'ปาล์มน้ำมัน']
];

function toNumber(val) {
  if (val === null || val === undefined || val === '') return 0;
  const num = Number(String(val).replace(/,/g, '').trim());
  return Number.isNaN(num) ? 0 : num;
}

export function detectCropName(text) {
  const src = String(text || '');
  for (const crop of OFFICIAL_CROPS) {
    if (src.includes(crop)) return crop;
  }
  for (const [alias, canonical] of CROP_ALIASES) {
    if (src.includes(alias)) return canonical;
  }
  return OFFICIAL_CROPS[0];
}

export function parsePlantingSurveyRows(rows, meta = {}) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const fileName = String(meta.fileName || '');
  const topText = safeRows.slice(0, 4).map(r => (Array.isArray(r) ? r.join(' ') : '')).join(' ') + ' ' + fileName;
  const crop = detectCropName(topText);
  const yearMatch = topText.match(/ปี(?:การผลิต)?\s*(\d{4})/);
  const cropYear = yearMatch ? yearMatch[1] : String(new Date().getFullYear() + 543);
  const asOfMatch = topText.match(/ข้อมูล\s*ณ\s*([0-9/\-\s:.]+น\.?|[0-9]{1,2}\/[0-9]{1,2}\/[0-9]{4})/);
  const asOfDate = asOfMatch ? asOfMatch[1].trim() : '';

  let month = meta.defaultMonth || '';
  const dateMatch = asOfDate.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dateMatch) {
    const monthIdx = Number(dateMatch[2]) - 1;
    let year = Number(dateMatch[3]);
    if (year < 2400) year += 543;
    if (monthIdx >= 0 && monthIdx < 12) {
      month = `${THAI_MONTHS[monthIdx]} ${year}`;
    }
  }
  if (!month) {
    const now = new Date();
    month = `${THAI_MONTHS[now.getMonth()]} ${now.getFullYear() + 543}`;
  }

  let headerIdx = -1;
  let distCol = -1;
  let areaCol = -1;
  let farmCol = -1;
  for (let i = 0; i < Math.min(safeRows.length, 15); i++) {
    const row = Array.isArray(safeRows[i]) ? safeRows[i].map(c => String(c ?? '').trim()) : [];
    const dIdx = row.findIndex(c => c === 'อำเภอ' || c.startsWith('อำเภอ'));
    const aIdx = row.findIndex(c => c.includes('พื้นที่ปลูก') || c.includes('ปลูก (ไร่)'));
    if (dIdx !== -1 && aIdx !== -1) {
      headerIdx = i;
      distCol = dIdx;
      areaCol = aIdx;
      farmCol = row.findIndex(c => c.includes('เกษตรกร') || c.includes('ครัวเรือน'));
      break;
    }
  }
  if (headerIdx === -1) {
    throw new Error('ไม่พบหัวตาราง อำเภอ และ พื้นที่ปลูก (ไร่)');
  }

  const districts = [];
  let totalArea = 0;
  let totalFarmers = 0;
  for (let i = headerIdx + 1; i < safeRows.length; i++) {
    const row = Array.isArray(safeRows[i]) ? safeRows[i] : [];
    const rawName = String(row[distCol] ?? '').trim();
    if (!rawName) continue;
    if (/^(รวม|หมายเหตุ|แหล่งข้อมูล|จัดทำโดย)/.test(rawName)) break;
    const name = rawName.replace(new RegExp('^(อำเภอ|อ\\.)\\s*'), '').trim();
    if (!name) continue;
    const area = Number(toNumber(row[areaCol]).toFixed(2));
    const farmers = farmCol !== -1 ? Math.round(toNumber(row[farmCol])) : 0;
    if (area > 0 || farmers > 0) {
      districts.push({ name, area, farmers });
      totalArea = Number((totalArea + area).toFixed(2));
      totalFarmers += farmers;
    }
  }

  return {
    crop,
    cropYear,
    asOfDate,
    month,
    districts,
    totalArea,
    totalFarmers
  };
}

export function buildDistrictComparison(districts, cropName, cropSurvey, mode = 'cmp_area') {
  const regMap = new Map();
  (districts || []).forEach(d => {
    if (!d || !d.name) return;
    const cVal = d.crops?.[cropName] || { area: 0, hh: 0 };
    regMap.set(d.name, {
      area: Number(toNumber(cVal.area).toFixed(2)),
      hh: Math.round(toNumber(cVal.hh))
    });
  });

  const surveyMap = new Map();
  const rawSurveyDistricts = cropSurvey?.districts || {};
  Object.keys(rawSurveyDistricts).forEach(dName => {
    const sVal = rawSurveyDistricts[dName] || {};
    surveyMap.set(dName, {
      area: Number(toNumber(sVal.area).toFixed(2)),
      farmers: Math.round(toNumber(sVal.farmers))
    });
  });

  const allNames = new Set([...regMap.keys(), ...surveyMap.keys()]);
  const items = [];
  let totalRegArea = 0;
  let totalRegHH = 0;
  let totalSurveyArea = 0;
  let totalSurveyFarmers = 0;

  allNames.forEach(name => {
    const reg = regMap.get(name) || { area: 0, hh: 0 };
    const sur = surveyMap.get(name) || { area: 0, farmers: 0 };
    const hasActive = mode === 'cmp_hh'
      ? (reg.hh > 0 || sur.farmers > 0)
      : (reg.area > 0 || sur.area > 0);
    if (!hasActive) return;

    const diffArea = Number((reg.area - sur.area).toFixed(2));
    const diffFarmers = reg.hh - sur.farmers;
    const coverageAreaPct = sur.area > 0 ? Number(((reg.area / sur.area) * 100).toFixed(2)) : null;
    const coverageFarmersPct = sur.farmers > 0 ? Number(((reg.hh / sur.farmers) * 100).toFixed(2)) : null;

    totalRegArea = Number((totalRegArea + reg.area).toFixed(2));
    totalRegHH += reg.hh;
    totalSurveyArea = Number((totalSurveyArea + sur.area).toFixed(2));
    totalSurveyFarmers += sur.farmers;

    items.push({
      name,
      regArea: reg.area,
      regHH: reg.hh,
      surveyArea: sur.area,
      surveyFarmers: sur.farmers,
      diffArea,
      diffFarmers,
      coverageAreaPct,
      coverageFarmersPct
    });
  });

  items.sort((a, b) => {
    if (mode === 'cmp_hh') {
      const maxDiff = Math.max(b.surveyFarmers, b.regHH) - Math.max(a.surveyFarmers, a.regHH);
      return maxDiff !== 0 ? maxDiff : b.surveyFarmers - a.surveyFarmers;
    }
    const maxDiff = Math.max(b.surveyArea, b.regArea) - Math.max(a.surveyArea, a.regArea);
    return maxDiff !== 0 ? maxDiff : b.surveyArea - a.surveyArea;
  });

  const overallAreaPct = totalSurveyArea > 0 ? Number(((totalRegArea / totalSurveyArea) * 100).toFixed(2)) : null;
  const overallFarmersPct = totalSurveyFarmers > 0 ? Number(((totalRegHH / totalSurveyFarmers) * 100).toFixed(2)) : null;

  return {
    items,
    totalRegArea,
    totalRegHH,
    totalSurveyArea,
    totalSurveyFarmers,
    overallAreaPct,
    overallFarmersPct,
    asOfDate: cropSurvey?.asOfDate || '',
    sourceMonth: cropSurvey?.month || '',
    isFallback: Boolean(cropSurvey?.isFallback)
  };
}
