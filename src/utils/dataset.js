import { CROP_META } from '../constants/crops';
import { formatThaiAsOfDate } from './plantingSurvey';
import { getCurrentThaiMonthString } from '../components/modals/DistrictUpdateModal.jsx';

export const DEFAULT_FORM_URL = (typeof import.meta !== 'undefined' && (import.meta.env?.VITE_DEFAULT_FORM_URL || import.meta.env?.DEFAULT_FORM_URL)) || '';

export const DISTRICT_NAMES = [
  'กันทรลักษ์', 'กันทรารมย์', 'ขุขันธ์', 'ขุนหาญ', 'น้ำเกลี้ยง',
  'โนนคูณ', 'บึงบูรพ์', 'เบญจลักษ์', 'ปรางค์กู่', 'พยุห์',
  'โพธิ์ศรีสุวรรณ', 'ไพรบึง', 'ภูสิงห์', 'เมืองจันทร์', 'เมืองศรีสะเกษ',
  'ยางชุมน้อย', 'ราษีไศล', 'วังหิน', 'ศรีรัตนะ', 'ศิลาลาด',
  'ห้วยทับทัน', 'อุทุมพรพิสัย'
];

export function buildInitialCleanData(requestedMonth = '') {
  const currentMonthName = requestedMonth || getCurrentThaiMonthString();
  const cropTotals = CROP_META.map(c => ({ name: c.name, group: c.group, totalArea: 0, totalHH: 0 }));
  const groupTotals = {};
  CROP_META.forEach(c => {
    if (!groupTotals[c.group]) groupTotals[c.group] = { area: 0, hh: 0 };
  });

  const districts = DISTRICT_NAMES.map(name => {
    const crops = {};
    CROP_META.forEach(c => {
      crops[c.name] = { hh: 0, area: 0 };
    });
    return {
      name,
      reported: false,
      partialInfo: null,
      totalArea: 0,
      totalHH: 0,
      crops,
      submittedAt: null
    };
  });

  return {
    months: [currentMonthName, 'ตุลาคม 2569'],
    currentMonth: currentMonthName,
    formUrl: DEFAULT_FORM_URL,
    totalDistricts: 22,
    reportedDistricts: 0,
    totalArea: 0,
    totalHH: 0,
    totalCropsSurveyed: 12,
    activeCropsCount: 0,
    districts,
    cropTotals,
    groupTotals,
    history: []
  };
}

export function normalizeDataset(raw) {
  if (!raw || !Array.isArray(raw.districts)) return raw;
  const copy = JSON.parse(JSON.stringify(raw));
  const hasAreaHHInversion = (copy.totalHH % 1 !== 0 && copy.totalArea % 1 === 0) ||
                             (copy.totalHH > 1000000 && copy.totalArea < 500000 && copy.totalHH > copy.totalArea);
  if (hasAreaHHInversion) {
    const tmp = copy.totalArea;
    copy.totalArea = copy.totalHH;
    copy.totalHH = tmp;

    if (Array.isArray(copy.districts)) {
      copy.districts.forEach(d => {
        const dTmp = d.totalArea;
        d.totalArea = d.totalHH;
        d.totalHH = dTmp;
        if (d.crops) {
          Object.keys(d.crops).forEach(cName => {
            const crop = d.crops[cName];
            if (crop) {
              const cTmp = crop.area;
              crop.area = crop.hh;
              crop.hh = cTmp;
            }
          });
        }
      });
    }

    if (Array.isArray(copy.cropTotals)) {
      copy.cropTotals.forEach(ct => {
        const ctTmp = ct.totalArea;
        ct.totalArea = ct.totalHH;
        ct.totalHH = ctTmp;
      });
    }

    if (copy.groupTotals) {
      Object.keys(copy.groupTotals).forEach(gName => {
        const g = copy.groupTotals[gName];
        if (g) {
          const gTmp = g.area;
          g.area = g.hh;
          g.hh = gTmp;
        }
      });
    }
  }

  if (Array.isArray(copy.history)) {
    copy.history.forEach(h => {
      const isHistInverted = hasAreaHHInversion ||
                             (h.hh % 1 !== 0 && h.area % 1 === 0) ||
                             (h.hh > 1000000 && h.area < 500000 && h.hh > h.area);
      if (isHistInverted) {
        const hTmp = h.area;
        h.area = h.hh;
        h.hh = hTmp;
        if (h.districts) {
          Object.keys(h.districts).forEach(dName => {
            const hd = h.districts[dName];
            if (hd) {
              const hdTmp = hd.area;
              hd.area = hd.hh;
              hd.hh = hdTmp;
            }
          });
        }
      }
    });
  }

  if (Array.isArray(copy.districts)) {
    copy.districts.forEach(d => {
      if (!d) return;
      delete d.reporterName;
      delete d.reporterPhone;
      delete d.channel;
      delete d.note;
    });
  }

  if (copy.plantingSurvey && typeof copy.plantingSurvey === 'object') {
    const cleanSurvey = {};
    Object.keys(copy.plantingSurvey).forEach(cropKey => {
      const entry = copy.plantingSurvey[cropKey];
      if (!entry || typeof entry !== 'object') return;
      const distOut = {};
      if (entry.districts && typeof entry.districts === 'object') {
        Object.keys(entry.districts).forEach(dName => {
          const dv = entry.districts[dName] || {};
          const areaVal = Number(dv.area) || 0;
          const cumVal = (dv.cumulativeArea !== undefined && dv.cumulativeArea !== null) ? (Number(dv.cumulativeArea) || 0) : areaVal;
          distOut[dName] = {
            area: areaVal,
            cumulativeArea: cumVal,
            farmers: Math.round(Number(dv.farmers) || 0)
          };
        });
      }
      cleanSurvey[cropKey] = {
        month: String(entry.month || ''),
        cropYear: String(entry.cropYear || ''),
        asOfDate: formatThaiAsOfDate(entry.asOfDate || ''),
        isFallback: Boolean(entry.isFallback),
        totalArea: Number(entry.totalArea) || 0,
        totalCumulativeArea: (entry.totalCumulativeArea !== undefined && entry.totalCumulativeArea !== null) ? (Number(entry.totalCumulativeArea) || 0) : (Number(entry.totalArea) || 0),
        totalFarmers: Math.round(Number(entry.totalFarmers) || 0),
        districts: distOut
      };
    });
    copy.plantingSurvey = cleanSurvey;
  }
  return copy;
}

