const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const THAI_SHORT_MONTHS = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

const SHORT_TO_FULL_MONTH = {
  'ม.ค.': 'มกราคม',
  'ก.พ.': 'กุมภาพันธ์',
  'มี.ค.': 'มีนาคม',
  'เม.ย.': 'เมษายน',
  'พ.ค.': 'พฤษภาคม',
  'มิ.ย.': 'มิถุนายน',
  'ก.ค.': 'กรกฎาคม',
  'ส.ค.': 'สิงหาคม',
  'ก.ย.': 'กันยายน',
  'ต.ค.': 'ตุลาคม',
  'พ.ย.': 'พฤศจิกายน',
  'ธ.ค.': 'ธันวาคม'
};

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

export function formatThaiAsOfDate(val) {
  if (val === null || val === undefined || val === '') return '';
  const str = String(val).trim();
  const slashMatch = str.match(new RegExp('^(\\d{1,2})/(\\d{1,2})/(\\d{4})(?:\\s+(?:เวลา\\s*)?(\\d{1,2}:\\d{2})(?:\\s*น\\.?)?)?$'));
  if (slashMatch) {
    const day = Number(slashMatch[1]);
    const mIdx = Number(slashMatch[2]) - 1;
    let yr = Number(slashMatch[3]);
    if (yr < 2400) yr += 543;
    const hhmm = slashMatch[4] || '';
    if (mIdx >= 0 && mIdx < 12) {
      return hhmm ? `${day} ${THAI_SHORT_MONTHS[mIdx]} ${yr} เวลา ${hhmm} น.` : `${day} ${THAI_SHORT_MONTHS[mIdx]} ${yr}`;
    }
  }
  return str;
}

export function detectCropNameStrict(text) {
  const src = String(text || '');
  for (const crop of OFFICIAL_CROPS) {
    if (src.includes(crop)) return crop;
  }
  for (const [alias, canonical] of CROP_ALIASES) {
    if (src.includes(alias)) return canonical;
  }
  return null;
}

export function detectCropName(text) {
  return detectCropNameStrict(text) || OFFICIAL_CROPS[0];
}

function parseColMonth(label) {
  const src = String(label || '').trim();
  const match = src.match(/(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s*(\d{2,4})/);
  if (!match) return null;
  const fullMonth = SHORT_TO_FULL_MONTH[match[1]];
  if (!fullMonth) return null;
  let year = Number(match[2]);
  if (year < 100) year += 2500;
  else if (year < 2400) year += 543;
  return `${fullMonth} ${year}`;
}

function parseAsOfFromFileName(fileName) {
  const match = String(fileName || '').match(/(\d{2})(\d{2})(\d{4})-(\d{2})(\d{2})/);
  if (!match) return '';
  return formatThaiAsOfDate(`${match[1]}/${match[2]}/${match[3]} ${match[4]}:${match[5]} น.`);
}

export function parseAllDistrictsCumulativeRows(rows, meta = {}) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const fileName = String(meta.fileName || '');
  const topText = safeRows.slice(0, 3).map(r => (Array.isArray(r) ? r.join(' ') : '')).join(' ') + ' ' + fileName;
  const crop = detectCropNameStrict(topText);
  if (!crop) {
    throw new Error('ไฟล์ไม่ตรงกับพืชเศรษฐกิจ 12 ชนิดในระบบ');
  }
  const yearMatch = topText.match(/ปี(?:การผลิต)?\s*(\d{4})/);
  const cropYear = yearMatch ? yearMatch[1] : String(new Date().getFullYear() + 543);
  const asOfDate = formatThaiAsOfDate(String(meta.asOfDate || '').trim()) || parseAsOfFromFileName(fileName);

  let hdrIdx = -1;
  for (let i = 0; i < Math.min(safeRows.length, 12); i++) {
    const r = Array.isArray(safeRows[i]) ? safeRows[i].map(c => String(c ?? '').trim()) : [];
    if (r[0] === 'อำเภอ' && r.some(c => c === 'รายการ')) {
      hdrIdx = i;
      break;
    }
  }
  if (hdrIdx === -1) {
    throw new Error('ไม่พบหัวตาราง อำเภอ / รายการ ในแท็บ ทุกอำเภอ');
  }

  const hdr = safeRows[hdrIdx].map(c => String(c ?? '').trim());
  const sumCol = hdr.findIndex(c => c === 'รวม');
  const monthOrder = [];
  const weekColsByMonth = {};
  for (let c = 2; c < hdr.length; c++) {
    if (c === sumCol) continue;
    const mKey = parseColMonth(hdr[c]);
    if (!mKey) continue;
    if (!weekColsByMonth[mKey]) {
      weekColsByMonth[mKey] = [];
      monthOrder.push(mKey);
    }
    weekColsByMonth[mKey].push(c);
  }
  if (monthOrder.length === 0) {
    throw new Error('ไม่พบคอลัมน์รายเดือน/รายสัปดาห์ในแท็บ ทุกอำเภอ');
  }

  const distBlocks = [];
  let curBlock = null;
  const skipRe = new RegExp('^(ภาพรวม|รวม|หมายเหตุ|แหล่งข้อมูล|จัดทำโดย)');
  const prefRe = new RegExp('^(อำเภอ|อ\\.)\\s*');
  for (let r = hdrIdx + 1; r < safeRows.length; r++) {
    const row = Array.isArray(safeRows[r]) ? safeRows[r] : [];
    const dRaw = String(row[0] ?? '').trim();
    if (dRaw) {
      if (skipRe.test(dRaw)) {
        curBlock = null;
      } else {
        curBlock = { name: dRaw.replace(prefRe, '').trim(), areaRow: null, farmerRow: null };
        distBlocks.push(curBlock);
      }
    }
    if (!curBlock) continue;
    const itemLbl = String(row[1] ?? '').trim();
    if (itemLbl.includes('ปลูก') && itemLbl.includes('ไร่')) curBlock.areaRow = row;
    else if (itemLbl.includes('เกษตรกร')) curBlock.farmerRow = row;
  }

  const byMonth = {};
  monthOrder.forEach(mKey => {
    const mCols = weekColsByMonth[mKey] || [];
    const districts = [];
    let totalArea = 0;
    let totalCumulativeArea = 0;
    let totalFarmers = 0;
    distBlocks.forEach(b => {
      let area = 0;
      if (b.areaRow) {
        mCols.forEach(ci => { area += toNumber(b.areaRow[ci]); });
      }
      area = Number(area.toFixed(2));
      let cumulativeArea = area;
      if (b.areaRow && sumCol !== -1) {
        cumulativeArea = Number(toNumber(b.areaRow[sumCol]).toFixed(2));
      }
      let farmers = 0;
      if (b.farmerRow) {
        let wkFarmers = 0;
        mCols.forEach(ci => { wkFarmers += toNumber(b.farmerRow[ci]); });
        farmers = wkFarmers > 0 ? Math.round(wkFarmers) : (sumCol !== -1 ? Math.round(toNumber(b.farmerRow[sumCol])) : 0);
      }
      if (area > 0 || cumulativeArea > 0 || farmers > 0) {
        districts.push({ name: b.name, area, cumulativeArea, farmers });
        totalArea = Number((totalArea + area).toFixed(2));
        totalCumulativeArea = Number((totalCumulativeArea + cumulativeArea).toFixed(2));
        totalFarmers += farmers;
      }
    });
    byMonth[mKey] = { month: mKey, districts, totalArea, totalCumulativeArea, totalFarmers };
  });

  const availableMonths = monthOrder.slice().reverse();
  return {
    crop,
    cropYear,
    asOfDate,
    availableMonths,
    selectedMonth: availableMonths[0],
    byMonth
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
    asOfDate: formatThaiAsOfDate(cropSurvey?.asOfDate || ''),
    sourceMonth: cropSurvey?.month || '',
    isFallback: Boolean(cropSurvey?.isFallback)
  };
}

