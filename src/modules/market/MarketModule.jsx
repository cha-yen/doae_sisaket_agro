import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import ScreenLoaderOverlay from '../../shared/components/ScreenLoaderOverlay';
import SystemInfoModals from '../../shared/components/SystemInfoModals';
import SiteFooter from '../../shared/components/SiteFooter';
import MarketHeader from './components/MarketHeader';
import MarketKpiGrid from './components/MarketKpiGrid';
import MarketLivePricesGrid from './components/MarketLivePricesGrid';
import MarketCatalogTableCard from './components/MarketCatalogTableCard';
import { MARKET_CACHE_TTL_SECONDS } from '../../shared/utils/marketFormat.js';

const MARKET_CACHE_KEY = 'doae_sisaket_market_v2';

function readCachedMarket(frequency) {
  try {
    const raw = sessionStorage.getItem(`${MARKET_CACHE_KEY}_${frequency}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const ttlMs = (MARKET_CACHE_TTL_SECONDS[frequency] || MARKET_CACHE_TTL_SECONDS.unknown) * 1000;
    if (parsed && parsed.ts && Date.now() - parsed.ts < ttlMs && parsed.data?.frequency === frequency) {
      return parsed.data;
    }
  } catch {}
  return null;
}

export default function MarketModule({
  onBackHome = null,
  curtainManaged = false,
  onInitialReady = null
}) {
  const [frequency, setFrequency] = useState('daily');
  const [marketData, setMarketData] = useState(() => readCachedMarket('daily'));
  const [loading, setLoading] = useState(() => !readCachedMarket('daily'));
  const [errorMsg, setErrorMsg] = useState('');

  const [openDropdown, setOpenDropdown] = useState(null);
  const [cooldown, setCooldown] = useState(0);
  const [toastMsg, setToastMsg] = useState('');
  const [modalType, setModalType] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const navActionsRef = useRef(null);
  const initialReadySentRef = useRef(false);
  const requestSequenceRef = useRef(0);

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

  const fetchMarket = useCallback(async (force = false, targetFrequency = 'daily') => {
    const requestId = ++requestSequenceRef.current;
    if (!force) {
      const cached = readCachedMarket(targetFrequency);
      if (cached) {
        if (requestId === requestSequenceRef.current) {
          setMarketData(cached);
          setLoading(false);
          setErrorMsg('');
        }
        return;
      }
    }
    setMarketData(null);
    setLoading(true);
    setErrorMsg('');
    try {
      const query = new URLSearchParams({ type: 'market', frequency: targetFrequency });
      if (force) query.set('refresh', '1');
      const res = await fetch(`/api/agro?${query.toString()}`, {
        headers: { Accept: 'application/json' },
        cache: force ? 'no-store' : 'default'
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json?.error) throw new Error(json?.error || `HTTP ${res.status}`);
      if (requestId === requestSequenceRef.current) setMarketData(json);
      try {
        sessionStorage.setItem(`${MARKET_CACHE_KEY}_${targetFrequency}`, JSON.stringify({ ts: Date.now(), data: json }));
      } catch {}
    } catch (err) {
      if (requestId === requestSequenceRef.current) {
        setErrorMsg(err?.message || 'ไม่สามารถโหลดข้อมูลราคาสินค้าเกษตรได้ชั่วคราว');
      }
    } finally {
      if (requestId === requestSequenceRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMarket(false, frequency).finally(() => {
      if (!initialReadySentRef.current) {
        initialReadySentRef.current = true;
        onInitialReady?.();
      }
    });
  }, [fetchMarket, frequency, onInitialReady]);

  const handleRefresh = useCallback(() => {
    if (cooldown > 0) return;
    setOpenDropdown(null);
    setCooldown(15);
    fetchMarket(true, frequency);
    showToast('กำลังอัปเดตข้อมูลราคาสินค้าเกษตรล่าสุดจาก สศก.');
  }, [cooldown, fetchMarket, frequency, showToast]);

  const handlePrintPDF = useCallback(() => {
    setOpenDropdown(null);
    setTimeout(() => window.print(), 200);
  }, []);

  return (
    <div className="print-root min-h-screen bg-[#F4F6FA] text-slate-800 flex flex-col">
      <ScreenLoaderOverlay
        show={!curtainManaged && loading && !marketData}
        type="main"
        message="กำลังโหลดข้อมูลราคาสินค้าเกษตรและบัญชีข้อมูล สศก...."
      />

      <MarketHeader
        onBackHome={onBackHome}
        openDropdown={openDropdown}
        setOpenDropdown={setOpenDropdown}
        navActionsRef={navActionsRef}
        cooldown={cooldown}
        onRefresh={handleRefresh}
        onPrintPDF={handlePrintPDF}
        onOpenModal={setModalType}
      />

      <main className="max-w-[1560px] w-full mx-auto px-4 lg:px-8 pt-2 space-y-6 flex-1">
        {errorMsg && !marketData ? (
          <div className="exec-card-light rounded-3xl p-8 text-center space-y-3">
            <div className="text-base font-bold text-slate-800">ไม่สามารถโหลดข้อมูลราคาสินค้าเกษตรได้ชั่วคราว</div>
            <p className="text-xs text-slate-500">
              {errorMsg.includes('OAE_CATALOG_API_URL')
                ? 'กรุณาเพิ่มตัวแปร OAE_CATALOG_API_URL จาก .env.example เข้าสู่ไฟล์ .env ของคุณแล้วรีสตาร์ทเซิร์ฟเวอร์'
                : errorMsg}
            </p>
            <button
              type="button"
              onClick={() => fetchMarket(true, frequency)}
              className="px-5 py-2.5 rounded-full text-sm font-bold bg-amber-600 text-white hover:bg-amber-500 cursor-pointer"
            >
              ลองโหลดใหม่อีกครั้ง
            </button>
          </div>
        ) : (
          <>
            <MarketKpiGrid summary={marketData?.summary} frequency={frequency} />
            <MarketLivePricesGrid
              livePrices={marketData?.livePrices}
              dateIssues={marketData?.dateIssues}
              frequency={frequency}
              onFrequencyChange={setFrequency}
            />
            <MarketCatalogTableCard catalog={marketData?.catalog} />
          </>
        )}

      </main>

      <SiteFooter
        pageContext="market"
        sourceNote={`${marketData?.fetchedAtThai ? `ระบบดึงข้อมูลจากต้นทาง ณ ${marketData.fetchedAtThai} · ` : ''}วันที่/รอบข้อมูลราคาแสดงตามข้อมูลต้นทาง · สำนักงานเศรษฐกิจการเกษตร (สศก.) · ศูนย์ข้อมูลเกษตรแห่งชาติ (NABC)`}
        onOpenModal={setModalType}
      />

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
        pageContext="market"
      />
    </div>
  );
}