export function computeCycleInfo(selectedMonth, months, currentMonth, nowMs) {
  const pad = n => String(n).padStart(2, '0');
  const thaiMonthsShort = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];

  const activeMonthName = months?.[0] || currentMonth || getCurrentThaiMonthString();
  const isPastMonth = selectedMonth && selectedMonth !== activeMonthName;

  if (isPastMonth) {
    return {
      status: 'closed_past',
      isOpen: false,
      title: 'สถานะรอบรับข้อมูล',
      mainNumber: 'ปิดรอบแล้ว',
      unit: 'สรุปผลเรียบร้อย',
      subText: `ตัดยอด 25 ของรอบเดือน ${selectedMonth}`,
      scheduleTip: `รอบเดือน ${selectedMonth} ปิดรับข้อมูลและสรุปผลเรียบร้อยแล้ว`
    };
  }

  const now = new Date(nowMs);
  const year = now.getFullYear();
  const month = now.getMonth();

  const openTimeMs = new Date(year, month, 1, 0, 0, 0, 0).getTime();
  const closeTimeMs = new Date(year, month, 25, 23, 59, 59, 999).getTime();
  const currentMonthThai = thaiMonthsShort[month];
  const currentYearThai = year + 543;

  if (nowMs >= openTimeMs && nowMs <= closeTimeMs) {
    const diffSec = Math.max(0, Math.floor((closeTimeMs - nowMs) / 1000));
    const days = Math.floor(diffSec / 86400);
    const hours = Math.floor((diffSec % 86400) / 3600);
    const minutes = Math.floor((diffSec % 3600) / 60);
    const seconds = diffSec % 60;
    const timeStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

    return {
      status: 'open',
      isOpen: true,
      title: 'นับถอยหลังปิดรับข้อมูล',
      mainNumber: days > 0 ? `${days} วัน ${timeStr}` : timeStr,
      unit: '',
      subText: `ตัดยอด 25 ${currentMonthThai} ${currentYearThai} เวลา 23:59 น.`,
      scheduleTip: 'เปิดรับข้อมูลทุกวันที่ 1 เวลา 00:00 น. ถึง วันที่ 25 เวลา 23:59 น. ของทุกเดือน'
    };
  }

  const nextOpenDate = new Date(year, month + 1, 1, 0, 0, 0, 0);
  const nextDiffSec = Math.max(0, Math.floor((nextOpenDate.getTime() - nowMs) / 1000));
  const nextDays = Math.floor(nextDiffSec / 86400);
  const nextHours = Math.floor((nextDiffSec % 86400) / 3600);
  const nextMinutes = Math.floor((nextDiffSec % 3600) / 60);
  const nextSeconds = nextDiffSec % 60;
  const nextTimeStr = `${pad(nextHours)}:${pad(nextMinutes)}:${pad(nextSeconds)}`;
  const nextCountdownDisplay = nextDays > 0 ? `${nextDays} วัน ${nextTimeStr}` : nextTimeStr;
  const nextMonthThai = thaiMonthsShort[nextOpenDate.getMonth()];
  const nextYearThai = nextOpenDate.getFullYear() + 543;

  return {
    status: 'closed_summary',
    isOpen: false,
    title: 'สถานะรอบรับข้อมูล',
    mainNumber: 'ปิดรับข้อมูลแล้ว',
    unit: '',
    subText: `เปิดรอบใหม่ 1 ${nextMonthThai} (เหลืออีก ${nextCountdownDisplay})`,
    scheduleTip: `ปิดรับข้อมูลเพื่อประมวลผลสรุปยอด / เปิดรอบถัดไปวันที่ 1 ${nextMonthThai} ${nextYearThai} ในอีก ${nextCountdownDisplay}`
  };
}
