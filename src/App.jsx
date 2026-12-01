import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Calendar, MapPin, RefreshCw, Printer, ExternalLink, PhoneCall,
  CheckCircle2, Clock, Sprout, Users, Compass, MoreVertical,
  X, FileSpreadsheet, Info, ChevronDown, BookOpen, ClipboardList,
  Layers, ShieldCheck
} from 'lucide-react';
import ChartsSection, { CROP_META } from './ChartsSection.jsx';
import DataTableSection from './DataTableSection.jsx';
import SourceAttributionModal from './SourceAttributionModal.jsx';
import DistrictUpdateModal, { getNowThaiDateTimeString, getCurrentThaiMonthString } from './DistrictUpdateModal.jsx';
import Tooltip from './Tooltip.jsx';
import ScreenLoaderOverlay from './ScreenLoaderOverlay.jsx';
import { useAnimatedCounter } from './useAnimatedCounter.js';
import { exportAllMonthsToExcel } from './exportExcel.js';

const DEFAULT_FORM_URL = (typeof import.meta !== 'undefined' && (import.meta.env?.VITE_DEFAULT_FORM_URL || import.meta.env?.DEFAULT_FORM_URL)) || '';
const DISTRICT_NAMES = [
  'กันทรลักษ์', 'กันทรารมย์', 'ขุขันธ์', 'ขุนหาญ', 'น้ำเกลี้ยง',
  'โนนคูณ', 'บึงบูรพ์', 'เบญจลักษ์', 'ปรางค์กู่', 'พยุห์',
  'โพธิ์ศรีสุวรรณ', 'ไพรบึง', 'ภูสิงห์', 'เมืองจันทร์', 'เมืองศรีสะเกษ',
  'ยางชุมน้อย', 'ราษีไศล', 'วังหิน', 'ศรีรัตนะ', 'ศิลาลาด',
  'ห้วยทับทัน', 'อุทุมพรพิสัย'
];

