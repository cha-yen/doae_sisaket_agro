import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import ScreenLoaderOverlay from '../../shared/components/ScreenLoaderOverlay';
import SystemInfoModals from '../../shared/components/SystemInfoModals';
import MarketHeader from './components/MarketHeader';
import MarketKpiGrid from './components/MarketKpiGrid';
import MarketLivePricesGrid from './components/MarketLivePricesGrid';
import MarketCatalogTableCard from './components/MarketCatalogTableCard';

const MARKET_CACHE_KEY = 'doae_sisaket_market_v1';
const MARKET_CACHE_TTL_MS = 15 * 60 * 1000;

function readCachedMarket() {
  try {
    const raw = sessionStorage.getItem(MARKET_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.ts && Date.now() - parsed.ts < MARKET_CACHE_TTL_MS && parsed.data) {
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
  const [marketData, setMarketData] = useState(() => readCachedMarket());
  const [loading, setLoading] = useState(() => !readCachedMarket());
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

  const fetchMarket = useCallback(async (force = false) => {
    if (!force) {
      const cached = readCachedMarket();
      if (cached) {
        setMarketData(cached);
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/agro?type=market', { headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json?.error) throw new Error(json?.error || `HTTP ${res.status}`);
      setMarketData(json);
      try {
        sessionStorage.setItem(MARKET_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: json }));
      } catch {}
    } catch (err) {
      setErrorMsg(err?.message || 'ไม่สามารถโหลดข้อมูลราคาสินค้าเกษตรได้ชั่วคราว');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMarket(false).finally(() => {
      if (!initialReadySentRef.current) {
        initialReadySentRef.current = true;
        onInitialReady?.();
      }
    });
  }, [fetchMarket, onInitialReady]);

  const handleRefresh = useCallback(() => {
    if (cooldown > 0) return;
    setOpenDropdown(null);
    setCooldown(15);
    fetchMarket(true);
    showToast('กำลังอัปเดตข้อมูลราคาสินค้าเกษตรล่าสุดจาก สศก.');
  }, [cooldown, fetchMarket, showToast]);

  const handlePrintPDF = useCallback(() => {
    setOpenDropdown(null);
    setTimeout(() => window.print(), 200);
  }, []);

  return (
    <div className="print-root min-h-screen pb-14 bg-[#F4F6FA] text-slate-800">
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

      <main className="max-w-[1560px] mx-auto px-4 lg:px-8 pt-2 space-y-6">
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
              onClick={() => fetchMarket(true)}
              className="px-5 py-2.5 rounded-full text-sm font-bold bg-amber-600 text-white hover:bg-amber-500 cursor-pointer"
            >
              ลองโหลดใหม่อีกครั้ง
            </button>
          </div>
        ) : (
          <>
            <MarketKpiGrid summary={marketData?.summary} />
            <MarketLivePricesGrid livePrices={marketData?.livePrices} />
            <MarketCatalogTableCard catalog={marketData?.catalog} />
          </>
        )}

        <footer className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400 font-medium">
          <span>กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</span>
          <span>
            {marketData?.fetchedAtThai ? `ข้อมูล ณ ${marketData.fetchedAtThai} · ` : ''}
            สำนักงานเศรษฐกิจการเกษตร (สศก.) · NABC · © 2569 กรมส่งเสริมการเกษตร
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
        pageContext="market"
      />
    </div>
  );
}
