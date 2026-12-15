const MAX_TREND_MONTHS = 6;

const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

function getMonthOrdinal(monthLabel) {
  const match = String(monthLabel || '').trim().match(/^(.+?)\s+(\d{4})$/);
  if (!match) return null;
  const monthIndex = THAI_MONTHS.indexOf(match[1]);
  const year = Number(match[2]);
  if (monthIndex < 0 || !Number.isInteger(year)) return null;
  return year * THAI_MONTHS.length + monthIndex;
}

function hasReportedObservation(entry, selectedDistrict) {
  if (selectedDistrict && selectedDistrict !== 'ALL') {
    const districtEntry = entry?.districts?.[selectedDistrict];
    if (districtEntry?.reported === false) return false;
    if (districtEntry?.reported === true) return true;
  }
  const rawReportedDistricts = entry?.reportedDistricts;
  if (rawReportedDistricts !== null && rawReportedDistricts !== undefined && String(rawReportedDistricts).trim() !== '') {
    const reportedDistricts = Number(rawReportedDistricts);
    if (Number.isFinite(reportedDistricts)) return reportedDistricts > 0;
  }
  const area = Number(entry?.area);
  const households = Number(entry?.hh);
  return (Number.isFinite(area) && area > 0) || (Number.isFinite(households) && households > 0);
}

export function selectTrendHistory(history, selectedDistrict = 'ALL') {
  if (!Array.isArray(history)) return [];
  const observations = history
    .map((entry, index) => ({ entry, index, monthOrdinal: getMonthOrdinal(entry?.month) }))
    .filter(item => item.monthOrdinal !== null && hasReportedObservation(item.entry, selectedDistrict))
    .sort((left, right) => left.monthOrdinal - right.monthOrdinal || left.index - right.index)
    .slice(-MAX_TREND_MONTHS);
  if (observations.length === 0) return [];
  const firstMonth = observations[0].monthOrdinal;
  return observations.map(({ entry, monthOrdinal }) => ({
    ...entry,
    xPosition: monthOrdinal - firstMonth
  }));
}
