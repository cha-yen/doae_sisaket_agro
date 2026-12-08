import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import ScreenLoaderOverlay from '../../shared/components/ScreenLoaderOverlay';
import SystemInfoModals from '../../shared/components/SystemInfoModals';
import WaterHeader from './components/WaterHeader';
import WaterKpiGrid from './components/WaterKpiGrid';
import WaterChartsGrid from './components/WaterChartsGrid';
import WaterDataTabsCard from './components/WaterDataTabsCard';

const WATER_CACHE_KEY = 'doae_sisaket_water_v1';
const WATER_CACHE_TTL_MS = 15 * 60 * 1000;

function readCachedWater() {
  try {
    const raw = sessionStorage.getItem(WATER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.ts && Date.now() - parsed.ts < WATER_CACHE_TTL_MS && parsed.data) {
      return parsed.data;
    }
  } catch {}
  return null;
}

export default function WaterModule({
  onBackHome = null,
  curtainManaged = false,
  curtainActive = false,
  onInitialReady = null
}) {
  const [waterData, setWaterData] = useState(() => readCachedWater());
  const [loading, setLoading] = useState(() => !readCachedWater());
  const [errorMsg, setErrorMsg] = useState('');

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

  const fetchWater = useCallback(async (force = false) => {
    if (!force) {
      const cached = readCachedWater();
      if (cached) {
        setWaterData(cached);
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/agro?type=water', { headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json?.error) throw new Error(json?.error || `HTTP ${res.status}`);
      setWaterData(json);
      try {
        sessionStorage.setItem(WATER_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: json }));
      } catch {}
    } catch (err) {
      setErrorMsg(err?.message || 'ไม่สามารถโหลดข้อมูลสถานการณ์น้ำได้ชั่วคราว');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWater(false).finally(() => {
      if (!initialReadySentRef.current) {
        initialReadySentRef.current = true;
        onInitialReady?.();
      }
    });
  }, [fetchWater, onInitialReady]);

  const handleRefresh = useCallback(() => {
    if (cooldown > 0) return;
    setOpenDropdown(null);
    setCooldown(15);
    fetchWater(true);
    showToast('กำลังอัปเดตข้อมูลสถานการณ์น้ำและอ่างเก็บน้ำล่าสุด');
  }, [cooldown, fetchWater, showToast]);

  const handlePrintPDF = useCallback(() => {
    setOpenDropdown(null);
    setTimeout(() => window.print(), 200);
  }, []);

  const isReady = !loading && Boolean(waterData) && !curtainActive;

  return (
    <div className="print-root min-h-screen pb-14 bg-[#F4F6FA] text-slate-800">
      <ScreenLoaderOverlay
        show={!curtainManaged && loading && !waterData}
        type="main"
        message="กำลังโหลดข้อมูลสถานการณ์น้ำ อ่างเก็บน้ำ และฝนสะสม จ.ศรีสะเกษ..."
      />

      <WaterHeader
        onBackHome={onBackHome}
        openDropdown={openDropdown}
        setOpenDropdown={setOpenDropdown}
        navActionsRef={navActionsRef}
        cooldown={cooldown}
        onRefresh={handleRefresh}
        onPrintPDF={handlePrintPDF}
        onOpenModal={setModalType}
      />

      <main className="max-w-[1560px] mx-auto px-4 lg:px-8 pt-2 space-y-6">
        {errorMsg && !waterData ? (
          <div className="exec-card-light rounded-3xl p-8 text-center space-y-3">
            <div className="text-base font-bold text-slate-800">ไม่สามารถโหลดข้อมูลสถานการณ์น้ำได้ชั่วคราว</div>
            <p className="text-xs text-slate-500">{errorMsg}</p>
            <button
              type="button"
              onClick={() => fetchWater(true)}
              className="px-5 py-2.5 rounded-full text-sm font-bold bg-sky-600 text-white hover:bg-sky-500 cursor-pointer"
            >
              ลองโหลดใหม่อีกครั้ง
            </button>
          </div>
        ) : (
          <>
            {waterData?.missingEnvKeys?.length > 0 && (
              <div className="rounded-2xl bg-amber-50/90 border border-amber-200/80 px-4 py-3 flex items-center gap-2.5 text-xs text-amber-900 no-print">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  บางแหล่งข้อมูลน้ำยังไม่ได้ตั้งค่าในไฟล์ .env ({waterData.missingEnvKeys.join(', ')}) — สามารถคัดลอกจาก .env.example มาเพิ่มเพื่อแสดงข้อมูลครบทั้ง 4 แหล่ง
                </span>
              </div>
            )}

            <WaterKpiGrid summary={waterData?.summary} />

            <WaterChartsGrid
              reservoirs={waterData?.reservoirs}
              waterlevels={waterData?.waterlevels}
              isReady={isReady}
            />

            <WaterDataTabsCard
              reservoirs={waterData?.reservoirs}
              waterlevels={waterData?.waterlevels}
              rainfall={waterData?.rainfall}
            />
          </>
        )}

        <footer className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400 font-medium">
          <span>กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</span>
          <span>
            {waterData?.fetchedAtThai ? `ข้อมูล ณ ${waterData.fetchedAtThai} · ` : ''}
            สสน. ThaiWater API · กรมชลประทาน (RID) · © 2569 กรมส่งเสริมการเกษตร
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
        pageContext="water"
      />
    </div>
  );
}
