import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CROP_META } from '../../shared/constants/crops';
import { DISTRICT_NAMES, buildInitialCleanData, normalizeDataset, computeCycleInfo } from './utils/dataset';
import { readCropsCache, writeCropsCache } from '../../shared/utils/cropsCache';
import { exportAllMonthsToExcel } from './utils/exportExcel';
import { useAnimatedCounter } from '../../shared/hooks/useAnimatedCounter';
import ScreenLoaderOverlay from '../../shared/components/ScreenLoaderOverlay';
import HeaderBar from './components/HeaderBar';
import KpiAndTimelineSection from './components/KpiAndTimelineSection';
import ChartsSection from './components/ChartsSection';
import DataTableSection from './components/DataTableSection';
import SourceAttributionModal from './components/SourceAttributionModal';
import DistrictUpdateModal, { getCurrentThaiMonthString } from './components/DistrictUpdateModal';
import SystemInfoModals from '../../shared/components/SystemInfoModals';
import SiteFooter from '../../shared/components/SiteFooter';

const MIN_LOADER_DURATION_MS = 1000;

export default function CropsModule({
  splashManaged = false,
  splashActive = false,
  onInitialReady = null
}) {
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
  const toastTimerRef = useRef(null);
  const isMountedRef = useRef(true);
  const fetchSeqRef = useRef(0);
  const fetchAbortRef = useRef(null);
  const isExportingRef = useRef(false);

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      fetchAbortRef.current?.abort();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let timer = null;
    const stopTimer = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    const startTimer = () => {
      if (timer) return;
      timer = setInterval(() => {
        setNowMs(Date.now());
      }, 500);
    };
    const handleVisibility = () => {
      if (document.hidden) {
        stopTimer();
      } else {
        setNowMs(Date.now());
        startTimer();
      }
    };
    if (!document.hidden) startTimer();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      stopTimer();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const showToast = useCallback(msg => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  const fetchData = useCallback(async (monthName = '', force = false) => {
    const reqSeq = ++fetchSeqRef.current;
    fetchAbortRef.current?.abort();
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    fetchAbortRef.current = controller;

    if (!force) {
      const cached = readCropsCache(monthName, Date.now(), null, normalizeDataset);
      if (cached.data && isMountedRef.current && reqSeq === fetchSeqRef.current) {
        setData(cached.data);
        setSelectedMonth(cached.data.currentMonth);
      }
    }
    try {
      if (typeof window !== 'undefined' && window.google?.script?.run) {
        return new Promise(resolve => {
          window.google.script.run
            .withSuccessHandler(res => {
              if (res && Array.isArray(res.districts)) {
                const cleanData = normalizeDataset(res);
                if (isMountedRef.current && reqSeq === fetchSeqRef.current) {
                  setData(cleanData);
                  setSelectedMonth(cleanData.currentMonth);
                }
                writeCropsCache(monthName, cleanData);
                resolve(true);
                return;
              }
              resolve(false);
            })
            .withFailureHandler(() => {
              if (isMountedRef.current && reqSeq === fetchSeqRef.current) {
                setData(prev => prev || buildInitialCleanData(monthName));
              }
              resolve(false);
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
        headers: { 'Accept': 'application/json' },
        ...(controller ? { signal: controller.signal } : {})
      });
      if (!resp.ok) throw new Error('Dashboard API response error');
      const json = await resp.json();
      if (json && Array.isArray(json.districts)) {
        const cleanData = normalizeDataset(json);
        if (isMountedRef.current && reqSeq === fetchSeqRef.current) {
          setData(cleanData);
          setSelectedMonth(cleanData.currentMonth);
        }
        writeCropsCache(monthName, cleanData);
        return true;
      }
      throw new Error('Invalid API payload');
    } catch (err) {
      if (err?.name === 'AbortError') return null;
      if (isMountedRef.current && reqSeq === fetchSeqRef.current) {
        setData(prev => prev || buildInitialCleanData(monthName));
      }
      return false;
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    let loaderTimer = null;
    const params = new URLSearchParams(window.location.search);
    const initDist = params.get('district')?.trim() || '';
    const initMonth = params.get('month')?.trim() || '';
    if (initDist && DISTRICT_NAMES.includes(initDist)) setSelectedDistrict(initDist);
    const cached = readCropsCache(initMonth, Date.now(), null, normalizeDataset);
    if (cached.data) {
      setData(cached.data);
      setSelectedMonth(cached.data.currentMonth);
      if (splashManaged) {
        setLoading(false);
        onInitialReady?.();
      } else {
        loaderTimer = setTimeout(() => {
          if (isMounted) setLoading(false);
        }, MIN_LOADER_DURATION_MS);
      }
      if (!cached.isFresh) {
        fetchData(initMonth, false);
      }
      return () => {
        isMounted = false;
        if (loaderTimer) clearTimeout(loaderTimer);
      };
    }
    const startMs = Date.now();
    fetchData(initMonth, false).finally(() => {
      if (!isMounted) return;
      if (splashManaged) {
        setLoading(false);
        onInitialReady?.();
        return;
      }
      const elapsed = Date.now() - startMs;
      const remaining = Math.max(0, MIN_LOADER_DURATION_MS - elapsed);
      loaderTimer = setTimeout(() => {
        if (isMounted) setLoading(false);
      }, remaining);
    });
    return () => {
      isMounted = false;
      if (loaderTimer) clearTimeout(loaderTimer);
    };
  }, [fetchData, splashManaged, onInitialReady]);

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
    let refreshed = false;
    try {
      refreshed = await fetchData(selectedMonth, true);
    } finally {
      const elapsed = Date.now() - startMs;
      const remaining = Math.max(0, MIN_LOADER_DURATION_MS - elapsed);
      setTimeout(() => {
        if (!isMountedRef.current) return;
        setScreenLoading(false);
        if (refreshed === true) {
          showToast('ซิงก์ข้อมูลล่าสุดจาก Google Sheets เรียบร้อย');
        } else if (refreshed === false) {
          showToast('ไม่สามารถซิงก์ข้อมูลล่าสุดได้ชั่วคราว กรุณาลองใหม่อีกครั้ง');
        }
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
      const cached = readCropsCache(m, Date.now(), null, normalizeDataset);
      if (cached.data && cached.isFresh) {
        setData(cached.data);
        setSelectedMonth(cached.data.currentMonth);
      } else {
        await fetchData(m, false);
      }
    } finally {
      const elapsed = Date.now() - startMs;
      const remaining = Math.max(0, MIN_LOADER_DURATION_MS - elapsed);
      setTimeout(() => {
        if (!isMountedRef.current) return;
        setScreenLoading(false);
      }, remaining);
    }
  };

  const fetchMonthDatasetForExport = useCallback(async (monthName) => {
    const cached = readCropsCache(monthName, Date.now(), null, normalizeDataset);
    if (cached.data) return cached.data;

    try {
      if (typeof window !== 'undefined' && window.google?.script?.run) {
        return await new Promise(resolve => {
          window.google.script.run
            .withSuccessHandler(res => {
              if (res && Array.isArray(res.districts)) {
                const clean = normalizeDataset(res);
                writeCropsCache(monthName, clean);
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
      if (!resp.ok) return null;
      const json = await resp.json();
      if (json && Array.isArray(json.districts)) {
        const clean = normalizeDataset(json);
        writeCropsCache(monthName, clean);
        return clean;
      }
    } catch {}
    return null;
  }, []);

  const handleExportExcel = async () => {
    setOpenDropdown(null);
    if (isExportingRef.current) return;
    if (!data || !Array.isArray(data.districts)) {
      showToast('ยังไม่มีข้อมูลสำหรับส่งออก');
      return;
    }
    isExportingRef.current = true;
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
      if (isMountedRef.current) {
        showToast(`ส่งออกไฟล์ Excel สำเร็จ (${res.tabCount} แท็บเดือน · เฉพาะข้อมูลสาธารณะ)`);
      }
    } catch {
      if (isMountedRef.current) {
        showToast('เกิดข้อผิดพลาดในการส่งออกไฟล์ Excel');
      }
    } finally {
      isExportingRef.current = false;
      const elapsed = Date.now() - startMs;
      const remaining = Math.max(0, MIN_LOADER_DURATION_MS - elapsed);
      setTimeout(() => {
        if (!isMountedRef.current) return;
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
    return computeCycleInfo(selectedMonth, data?.months, data?.currentMonth, nowMs);
  }, [selectedMonth, data?.months, data?.currentMonth, nowMs]);

  const handleSaveDistrictData = async (payload) => {
    if (typeof window !== 'undefined' && window.google?.script?.run) {
      const res = await new Promise((resolve, reject) => {
        window.google.script.run
          .withSuccessHandler(resolve)
          .withFailureHandler(err => reject(new Error(err?.message || 'ไม่สามารถบันทึกข้อมูลได้')))
          .updateDistrictData(payload);
      });
      if (res && (res.error || res.status === 'error')) {
        throw new Error(res.error || res.message || 'ไม่สามารถบันทึกข้อมูลได้');
      }
    } else {
      const resp = await fetch('/api/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      let json = null;
      try {
        json = await resp.json();
      } catch {}
      if (!resp.ok || json?.error || json?.status === 'error') {
        throw new Error(json?.error || json?.message || `ไม่สามารถบันทึกข้อมูลได้ (HTTP ${resp.status})`);
      }
    }

    const prev = data;
    if (!prev || !prev.districts) return;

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
          submittedAt: payload.submittedAt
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

    const newReportedDistricts = updatedDistricts.filter(d => d.reported && !d.partialInfo).length;
    const targetMonth = prev.currentMonth || payload.month || getCurrentThaiMonthString();
    const prevHistory = Array.isArray(prev.history) ? prev.history : [];
    const existingIdx = prevHistory.findIndex(h => h && h.month === targetMonth);
    const existingEntry = existingIdx >= 0 ? prevHistory[existingIdx] : null;
    const historyDistricts = {};
    updatedDistricts.forEach(d => {
      const existingDist = existingEntry?.districts?.[d.name];
      historyDistricts[d.name] = {
        ...(existingDist || {}),
        reported: Boolean(d.reported),
        area: d.totalArea || 0,
        hh: d.totalHH || 0
      };
    });
    historyDistricts[payload.district] = {
      reported: true,
      area: payload.totalArea,
      hh: payload.totalHH,
      crops: payload.crops
    };
    const nextHistoryEntry = {
      ...(existingEntry || {}),
      month: targetMonth,
      area: newTotalArea,
      hh: newTotalHH,
      reportedDistricts: newReportedDistricts,
      districts: historyDistricts
    };
    const nextHistory = existingIdx >= 0
      ? prevHistory.map((h, idx) => (idx === existingIdx ? nextHistoryEntry : h))
      : [...prevHistory, nextHistoryEntry];

    const updatedData = {
      ...prev,
      districts: updatedDistricts,
      totalArea: newTotalArea,
      totalHH: newTotalHH,
      cropTotals,
      groupTotals,
      reportedDistricts: newReportedDistricts,
      history: nextHistory
    };

    if (isMountedRef.current) {
      setData(updatedData);
    }
    writeCropsCache(prev.currentMonth || '', updatedData);
    if (!prev.currentMonth || prev.currentMonth === prev.months?.[0]) {
      writeCropsCache('', updatedData);
    }
  };

  const cardCls = 'exec-card-light';
  const pillCls = 'bg-white text-slate-700 shadow-[0_8px_25px_-6px_rgba(15,23,42,0.06)]';
  const isAnimationReady = !loading && !screenLoading && !splashActive;
  const animatedReported = useAnimatedCounter(kpi.reported, 900, 0, isAnimationReady);
  const animatedArea = useAnimatedCounter(kpi.area, 900, 2, isAnimationReady);
  const animatedHH = useAnimatedCounter(kpi.hh, 900, 0, isAnimationReady);

  return (
    <div className="print-root min-h-screen bg-[#F4F6FA] text-slate-800 flex flex-col">
      <ScreenLoaderOverlay
        show={(!splashManaged && loading) || screenLoading}
        type={screenLoadingType}
        message={screenLoadingMsg}
      />
      <div className={`flex-1 transition-opacity duration-300 ${(loading || screenLoading) ? 'pointer-events-none select-none' : ''}`}>
        <HeaderBar
          data={data}
          selectedMonth={selectedMonth}
          selectedDistrict={selectedDistrict}
          setSelectedDistrict={setSelectedDistrict}
          kpi={kpi}
          isCurrentMonth={isCurrentMonth}
          cycleInfo={cycleInfo}
          openDropdown={openDropdown}
          setOpenDropdown={setOpenDropdown}
          navActionsRef={navActionsRef}
          pillCls={pillCls}
          cooldown={cooldown}
          handleMonthChange={handleMonthChange}
          handleRefresh={handleRefresh}
          handleExportExcel={handleExportExcel}
          handlePrintPDF={handlePrintPDF}
          setEditingDistrict={setEditingDistrict}
          setIsUpdateModalOpen={setIsUpdateModalOpen}
          setIsCompareModalOpen={setIsCompareModalOpen}
          setModalType={setModalType}
          showToast={showToast}
        />
        <main className="max-w-[1560px] mx-auto px-4 lg:px-8 mt-2 space-y-6 tabular-nums">
          <KpiAndTimelineSection
            data={data}
            selectedMonth={selectedMonth}
            selectedDistrict={selectedDistrict}
            kpi={kpi}
            cycleInfo={cycleInfo}
            cardCls={cardCls}
            animatedReported={animatedReported}
            animatedArea={animatedArea}
            animatedHH={animatedHH}
            isTimelineExpanded={isTimelineExpanded}
            setIsTimelineExpanded={setIsTimelineExpanded}
          />
          <ChartsSection
            data={data}
            selectedDistrict={selectedDistrict}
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
      <SiteFooter
        pageContext="crops"
        sourceNote={`ฐานข้อมูลการขึ้นทะเบียนเกษตร (ทบก.) และข้อมูลสำรวจการเพาะปลูก 22 อำเภอ · ประจำเดือน${selectedMonth || data?.currentMonth || getCurrentThaiMonthString()}`}
        onOpenModal={setModalType}
      />
      <SystemInfoModals
        activeModal={activeModal}
        modalVisible={modalVisible}
        onClose={() => setModalType(null)}
        pageContext="crops"
      />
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
        <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-50 px-4.5 py-3 rounded-2xl bg-white/95 backdrop-blur-md text-slate-800 text-xs font-bold shadow-[0_20px_50px_-10px_rgba(15,23,42,0.18),0_4px_12px_-2px_rgba(15,23,42,0.06)] border border-slate-100 flex items-center gap-2.5 animate-slideUp no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