function buildInitialCleanData(requestedMonth = '') {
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
      submittedAt: null,
      reporterName: '',
      reporterPhone: '',
      channel: '',
      note: ''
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
function normalizeDataset(raw) {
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
  return copy;
}

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [screenLoading, setScreenLoading] = useState(false);
  const [screenLoadingType, setScreenLoadingType] = useState('main');
  const [screenLoadingMsg, setScreenLoadingMsg] = useState('กำลังโหลดข้อมูลพืชเศรษฐกิจจังหวัดศรีสะเกษ...');
  const [openDropdown, setOpenDropdown] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    if (modalType) {
      setActiveModal(modalType);
      const raf = requestAnimationFrame(() => setModalVisible(true));
      return () => cancelAnimationFrame(raf);
    } else {
      setModalVisible(false);
      const timer = setTimeout(() => setActiveModal(null), 300);
      return () => clearTimeout(timer);
    }
  }, [modalType]);

  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [selectedCrop, setSelectedCrop] = useState(CROP_META[0].name);
  const [isTimelineExpanded, setIsTimelineExpanded] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [editingDistrict, setEditingDistrict] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [toast, setToast] = useState('');
  const navActionsRef = useRef(null);

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 500);
    return () => clearInterval(timer);
  }, []);

  const showToast = useCallback(msg => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }, []);
  const fetchData = useCallback(async (monthName = '', force = false) => {
    const cacheKey = 'doae_sisaket_cache_v7_' + (monthName || 'latest');
    if (!force) {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = normalizeDataset(JSON.parse(cached));
          if (parsed && Array.isArray(parsed.districts)) {
            setData(parsed);
            setSelectedMonth(parsed.currentMonth);
          }
        }
      } catch {}
    }
    try {
      if (typeof window !== 'undefined' && window.google?.script?.run) {
        return new Promise(resolve => {
          window.google.script.run
            .withSuccessHandler(res => {
              if (res && Array.isArray(res.districts)) {
                const cleanData = normalizeDataset(res);
                setData(cleanData);
                setSelectedMonth(cleanData.currentMonth);
                try { localStorage.setItem(cacheKey, JSON.stringify(cleanData)); } catch {}
              }
              resolve();
            })
            .withFailureHandler(() => {
              setData(prev => prev || buildInitialCleanData(monthName));
              resolve();
            })
            .getDashboardData(monthName || null, force);
        });
      }
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
      const url = new URL('/api/dashboard', baseUrl);
      if (monthName) url.searchParams.set('month', monthName);
      if (force) url.searchParams.set('force', 'true');
      const resp = await fetch(url.toString(), {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      const json = await resp.json();
      if (json && Array.isArray(json.districts)) {
        const cleanData = normalizeDataset(json);
        setData(cleanData);
        setSelectedMonth(cleanData.currentMonth);
        try { localStorage.setItem(cacheKey, JSON.stringify(cleanData)); } catch {}
      } else throw new Error('Invalid API payload');
    } catch {
      setData(prev => prev || buildInitialCleanData(monthName));
    }
  }, []);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initDist = params.get('district');
    const initMonth = params.get('month') || '';
    if (initDist) setSelectedDistrict(initDist);
    const startMs = Date.now();
    fetchData(initMonth, false).finally(() => {
      const elapsed = Date.now() - startMs;
      const minInitialWait = 3000;
      const remaining = Math.max(0, minInitialWait - elapsed);
      setTimeout(() => {
        setLoading(false);
      }, remaining);
    });
  }, [fetchData]);
  useEffect(() => {
    const onKeyDown = e => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    };
    const onClickOutside = e => {
      if (navActionsRef.current && !navActionsRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  const handleRefresh = async () => {
    setOpenDropdown(null);
    if (cooldown > 0) return;
    setCooldown(8);
    setScreenLoadingType('main');
    setScreenLoadingMsg(`กำลังซิงก์ข้อมูลล่าสุดประจำเดือน ${selectedMonth || ''}...`);
    setScreenLoading(true);
    const startMs = Date.now();
    try {
      await fetchData(selectedMonth, true);
    } finally {
      const elapsed = Date.now() - startMs;
      const minDuration = 3000;
      const remaining = Math.max(0, minDuration - elapsed);
      setTimeout(() => {
        setScreenLoading(false);
        showToast('ซิงก์ข้อมูลล่าสุดจาก Google Sheets เรียบร้อย');
      }, remaining);
    }
  };
  const handleMonthChange = async m => {
    setOpenDropdown(null);
    if (m === selectedMonth) return;
    setScreenLoadingType('main');
    setScreenLoadingMsg(`กำลังเปลี่ยนข้อมูลประจำเดือน ${m}...`);
    setScreenLoading(true);
    setSelectedMonth(m);
    const startMs = Date.now();
    try {
      await fetchData(m, false);
    } finally {
      const elapsed = Date.now() - startMs;
      const minDuration = 3000;
      const remaining = Math.max(0, minDuration - elapsed);
      setTimeout(() => {
        setScreenLoading(false);
      }, remaining);
    }
  };
  const fetchMonthDatasetForExport = useCallback(async (monthName) => {
    const cacheKey = 'doae_sisaket_cache_v7_' + (monthName || 'latest');
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = normalizeDataset(JSON.parse(cached));
        if (parsed && Array.isArray(parsed.districts)) {
          return parsed;
        }
      }
    } catch {}

    try {
      if (typeof window !== 'undefined' && window.google?.script?.run) {
        return await new Promise(resolve => {
          window.google.script.run
            .withSuccessHandler(res => {
              if (res && Array.isArray(res.districts)) {
                const clean = normalizeDataset(res);
                try { localStorage.setItem(cacheKey, JSON.stringify(clean)); } catch {}
                resolve(clean);
              } else {
                resolve(null);
              }
            })
            .withFailureHandler(() => resolve(null))
            .getDashboardData(monthName || null, false);
        });
      }
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
      const url = new URL('/api/dashboard', baseUrl);
      if (monthName) url.searchParams.set('month', monthName);
      const resp = await fetch(url.toString(), {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      const json = await resp.json();
      if (json && Array.isArray(json.districts)) {
        const clean = normalizeDataset(json);
        try { localStorage.setItem(cacheKey, JSON.stringify(clean)); } catch {}
        return clean;
      }
    } catch {}
    return null;
  }, []);

  const handleExportExcel = async () => {
    setOpenDropdown(null);
    if (!data || !Array.isArray(data.districts)) {
      showToast('ยังไม่มีข้อมูลสำหรับส่งออก');
      return;
    }
    const monthsToExport = Array.isArray(data.months) && data.months.length > 0
      ? data.months
      : [selectedMonth || data.currentMonth || getCurrentThaiMonthString()];
    setScreenLoadingType('excel');
    setScreenLoadingMsg(`กำลังจัดเตรียมไฟล์ Excel (${monthsToExport.length} แท็บเดือน)...`);
    setScreenLoading(true);
    const startMs = Date.now();
    try {
      const res = await exportAllMonthsToExcel({
        months: monthsToExport,
        currentData: data,
        fetchMonthDataset: fetchMonthDatasetForExport,
        fileName: `รายงานพืชเศรษฐกิจ_12_ชนิด_ศรีสะเกษ_${monthsToExport[0] || 'ล่าสุด'}.xlsx`
      });
      showToast(`ส่งออกไฟล์ Excel สำเร็จ (${res.tabCount} แท็บเดือน · เฉพาะข้อมูลสาธารณะ)`);
    } catch (err) {
      showToast('เกิดข้อผิดพลาดในการส่งออกไฟล์ Excel');
    } finally {
      const elapsed = Date.now() - startMs;
      const minDuration = 1200;
      const remaining = Math.max(0, minDuration - elapsed);
      setTimeout(() => {
        setScreenLoading(false);
        setScreenLoadingType('main');
      }, remaining);
    }
  };

  const handlePrintPDF = () => {
    setOpenDropdown(null);
    window.dispatchEvent(new Event('beforeprint'));
    setTimeout(() => {
      window.print();
    }, 220);
  };
  const kpi = useMemo(() => {
    if (!data) return { area: 0, hh: 0, avg: 0, activeCrops: 0, reported: 0, totalDist: 22, pct: 0 };
    const isAll = selectedDistrict === 'ALL';
    let area = data.totalArea || 0, hh = data.totalHH || 0, activeCrops = data.activeCropsCount || 0;
    if (!isAll) {
      const dObj = data.districts.find(d => d.name === selectedDistrict);
      if (dObj) {
        area = dObj.totalArea || 0; hh = dObj.totalHH || 0;
        activeCrops = Object.values(dObj.crops || {}).filter(c => c.area > 0 || c.hh > 0).length;
      }
    }
    const avg = hh > 0 ? area / hh : 0;

    const completedCount = data.districts
      ? data.districts.filter(d => d.reported && !d.partialInfo).length
      : (data.reportedDistricts || 0);
    const reported = completedCount;
    const totalDist = data.totalDistricts || 22;
    const pct = Math.round((reported / totalDist) * 100) || 0;
    return { area, hh, avg, activeCrops, reported, totalDist, pct };
  }, [data, selectedDistrict]);

  const isCurrentMonth = useMemo(() => {
    const activeMonth = data?.months?.[0] || data?.currentMonth || getCurrentThaiMonthString();
    return !selectedMonth || selectedMonth === activeMonth;
  }, [selectedMonth, data?.months, data?.currentMonth]);

  const cycleInfo = useMemo(() => {
    const pad = n => String(n).padStart(2, '0');
    const thaiMonthsShort = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];

    const activeMonthName = data?.months?.[0] || data?.currentMonth || getCurrentThaiMonthString();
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
    const date = now.getDate();

    const openTimeMs = new Date(year, month, 5, 0, 0, 0, 0).getTime();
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
        scheduleTip: 'เปิดรับข้อมูลทุกวันที่ 5 เวลา 00:00 น. ถึง วันที่ 25 เวลา 23:59 น. ของทุกเดือน'
      };
    }

    if (nowMs < openTimeMs) {
      const nextOpenDate = new Date(year, month, 5, 0, 0, 0, 0);
      const nextDiffSec = Math.max(0, Math.floor((nextOpenDate.getTime() - nowMs) / 1000));
      const nextDays = Math.floor(nextDiffSec / 86400);
      const nextHours = Math.floor((nextDiffSec % 86400) / 3600);
      const nextMinutes = Math.floor((nextDiffSec % 3600) / 60);
      const nextSeconds = nextDiffSec % 60;
      const nextTimeStr = `${pad(nextHours)}:${pad(nextMinutes)}:${pad(nextSeconds)}`;
      const nextCountdownDisplay = nextDays > 0 ? `${nextDays} วัน ${nextTimeStr}` : nextTimeStr;
      const targetMonthThai = thaiMonthsShort[month];
      const targetYearThai = year + 543;

      return {
        status: 'upcoming',
        isOpen: false,
        title: 'สถานะรอบรับข้อมูล',
        mainNumber: 'รอเปิดรับข้อมูล',
        unit: '',
        subText: `เปิดรอบใหม่ 5 ${targetMonthThai} (เหลืออีก ${nextCountdownDisplay})`,
        scheduleTip: `รอบประจำเดือน ${targetMonthThai} ${targetYearThai} จะเปิดรับข้อมูลในวันที่ 5 ${targetMonthThai} เวลา 00:00 น. ในอีก ${nextCountdownDisplay}`
      };
    }

    const nextOpenDate = new Date(year, month + 1, 5, 0, 0, 0, 0);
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
      subText: `เปิดรอบใหม่ 5 ${nextMonthThai} (เหลืออีก ${nextCountdownDisplay})`,
      scheduleTip: `ปิดรับข้อมูลเพื่อประมวลผลสรุปยอด / เปิดรอบถัดไปวันที่ 5 ${nextMonthThai} ${nextYearThai} ในอีก ${nextCountdownDisplay}`
    };
  }, [selectedMonth, data?.months, data?.currentMonth, nowMs]);

  const temporalSummary = useMemo(() => {
    const currentMonthLabel = selectedMonth || data?.currentMonth || getCurrentThaiMonthString();
    return {
      earliestDate: `5 ${currentMonthLabel}`,
      latestTime: `25 ${currentMonthLabel} เวลา 23:59 น.`,
      rangeText: `5 – 25 ${currentMonthLabel}`
    };
  }, [data?.currentMonth, selectedMonth]);

  const handleSaveDistrictData = async (payload) => {
    setData(prev => {
      if (!prev || !prev.districts) return prev;
      let newTotalArea = 0;
      let newTotalHH = 0;
      const updatedDistricts = prev.districts.map(d => {
        if (d.name === payload.district) {
          newTotalArea += payload.totalArea;
          newTotalHH += payload.totalHH;

          let answeredCount = 0;
          CROP_META.forEach(c => {
            const item = payload.crops?.[c.name];
            const hasHH = item?.hh !== null && item?.hh !== undefined && item?.hh !== '' && !isNaN(Number(item?.hh));
            const hasArea = item?.area !== null && item?.area !== undefined && item?.area !== '' && !isNaN(Number(item?.area));
            if (hasHH || hasArea) answeredCount++;
          });
          const partialInfo = answeredCount === 12 ? null : `${answeredCount}/12 พืช`;

          return {
            ...d,
            reported: true,
            partialInfo,
            totalArea: payload.totalArea,
            totalHH: payload.totalHH,
            crops: payload.crops,
            submittedAt: payload.submittedAt,
            reporterName: payload.reporterName,
            reporterPhone: payload.reporterPhone,
            channel: 'Dashboard',
            note: 'Dashboard'
          };
        }
        newTotalArea += d.totalArea || 0;
        newTotalHH += d.totalHH || 0;
        return d;
      });

      const cropTotals = CROP_META.map(c => ({ name: c.name, group: c.group, totalArea: 0, totalHH: 0 }));
      updatedDistricts.forEach(d => {
        CROP_META.forEach((c, idx) => {
          cropTotals[idx].totalHH += d.crops?.[c.name]?.hh || 0;
          cropTotals[idx].totalArea += d.crops?.[c.name]?.area || 0;
        });
      });
      const groupTotals = {};
      CROP_META.forEach((c, idx) => {
        if (!groupTotals[c.group]) groupTotals[c.group] = { area: 0, hh: 0 };
        groupTotals[c.group].area += cropTotals[idx].totalArea;
        groupTotals[c.group].hh += cropTotals[idx].totalHH;
      });

      const updatedData = {
        ...prev,
        districts: updatedDistricts,
        totalArea: newTotalArea,
        totalHH: newTotalHH,
        cropTotals,
        groupTotals,
        reportedDistricts: updatedDistricts.filter(d => d.reported && !d.partialInfo).length
      };

      try {
        const cacheKey = 'doae_sisaket_cache_v7_' + (prev.currentMonth || 'latest');
        localStorage.setItem(cacheKey, JSON.stringify(updatedData));
      } catch {}

      return updatedData;
    });

    try {
      if (typeof window !== 'undefined' && window.google?.script?.run) {
        window.google.script.run
          .withSuccessHandler(() => {})
          .withFailureHandler(() => {})
          .updateDistrictData(payload);
      } else {
        fetch('/api/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(() => {});
      }
    } catch {}
  };
  const cardCls = 'exec-card-light';
  const pillCls = 'bg-white text-slate-700 shadow-[0_8px_25px_-6px_rgba(15,23,42,0.06)]';
  const ringCirc = 2 * Math.PI * 18;
  const ringOffset = ringCirc - (kpi.pct / 100) * ringCirc;

  const isAnimationReady = !loading && !screenLoading;
  const animatedReported = useAnimatedCounter(kpi.reported, 900, 0, isAnimationReady);
  const animatedArea = useAnimatedCounter(kpi.area, 900, 2, isAnimationReady);
  const animatedHH = useAnimatedCounter(kpi.hh, 900, 0, isAnimationReady);
  const animatedCrops = useAnimatedCounter(kpi.activeCrops, 900, 0, isAnimationReady);

  return (
    <div className="print-root min-h-screen pb-16 bg-[#F4F6FA] text-slate-800">
      <ScreenLoaderOverlay
        show={loading || screenLoading}
        type={screenLoadingType}
        message={screenLoadingMsg}
      />
      <div className={`transition-opacity duration-300 ${(loading || screenLoading) ? 'pointer-events-none select-none' : ''}`}>
        <header className="sticky top-0 z-30 backdrop-blur-md bg-[#F4F6FA]/85 no-print">
        <div className="max-w-[1560px] mx-auto px-4 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/doae_logo.png"
              alt="DOAE Logo"
              className="w-10 h-10 sm:w-11 sm:h-11 object-contain shrink-0"
            />
            <div>
              <h1 className="font-bold text-lg lg:text-xl tracking-tight leading-tight">
                ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด
              </h1>
              <p className="text-xs opacity-60">สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5" ref={navActionsRef}>
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'month' ? null : 'month')}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-bold border outline-none focus:outline-none transition cursor-pointer ${pillCls} ${
                  openDropdown === 'month' ? 'border-emerald-500/40 text-emerald-600' : 'border-slate-200/80 hover:bg-emerald-50/60 hover:text-emerald-600 hover:border-emerald-500/30'
                }`}
              >
                <Calendar className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{selectedMonth || (data?.months?.[0] || getCurrentThaiMonthString())}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openDropdown === 'month' ? 'rotate-180 text-emerald-500' : ''}`} />
              </button>

              {openDropdown === 'month' && (
                <div className="absolute right-0 mt-2.5 w-52 rounded-2xl overflow-hidden bg-white shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border border-slate-100 p-1.5 z-50 animate-fadeIn">
                  <div className="max-h-72 overflow-y-auto custom-scrollbar p-0.5 pr-1 space-y-1">
                    {(data?.months || [getCurrentThaiMonthString()]).map(m => {
                      const active = m === selectedMonth;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => handleMonthChange(m)}
                          className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer ${
                            active
                              ? 'bg-emerald-500 text-white font-bold shadow-xs'
                              : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-600'
                          }`}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'district' ? null : 'district')}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-bold border outline-none focus:outline-none transition cursor-pointer ${pillCls} ${
                  openDropdown === 'district' ? 'border-emerald-500/40 text-emerald-600' : 'border-slate-200/80 hover:bg-emerald-50/60 hover:text-emerald-600 hover:border-emerald-500/30'
                }`}
              >
                <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  {selectedDistrict === 'ALL'
                    ? `ภาพรวมทั้งจังหวัด (${kpi.totalDist} อำเภอ)`
                    : `อำเภอ${selectedDistrict}`}
                </span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openDropdown === 'district' ? 'rotate-180 text-emerald-500' : ''}`} />
              </button>

              {openDropdown === 'district' && (
                <div className="absolute right-0 mt-2.5 w-64 rounded-2xl overflow-hidden bg-white shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border border-slate-100 p-1.5 z-50 animate-fadeIn">
                  <div className="max-h-76 overflow-y-auto custom-scrollbar p-0.5 pr-1.5 space-y-1">
                    <button
                      type="button"
                      onClick={() => { setSelectedDistrict('ALL'); setOpenDropdown(null); }}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer ${
                        selectedDistrict === 'ALL'
                          ? 'bg-emerald-500 text-white font-bold shadow-xs'
                          : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-600'
                      }`}
                    >
                      ภาพรวมทั้งจังหวัด ({kpi.totalDist} อำเภอ)
                    </button>
                    {(data?.districts || []).map(d => {
                      const active = d.name === selectedDistrict;
                      return (
                        <button
                          key={d.name}
                          type="button"
                          onClick={() => { setSelectedDistrict(d.name); setOpenDropdown(null); }}
                          className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer ${
                            active
                              ? 'bg-emerald-500 text-white font-bold shadow-xs'
                              : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-600'
                          }`}
                        >
                          อำเภอ{d.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {isCurrentMonth && cycleInfo.isOpen && (
              <Tooltip content="บันทึกและปรับปรุงข้อมูลพืชเศรษฐกิจรายอำเภอ" position="bottom">
                <button
                  type="button"
                  onClick={() => {
                    setEditingDistrict(selectedDistrict !== 'ALL' ? selectedDistrict : '');
                    setIsUpdateModalOpen(true);
                  }}
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_8px_25px_-6px_rgba(16,185,129,0.4)] transition cursor-pointer shrink-0 active:scale-95"
                >
                  <Sprout className="w-4 h-4 shrink-0" />
                  <span>+ บันทึก/อัปเดตข้อมูล</span>
                </button>
              </Tooltip>
            )}

            <div className="relative">
              <Tooltip content="ตัวเลือกเพิ่มเติม" position="bottom-end">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'more' ? null : 'more')}
                  aria-label="เมนูตัวเลือกหลัก"
                  className={`w-10 h-10 rounded-full flex items-center justify-center border outline-none focus:outline-none transition cursor-pointer ${pillCls} ${
                    openDropdown === 'more' ? 'border-emerald-500/40 text-emerald-600' : 'border-transparent hover:bg-emerald-50 hover:text-emerald-600'
                  }`}
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </Tooltip>
              {openDropdown === 'more' && (
                <div className="absolute right-0 mt-2.5 w-80 rounded-2xl bg-white shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border border-slate-100 p-2 z-50 space-y-0.5 text-sm font-semibold text-slate-700 whitespace-nowrap">
                  <button
                    onClick={handleRefresh}
                    disabled={cooldown > 0}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 text-emerald-500 shrink-0 ${cooldown > 0 ? 'animate-spin' : ''}`} />
                    <span>{cooldown > 0 ? `รอรีเฟรช (${cooldown}s)` : 'รีเฟรชข้อมูลล่าสุด'}</span>
                  </button>
                  <button
                    onClick={handleExportExcel}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>ส่งออกไฟล์ Excel (.xlsx)</span>
                  </button>
                  <button
                    onClick={handlePrintPDF}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>พิมพ์รายงาน PDF</span>
                  </button>
                  <a
                    href={data?.formUrl || DEFAULT_FORM_URL || '#'}
                    target={data?.formUrl || DEFAULT_FORM_URL ? '_blank' : '_self'}
                    rel="noreferrer"
                    onClick={e => {
                      setOpenDropdown(null);
                      if (!data?.formUrl && !DEFAULT_FORM_URL) {
                        e.preventDefault();
                        showToast('ยังไม่ได้กำหนดลิงก์ Google Forms');
                      }
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition"
                  >
                    <ExternalLink className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>เปิดแบบฟอร์มเดิม (Google Forms)</span>
                  </a>
                  <button
                    onClick={() => { setOpenDropdown(null); setIsCompareModalOpen(true); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer text-emerald-800 font-semibold"
                  >
                    <BookOpen className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>แหล่งข้อมูลอ้างอิง</span>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    onClick={() => { setOpenDropdown(null); setModalType('manual'); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer text-slate-700"
                  >
                    <Clock className="w-4 h-4 text-violet-500 shrink-0" />
                    <span>รอบเวลาเปิดรับข้อมูลและคู่มือระบบ</span>
                  </button>
                  <button
                    onClick={() => { setOpenDropdown(null); setModalType('about'); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer"
                  >
                    <Info className="w-4 h-4 text-sky-500 shrink-0" />
                    <span>เกี่ยวกับระบบ</span>
                  </button>
                  <button
                    onClick={() => { setOpenDropdown(null); setModalType('contact'); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer"
                  >
                    <PhoneCall className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>ติดต่อผู้ดูแลระบบ</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-[1560px] mx-auto px-4 lg:px-8 mt-2 space-y-6 tabular-nums">
        <div className="hidden print-only-header">
          <div className="flex items-center gap-3">
            <img src="/doae_logo.png" alt="DOAE Logo" className="w-11 h-11 object-contain shrink-0" />
            <div>
              <div className="font-bold text-base text-slate-900 leading-tight">
                รายงานสถานการณ์พืชเศรษฐกิจ 12 ชนิด จังหวัดศรีสะเกษ
              </div>
              <div className="text-xs text-slate-500">
                กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร
              </div>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600 space-y-0.5">
            <div className="font-bold text-emerald-700">
              รอบข้อมูล: ประจำเดือน{selectedMonth || data?.currentMonth || getCurrentThaiMonthString()}
            </div>
            <div>
              ขอบเขต: {selectedDistrict === 'ALL' ? `ภาพรวมทั้งจังหวัด (${kpi.totalDist} อำเภอ)` : `อำเภอ${selectedDistrict}`} · พิมพ์เมื่อ {getNowThaiDateTimeString()}
            </div>
          </div>
        </div>
        <div className="print-kpi-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <div className={`print-kpi-card relative overflow-hidden rounded-3xl p-6 ${cardCls} card-lift border border-slate-200/60`}>
            <div
              className="pointer-events-none absolute -top-6 -right-6 w-36 h-36"
              style={{ background: 'radial-gradient(circle at top right, rgba(14, 165, 233, 0.24) 0%, rgba(14, 165, 233, 0.06) 45%, transparent 72%)' }}
            />
            <div className="relative flex items-start justify-between gap-2">
              <span className="text-base lg:text-[17px] font-bold text-slate-700">ความคืบหน้าการส่งข้อมูล</span>
              <CheckCircle2 className="w-6 h-6 text-sky-500 shrink-0" />
            </div>
            <div className="relative flex items-baseline gap-2 mt-4">
              <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900">
                {animatedReported}/{kpi.totalDist}
              </span>
              <span className="text-sm font-semibold text-slate-400">อำเภอ</span>
            </div>
          </div>

          <div className={`print-kpi-card relative overflow-hidden rounded-3xl p-6 ${cardCls} card-lift border border-slate-200/60`}>
            <div
              className="pointer-events-none absolute -top-6 -right-6 w-36 h-36"
              style={{ background: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0.06) 45%, transparent 72%)' }}
            />
            <div className="relative flex items-start justify-between gap-2">
              <span className="text-base lg:text-[17px] font-bold text-slate-700">พื้นที่เพาะปลูกรวม</span>
              <Sprout className="w-6 h-6 text-emerald-500 shrink-0" />
            </div>
            <div className="relative flex items-baseline gap-2 mt-4">
              <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 whitespace-nowrap">
                {animatedArea.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-sm font-semibold text-slate-400">ไร่</span>
            </div>
          </div>

          <div className={`print-kpi-card relative overflow-hidden rounded-3xl p-6 ${cardCls} card-lift border border-slate-200/60`}>
            <div
              className="pointer-events-none absolute -top-6 -right-6 w-36 h-36"
              style={{ background: 'radial-gradient(circle at top right, rgba(245, 158, 11, 0.25) 0%, rgba(245, 158, 11, 0.06) 45%, transparent 72%)' }}
            />
            <div className="relative flex items-start justify-between gap-2">
              <span className="text-base lg:text-[17px] font-bold text-slate-700">เกษตรกรผู้ปลูก</span>
              <Users className="w-6 h-6 text-amber-500 shrink-0" />
            </div>
            <div className="relative flex items-baseline gap-2 mt-4">
              <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 whitespace-nowrap">
                {Math.round(animatedHH).toLocaleString('th-TH')}
              </span>
              <span className="text-sm font-semibold text-slate-400">ครัวเรือน</span>
            </div>
          </div>

          <Tooltip content={cycleInfo.scheduleTip} position="bottom" className="w-full h-full block">
            <div className={`print-kpi-card relative overflow-hidden rounded-3xl p-6 h-full ${cardCls} card-lift border border-slate-200/60`}>
              <div
                className="pointer-events-none absolute -top-6 -right-6 w-36 h-36"
                style={{ background: 'radial-gradient(circle at top right, rgba(139, 92, 246, 0.24) 0%, rgba(139, 92, 246, 0.06) 45%, transparent 72%)' }}
              />
              <div className="relative flex items-start justify-between gap-2">
                <span className="text-base lg:text-[17px] font-bold text-slate-700">{cycleInfo.title}</span>
                <Clock className="w-6 h-6 text-violet-500 shrink-0" />
              </div>
              <div className="relative flex flex-col justify-end mt-4">
                <div className="flex items-baseline gap-2">
                  {cycleInfo.isOpen ? (
                    <>
                      <span className="text-sm sm:text-base font-bold text-slate-500 shrink-0">
                        เหลืออีก
                      </span>
                      <span className="font-extrabold text-2xl sm:text-3xl lg:text-[34px] text-slate-900 tracking-tight tabular-nums">
                        {cycleInfo.mainNumber}
                      </span>
                      {cycleInfo.unit && (
                        <span className="text-sm sm:text-base font-bold text-slate-500 shrink-0">
                          {cycleInfo.unit}
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="font-extrabold text-2xl sm:text-3xl lg:text-[30px] text-slate-900 tracking-tight whitespace-nowrap">
                        {cycleInfo.mainNumber}
                      </span>
                      {cycleInfo.unit && (
                        <span className="text-xs sm:text-sm font-semibold text-slate-400 truncate">
                          {cycleInfo.unit}
                        </span>
                      )}
                    </>
                  )}
                </div>
                {cycleInfo.subText && (
                  <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate tabular-nums">
                    {cycleInfo.subText}
                  </div>
                )}
              </div>
            </div>
          </Tooltip>
        </div>
        <div className={`rounded-3xl p-5 sm:p-6 ${cardCls} no-print border border-slate-100 shadow-sm transition-all`}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-heading font-bold text-base text-slate-800">
                กระดานไทม์ไลน์กำกับการส่งข้อมูลรายอำเภอ
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                แสดงวันและเวลาที่แต่ละอำเภอส่งข้อมูลจริง
              </p>
            </div>

            <Tooltip content={isTimelineExpanded ? 'พับเก็บ' : 'คลี่ออกดู 22 อำเภอ'} position="left">
              <button
                type="button"
                onClick={() => setIsTimelineExpanded(!isTimelineExpanded)}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer shrink-0"
                aria-label={isTimelineExpanded ? 'พับเก็บ' : 'คลี่ออกดู 22 อำเภอ'}
              >
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isTimelineExpanded ? 'rotate-180 text-emerald-600' : 'text-slate-500'}`} />
              </button>
            </Tooltip>
          </div>

          {isTimelineExpanded && (
            <div className="mt-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
                {(data?.districts || []).map(d => {
                  const isReported = d.reported;
                  const partialInfo = d.partialInfo;
                  const rawChannel = d.channel || d.note || '';
                  const channel = rawChannel.includes('Dashboard')
                    ? 'Dashboard'
                    : rawChannel.includes('Google Forms')
                      ? 'Google Forms'
                      : (rawChannel.includes('เจ้าหน้าที่แก้ไขโดยตรง') || rawChannel.includes('จนท.') || rawChannel.includes('เจ้าหน้าที่'))
                        ? 'เจ้าหน้าที่แก้ไขโดยตรง'
                        : rawChannel;

                  const tooltipLines = [];
                  if (!isReported) {
                    tooltipLines.push('ยังไม่มีการส่งข้อมูลประจำเดือน (รอข้อมูล)');
                  } else {
                    if (channel === 'Dashboard') {
                      if (d.reporterName) tooltipLines.push(`ผู้บันทึก: ${d.reporterName}`);
                      if (d.reporterPhone) tooltipLines.push(`เบอร์โทร: ${d.reporterPhone}`);
                      if (d.submittedAt) tooltipLines.push(`ส่งเมื่อ: ${d.submittedAt}`);
                      tooltipLines.push('ช่องทาง: Dashboard');
                    } else if (channel === 'Google Forms') {
                      if (d.submittedAt) tooltipLines.push(`ส่งเมื่อ: ${d.submittedAt}`);
                      tooltipLines.push('ช่องทาง: Google Forms');
                    } else if (channel === 'เจ้าหน้าที่แก้ไขโดยตรง') {
                      tooltipLines.push(`ผู้บันทึก: ${d.reporterName || 'เจ้าหน้าที่เกษตรจังหวัด'}`);
                      if (d.reporterPhone) tooltipLines.push(`เบอร์โทร: ${d.reporterPhone}`);
                      if (d.submittedAt) tooltipLines.push(`แก้ไขล่าสุดเมื่อ: ${d.submittedAt}`);
                      tooltipLines.push('ช่องทาง: เจ้าหน้าที่แก้ไขโดยตรง');
                    } else {
                      if (d.reporterName) tooltipLines.push(`ผู้บันทึก: ${d.reporterName}`);
                      if (d.reporterPhone) tooltipLines.push(`เบอร์โทร: ${d.reporterPhone}`);
                      if (d.submittedAt) tooltipLines.push(`ส่งเมื่อ: ${d.submittedAt}`);
                      if (channel) tooltipLines.push(`ช่องทาง: ${channel}`);
                    }
                  }
                  const tooltipText = tooltipLines.join('\n');

                  return (
                    <Tooltip key={d.name} content={tooltipText} position="top" className="block">
                      <div
                        className={`p-3 rounded-2xl text-left text-xs transition border flex flex-col justify-between gap-1.5 select-none h-full ${
                          isReported
                            ? partialInfo
                              ? 'bg-amber-50/50 border-amber-200/80 hover:border-amber-300'
                              : 'bg-white border-slate-200/80 shadow-2xs hover:border-emerald-300'
                            : 'bg-slate-50/80 border-slate-200/70 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className={`font-bold ${isReported ? 'text-slate-800' : 'text-slate-500'}`}>
                            {d.name}
                          </span>
                          {isReported ? (
                            partialInfo ? (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
                                {partialInfo}
                              </span>
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                            )
                          ) : (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
                              ยังไม่ส่งข้อมูล
                            </span>
                          )}
                        </div>
                        <div className={`text-[10.5px] truncate font-medium ${isReported ? 'text-slate-500' : 'text-slate-400'}`}>
                          {isReported ? (d.submittedAt || 'มีข้อมูลแล้ว') : 'รอข้อมูล'}
                        </div>
                      </div>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        <ChartsSection
          data={data}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          selectedCrop={selectedCrop}
          onSelectCrop={setSelectedCrop}
          darkMode={false}
          isReady={isAnimationReady}
        />
        <DataTableSection
          districts={data?.districts || []}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          currentMonth={selectedMonth || data?.currentMonth || getCurrentThaiMonthString()}
          darkMode={false}
          onToast={showToast}
          onExportExcel={handleExportExcel}
        />
      </main>
      </div>
      {activeModal && (
        <div
          onClick={() => setModalType(null)}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 no-print transition-opacity duration-300 ease-out ${
            modalVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div
            className={`max-w-xl w-full rounded-3xl p-6 sm:p-7 bg-white shadow-2xl transition-all duration-300 ease-out ${
              modalVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-3'
            }`}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-lg sm:text-xl text-slate-800">
                {activeModal === 'manual'
                  ? 'รอบเวลาเปิดรับข้อมูลและคู่มือระบบ'
                  : activeModal === 'about'
                    ? 'เกี่ยวกับระบบ'
                    : 'ติดต่อผู้ดูแลระบบ'}
              </h3>
              <Tooltip content="ปิดหน้าต่าง" position="bottom-end">
                <button
                  onClick={() => setModalType(null)}
                  className="group w-9 h-9 rounded-full bg-rose-50 border border-rose-200/80 text-rose-500 hover:bg-rose-600 hover:text-white hover:border-rose-600 flex items-center justify-center transition-all duration-200 hover:shadow-[0_4px_12px_rgba(244,63,94,0.35)] active:scale-95 cursor-pointer"
                  aria-label="ปิดหน้าต่าง"
                >
                  <X className="w-4.5 h-4.5 transition-transform duration-200 group-hover:rotate-90" />
                </button>
              </Tooltip>
            </div>
            {activeModal === 'manual' ? (
              <div className="space-y-4 text-slate-600">
                <div className="p-4 sm:p-5 rounded-2xl bg-violet-50/70 border border-violet-100">
                  <div className="font-bold text-violet-950 text-sm sm:text-[15px] flex items-center gap-2.5 mb-2.5">
                    <Clock className="w-5 h-5 text-violet-600 shrink-0" />
                    <span>รอบเวลาเปิด-ปิดรับข้อมูลประจำเดือน</span>
                  </div>
                  <ul className="space-y-2 text-slate-700 text-xs sm:text-[14px] leading-relaxed">
                    <li><strong>เปิดรับข้อมูล:</strong> ทุกวันที่ 5 เวลา 00:00 น. ของทุกเดือน</li>
                    <li><strong>ปิดรับข้อมูล (ตัดยอด):</strong> ทุกวันที่ 25 เวลา 23:59 น. ของทุกเดือน</li>
                    <li><strong>ช่วงพักระบบและสรุปผล:</strong> วันที่ 26 จนถึงสิ้นเดือน และวันที่ 1–4 ของเดือนถัดไป (เพื่อให้ระบบประมวลผลสรุปยอด)</li>
                  </ul>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100/80 space-y-2.5 text-xs sm:text-[14px] leading-relaxed">
                  <div className="font-bold text-emerald-950 text-sm sm:text-[15px] flex items-center gap-2.5 mb-1.5">
                    <ClipboardList className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>แนวปฏิบัติและระเบียบการบันทึกข้อมูล:</span>
                  </div>
                  <p className="text-slate-700"><strong>พืชที่ไม่ได้ปลูก:</strong> สามารถเว้นว่างไว้ได้ ระบบจะเติมเลข 0 ให้อัตโนมัติเมื่อกดบันทึกข้อมูล (หรือจะกรอกเลข 0 ก็ได้เช่นกัน)</p>
                  <p className="text-slate-700"><strong>ทศนิยม:</strong> ช่องพื้นที่ปลูก (ไร่) รองรับทศนิยมได้สูงสุด 2 ตำแหน่ง</p>
                  <p className="text-slate-700"><strong>สิทธิ์เจ้าหน้าที่จังหวัด:</strong> ในช่วงปิดระบบสรุปผล เจ้าหน้าที่ระดับจังหวัดยังสามารถปรับปรุงแก้ไขฐานข้อมูลได้ตลอดเวลา</p>
                </div>
                <p className="pt-2 text-xs sm:text-[12.5px] text-slate-400 font-medium">กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</p>
              </div>
            ) : activeModal === 'about' ? (
              <div className="space-y-4 text-slate-600">
                <div className="p-4 sm:p-5 rounded-2xl bg-violet-50/70 border border-violet-100">
                  <div className="font-bold text-violet-950 text-sm sm:text-[15px] flex items-center justify-between gap-2.5 mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <Info className="w-5 h-5 text-violet-600 shrink-0" />
                      <span>ข้อมูลระบบและวัตถุประสงค์</span>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-violet-100 text-violet-800 border border-violet-200/60">
                      v2.14.4
                    </span>
                  </div>
                  <ul className="space-y-2 text-slate-700 text-xs sm:text-[14px] leading-relaxed">
                    <li><strong>ชื่อระบบ:</strong> ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด จังหวัดศรีสะเกษ</li>
                    <li><strong>วัตถุประสงค์:</strong> เพื่อติดตาม รวบรวม และประมวลผลข้อมูลทะเบียนเกษตรกรและพื้นที่เพาะปลูกประจำเดือนจากทั้ง 22 อำเภอ สนับสนุนการวางแผนยุทธศาสตร์และการตัดสินใจเชิงนโยบาย</li>
                    <li><strong>รอบข้อมูล:</strong> ประจำเดือนพฤศจิกายน 2569 (ตัดยอดทุกวันที่ 25 ของเดือน)</li>
                  </ul>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100/80 space-y-2 text-xs sm:text-[14px] leading-relaxed">
                  <div className="font-bold text-emerald-950 text-sm sm:text-[15px] flex items-center gap-2.5 mb-2">
                    <Sprout className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>ขอบเขตพืชเศรษฐกิจ 12 ชนิด (5 กลุ่มสินค้า):</span>
                  </div>
                  <ul className="space-y-1.5 text-slate-700">
                    <li><strong>สินค้าข้าว:</strong> ข้าวขาวดอกมะลิ 105</li>
                    <li><strong>พืชผัก:</strong> หอมแดง, กระเทียม, พริก</li>
                    <li><strong>พืชไร่:</strong> ข้าวโพดเลี้ยงสัตว์, มันสำปะหลังโรงงาน, อ้อยโรงงาน</li>
                    <li><strong>ไม้ผล:</strong> ทุเรียน, ส้มโอ</li>
                    <li><strong>ไม้ยืนต้น:</strong> มะพร้าว, ยางพารา, ปาล์มน้ำมัน</li>
                  </ul>
                </div>
                <p className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs sm:text-[12.5px] text-slate-400 font-medium">
                  <span>กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</span>
                  <span>© 2569 กรมส่งเสริมการเกษตร</span>
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center pt-1 pb-2">
                <img
                  src="/admin_avatar.png?v=2"
                  alt="นายอนุชิต แสงดี"
                  className="h-32 sm:h-36 w-auto object-contain select-none mb-3"
                />
                <div className="space-y-1">
                  <div className="font-bold text-lg sm:text-xl text-slate-800">นายอนุชิต แสงดี</div>
                  <div className="text-xs sm:text-sm text-slate-500">กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</div>
                </div>
                <a
                  href="tel:[REDACTED_PHONE]"
                  className="mt-5 inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base shadow-[0_8px_20px_-6px_rgba(16,185,129,0.5)] hover:shadow-[0_12px_24px_-6px_rgba(16,185,129,0.55)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" />
                  <span>โทร. [REDACTED_PHONE]</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
      <SourceAttributionModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        selectedCrop={selectedCrop || 'หอมแดง'}
        currentMonth={selectedMonth || data?.currentMonth || getCurrentThaiMonthString()}
      />
      <DistrictUpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        districts={data?.districts || []}
        initialDistrict={editingDistrict || (selectedDistrict !== 'ALL' ? selectedDistrict : '')}
        currentMonth={selectedMonth || data?.currentMonth || getCurrentThaiMonthString()}
        onSave={handleSaveDistrictData}
        onToast={showToast}
      />
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4.5 py-3 rounded-2xl bg-white/95 backdrop-blur-md text-slate-800 text-xs font-bold shadow-[0_20px_50px_-10px_rgba(15,23,42,0.18),0_4px_12px_-2px_rgba(15,23,42,0.06)] border border-slate-100 flex items-center gap-2.5 animate-slideUp no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
