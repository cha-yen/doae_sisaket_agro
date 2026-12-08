import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import ScreenLoaderOverlay from '../../shared/components/ScreenLoaderOverlay';
import SystemInfoModals from '../../shared/components/SystemInfoModals';
import EnvironmentHeader from './components/EnvironmentHeader';
import EnvironmentKpiGrid from './components/EnvironmentKpiGrid';
import EnvironmentTrendCard from './components/EnvironmentTrendCard';
import EnvironmentDistrictChartCard from './components/EnvironmentDistrictChartCard';
import EnvironmentDistrictTableCard from './components/EnvironmentDistrictTableCard';

const ENV_CACHE_KEY = 'doae_sisaket_env_v1';
const GISTDA_CACHE_KEY = 'doae_sisaket_gistda_v1';
const ENV_CACHE_TTL_MS = 15 * 60 * 1000;

function readCachedByKey(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.ts && Date.now() - parsed.ts < ENV_CACHE_TTL_MS && parsed.data) {
      return parsed.data;
    }
  } catch {}
  return null;
}

export default function EnvironmentModule({
  onBackHome = null,
  curtainManaged = false,
  curtainActive = false,
  onInitialReady = null
}) {
  const [sourceMode, setSourceMode] = useState('open-meteo');
  const [envData, setEnvData] = useState(() => readCachedByKey(ENV_CACHE_KEY));
  const [gistdaData, setGistdaData] = useState(() => readCachedByKey(GISTDA_CACHE_KEY));
  const [loading, setLoading] = useState(() => !readCachedByKey(ENV_CACHE_KEY));
  const [gistdaLoading, setGistdaLoading] = useState(false);
  const [error, setError] = useState(false);
  const [gistdaErrorMsg, setGistdaErrorMsg] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('เมืองศรีสะเกษ');

  const [openDropdown, setOpenDropdown] = useState(null);
  const [cooldown, setCooldown] = useState(0);
  const [toastMsg, setToastMsg] = useState('');
  const [modalType, setModalType] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const navActionsRef = useRef(null);
  const initialReadySentRef = useRef(false);

  const showToast = useCallback(msg => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  }, []);

  useEffect(() => {
    if (modalType) {
      setActiveModal(modalType);
      const raf = requestAnimationFrame(() => setModalVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setModalVisible(false);
    const timer = setTimeout(() => setActiveModal(null), 300);
    return () => clearTimeout(timer);
  }, [modalType]);

  useEffect(() => {
    const handleOutside = e => {
      if (navActionsRef.current && !navActionsRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown(c => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const fetchEnvironment = useCallback(async (force = false) => {
    if (!force) {
      const cached = readCachedByKey(ENV_CACHE_KEY);
      if (cached) {
        setEnvData(cached);
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/agro?type=environment', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json?.error) throw new Error(json.error);
      setEnvData(json);
      try {
        sessionStorage.setItem(ENV_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: json }));
      } catch {}
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchGistda = useCallback(async (force = false) => {
    if (!force) {
      const cached = readCachedByKey(GISTDA_CACHE_KEY);
      if (cached) {
        setGistdaData(cached);
        setGistdaLoading(false);
        return;
      }
    }
    setGistdaLoading(true);
    setGistdaErrorMsg('');
    try {
      const res = await fetch('/api/agro?type=gistda', { headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json?.error) throw new Error(json?.error || `HTTP ${res.status}`);
      setGistdaData(json);
      try {
        sessionStorage.setItem(GISTDA_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: json }));
      } catch {}
    } catch (err) {
      setGistdaErrorMsg(err?.message || 'ไม่สามารถโหลดข้อมูลฝุ่น PM2.5 จาก GISTDA ได้ชั่วคราว');
    } finally {
      setGistdaLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnvironment(false).finally(() => {
      if (!initialReadySentRef.current) {
        initialReadySentRef.current = true;
        onInitialReady?.();
      }
    });
  }, [fetchEnvironment, onInitialReady]);

  const handleChangeSourceMode = useCallback(mode => {
    setSourceMode(mode);
    if (mode === 'gistda') {
      fetchGistda(false);
    }
  }, [fetchGistda]);

  const handleRefresh = useCallback(() => {
    if (cooldown > 0) return;
    setOpenDropdown(null);
    setCooldown(15);
    if (sourceMode === 'gistda') {
      fetchGistda(true);
      showToast('กำลังอัปเดตข้อมูลฝุ่น PM2.5 ล่าสุดจาก GISTDA (เช็คฝุ่น)');
    } else {
      fetchEnvironment(true);
      showToast('กำลังอัปเดตข้อมูลคุณภาพอากาศและฝุ่น PM2.5 ล่าสุด');
    }
  }, [cooldown, sourceMode, fetchEnvironment, fetchGistda, showToast]);

  const handlePrintPDF = useCallback(() => {
    setOpenDropdown(null);
    setTimeout(() => window.print(), 200);
  }, []);

  const isGistda = sourceMode === 'gistda';
  const activePayload = isGistda ? gistdaData : envData;
  const activeLoading = isGistda ? gistdaLoading : loading;
  const districts = useMemo(() => activePayload?.districts || [], [activePayload]);
  const activeDistrict = useMemo(() => {
    return districts.find(d => d.name === selectedDistrict) || districts[0] || null;
  }, [districts, selectedDistrict]);

  const isReady = !activeLoading && Boolean(activePayload) && !curtainActive;

  return (
    <div className="print-root min-h-screen pb-14 bg-[#F4F6FA] text-slate-800">
      <ScreenLoaderOverlay
        show={!curtainManaged && loading && !envData}
        type="main"
        message="กำลังโหลดข้อมูลคุณภาพอากาศและฝุ่น PM2.5 ทั้ง 22 อำเภอ..."
      />

      <EnvironmentHeader
        onBackHome={onBackHome}
        districts={districts}
        selectedDistrict={activeDistrict?.name || selectedDistrict}
        setSelectedDistrict={setSelectedDistrict}
        sourceMode={sourceMode}
        onChangeSourceMode={handleChangeSourceMode}
        openDropdown={openDropdown}
        setOpenDropdown={setOpenDropdown}
        navActionsRef={navActionsRef}
        cooldown={cooldown}
        onRefresh={handleRefresh}
        onPrintPDF={handlePrintPDF}
        onOpenModal={setModalType}
      />

      <main className="max-w-[1560px] mx-auto px-4 lg:px-8 pt-2 space-y-6">
        {isGistda && gistdaErrorMsg && !gistdaData ? (
          <div className="exec-card-light rounded-3xl p-8 text-center space-y-3">
            <div className="text-base font-bold text-slate-800">ไม่สามารถโหลดข้อมูลดาวเทียม GISTDA (เช็คฝุ่น) ได้</div>
            <p className="text-xs text-slate-500">
              {gistdaErrorMsg.includes('GISTDA_PM25_API_URL')
                ? 'กรุณาอัปเดตตัวแปร GISTDA_PM25_API_URL ในไฟล์ .env ให้ตรงกับ .env.example (getPm25byAmphoe) แล้วรีสตาร์ทเซิร์ฟเวอร์'
                : gistdaErrorMsg}
            </p>
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchGistda(true)}
                className="px-5 py-2.5 rounded-full text-sm font-bold bg-teal-600 text-white hover:bg-teal-500 cursor-pointer"
              >
                ลองโหลด GISTDA อีกครั้ง
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('open-meteo')}
                className="px-5 py-2.5 rounded-full text-sm font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                กลับไปดู Open-Meteo (CAMS)
              </button>
            </div>
          </div>
        ) : !isGistda && error && !envData ? (
          <div className="exec-card-light rounded-3xl p-8 text-center space-y-3">
            <div className="text-base font-bold text-slate-800">ไม่สามารถโหลดข้อมูลคุณภาพอากาศได้ชั่วคราว</div>
            <button
              type="button"
              onClick={() => fetchEnvironment(true)}
              className="px-5 py-2.5 rounded-full text-sm font-bold bg-teal-600 text-white hover:bg-teal-500 cursor-pointer"
            >
              ลองโหลดใหม่อีกครั้ง
            </button>
          </div>
        ) : activeLoading && !activePayload ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 animate-pulse">
            <div className="h-32 rounded-3xl bg-white/80" />
            <div className="h-32 rounded-3xl bg-white/80" />
            <div className="h-32 rounded-3xl bg-white/80" />
            <div className="h-32 rounded-3xl bg-white/80" />
          </div>
        ) : (
          <>
            <EnvironmentKpiGrid province={activePayload?.province} />

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <EnvironmentTrendCard
                districtName={activeDistrict?.name || selectedDistrict}
                hourly48={activeDistrict?.hourly48}
                districts={districts}
                isGistda={isGistda}
                isReady={isReady}
              />
              <EnvironmentDistrictChartCard
                districts={districts}
                selectedDistrict={activeDistrict?.name || selectedDistrict}
                isReady={isReady}
              />
            </div>

            <EnvironmentDistrictTableCard
              districts={districts}
              selectedDistrict={activeDistrict?.name || selectedDistrict}
              onSelectDistrict={setSelectedDistrict}
              isGistda={isGistda}
            />
          </>
        )}

        <footer className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400 font-medium">
          <span>กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</span>
          <span>
            {activePayload?.fetchedAtThai ? `ข้อมูล ณ ${activePayload.fetchedAtThai} · ` : ''}
            {isGistda ? 'GISTDA เช็คฝุ่น (ดาวเทียมระดับอำเภอ)' : 'Open-Meteo Air Quality API'} · เกณฑ์กรมควบคุมมลพิษ 37.5 µg/m³ · © 2569 กรมส่งเสริมการเกษตร
          </span>
        </footer>
      </main>

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 no-print flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 text-white text-sm font-semibold shadow-2xl">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <SystemInfoModals
        activeModal={activeModal}
        modalVisible={modalVisible}
        onClose={() => setModalType(null)}
        pageContext="environment"
      />
    </div>
  );
}