export function buildCropOverviewComparison(districts, selectedDistrict, plantingSurvey, metric = 'area') {
  const isAll = !selectedDistrict || selectedDistrict === 'ALL';
  const isArea = metric !== 'farmers';
  const surveyObj = plantingSurvey && typeof plantingSurvey === 'object' ? plantingSurvey : {};
  const scopedDistricts = isAll
    ? (districts || [])
    : (districts || []).filter(d => d && d.name === selectedDistrict);

  const items = [];
  let totalReg = 0;
  let totalSurvey = 0;

  OFFICIAL_CROPS.forEach(crop => {
    const entry = surveyObj[crop];
    if (!entry || !entry.districts || Object.keys(entry.districts).length === 0) return;

    let regVal = 0;
    scopedDistricts.forEach(d => {
      const cVal = d?.crops?.[crop] || { area: 0, hh: 0 };
      regVal += isArea ? toNumber(cVal.area) : Math.round(toNumber(cVal.hh));
    });
    regVal = isArea ? Number(regVal.toFixed(2)) : Math.round(regVal);

    let surveyVal = 0;
    if (isAll) {
      Object.keys(entry.districts).forEach(dName => {
        const dv = entry.districts[dName] || {};
        const areaMetric = (dv.cumulativeArea !== undefined && dv.cumulativeArea !== null) ? toNumber(dv.cumulativeArea) : toNumber(dv.area);
        surveyVal += isArea ? areaMetric : Math.round(toNumber(dv.farmers));
      });
    } else {
      const dv = entry.districts[selectedDistrict] || {};
      const areaMetric = (dv.cumulativeArea !== undefined && dv.cumulativeArea !== null) ? toNumber(dv.cumulativeArea) : toNumber(dv.area);
      surveyVal = isArea ? areaMetric : Math.round(toNumber(dv.farmers));
    }
    surveyVal = isArea ? Number(surveyVal.toFixed(2)) : Math.round(surveyVal);

    const diff = isArea ? Number((regVal - surveyVal).toFixed(2)) : (regVal - surveyVal);
    const coveragePct = surveyVal > 0 ? Number(((regVal / surveyVal) * 100).toFixed(2)) : null;

    totalReg = isArea ? Number((totalReg + regVal).toFixed(2)) : (totalReg + regVal);
    totalSurvey = isArea ? Number((totalSurvey + surveyVal).toFixed(2)) : (totalSurvey + surveyVal);

    items.push({
      crop,
      regVal,
      surveyVal,
      diff,
      coveragePct,
      asOfDate: formatThaiAsOfDate(entry.asOfDate || ''),
      sourceMonth: entry.month || '',
      isFallback: Boolean(entry.isFallback)
    });
  });

  items.sort((a, b) => Math.max(b.surveyVal, b.regVal) - Math.max(a.surveyVal, a.regVal));

  const overallPct = totalSurvey > 0 ? Number(((totalReg / totalSurvey) * 100).toFixed(2)) : null;
  const totalDiff = isArea ? Number((totalReg - totalSurvey).toFixed(2)) : (totalReg - totalSurvey);

  return {
    items,
    totalReg,
    totalSurvey,
    totalDiff,
    overallPct
  };
}
