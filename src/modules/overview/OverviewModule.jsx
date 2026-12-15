import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { normalizeDataset, computeCycleInfo } from '../crops/utils/dataset';
import { readCropsCache, writeCropsCache } from '../../shared/utils/cropsCache';
import { formatThaiDateTimeNow } from '../../shared/utils/weatherFormat';
import SystemInfoModals from '../../shared/components/SystemInfoModals';
import SiteFooter from '../../shared/components/SiteFooter';
import OverviewHeader from './components/OverviewHeader';
import CropsOverviewCard from './components/CropsOverviewCard';
import WeatherOverviewCard from './components/WeatherOverviewCard';
import EnvironmentOverviewCard from './components/EnvironmentOverviewCard';
import WaterOverviewCard from './components/WaterOverviewCard';
import MarketOverviewCard from './components/MarketOverviewCard';
import { MARKET_CACHE_TTL_SECONDS } from '../../shared/utils/marketFormat.js';
import { waitForInitialOverviewRequests } from '../../shared/utils/welcomeSplash.js';

const WEATHER_CACHE_KEY = 'doae_sisaket_weather_v2';
const ENV_CACHE_KEY = 'doae_sisaket_env_v1';
const WATER_CACHE_KEY = 'doae_sisaket_water_v1';
const MARKET_CACHE_KEY = 'doae_sisaket_market_v2';
const AGRO_CACHE_TTL_MS = 15 * 60 * 1000;
const MARKET_CACHE_TTL_MS = MARKET_CACHE_TTL_SECONDS.daily * 1000;

function readCachedCrops() {
  return readCropsCache('', Date.now(), null, normalizeDataset).data;
}

function readSessionCache(key, ttlMs = AGRO_CACHE_TTL_MS) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.ts && Date.now() - parsed.ts < ttlMs && parsed.data) {
      return parsed.data;
    }
  } catch {}
  return null;
}

export default function OverviewModule({ onNavigate, onInitialDataReady }) {
  const [cropsData, setCropsData] = useState(() => readCachedCrops());
  const [cropsLoading, setCropsLoading] = useState(() => !readCachedCrops());
  const [cropsError, setCropsError] = useState(false);

  const [weatherData, setWeatherData] = useState(() => readSessionCache(WEATHER_CACHE_KEY));
  const [weatherLoading, setWeatherLoading] = useState(() => !readSessionCache(WEATHER_CACHE_KEY));
  const [weatherError, setWeatherError] = useState(false);

  const [envData, setEnvData] = useState(() => readSessionCache(ENV_CACHE_KEY));
  const [envLoading, setEnvLoading] = useState(() => !readSessionCache(ENV_CACHE_KEY));
  const [envError, setEnvError] = useState(false);

  const [waterData, setWaterData] = useState(() => readSessionCache(WATER_CACHE_KEY));
  const [waterLoading, setWaterLoading] = useState(() => !readSessionCache(WATER_CACHE_KEY));
  const [waterError, setWaterError] = useState(false);

  const [marketData, setMarketData] = useState(() => readSessionCache(MARKET_CACHE_KEY, MARKET_CACHE_TTL_MS));
  const [marketLoading, setMarketLoading] = useState(() => !readSessionCache(MARKET_CACHE_KEY, MARKET_CACHE_TTL_MS));
  const [marketError, setMarketError] = useState(false);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [openDropdown, setOpenDropdown] = useState(null);
  const [cooldown, setCooldown] = useState(0);
  const [toastMsg, setToastMsg] = useState('');
  const [modalType, setModalType] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const navActionsRef = useRef(null);

  const showToast = useCallback(msg => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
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

  const fetchCropsSummary = useCallback(async (force = false) => {
    const cached = !force ? readCropsCache('', Date.now(), null, normalizeDataset) : null;
    if (cached?.data && cached.isFresh) {
      setCropsData(cached.data);
      setCropsLoading(false);
      return;
    }
    if (!cached?.data) {
      setCropsLoading(true);
    }
    setCropsError(false);
    try {
      const url = force ? '/api/dashboard?force=true' : '/api/dashboard';
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json?.error) throw new Error(json.error);
      const clean = normalizeDataset(json);
      setCropsData(clean);
      writeCropsCache('', clean);
    } catch {
      setCropsError(true);
    } finally {
      setCropsLoading(false);
    }
  }, []);

  const fetchWeather = useCallback(async (force = false) => {
    if (!force) {
      const cached = readSessionCache(WEATHER_CACHE_KEY);
      if (cached) {
        setWeatherData(cached);
        setWeatherLoading(false);
        return;
      }
    }
    setWeatherLoading(true);
    setWeatherError(false);
    try {
      const res = await fetch('/api/agro?type=weather', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json?.error) throw new Error(json.error);
      setWeatherData(json);
      try {
        sessionStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: json }));
      } catch {}
    } catch {
      setWeatherError(true);
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const fetchEnvironment = useCallback(async (force = false) => {
    if (!force) {
      const cached = readSessionCache(ENV_CACHE_KEY);
      if (cached) {
        setEnvData(cached);
        setEnvLoading(false);
        return;
      }
    }
    setEnvLoading(true);
    setEnvError(false);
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
      setEnvError(true);
    } finally {
      setEnvLoading(false);
    }
  }, []);

  const fetchWater = useCallback(async (force = false) => {
    if (!force) {
      const cached = readSessionCache(WATER_CACHE_KEY);
      if (cached) {
        setWaterData(cached);
        setWaterLoading(false);
        return;
      }
    }
    setWaterLoading(true);
    setWaterError(false);
    try {
      const res = await fetch('/api/agro?type=water', { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json?.error) throw new Error(json.error);
      setWaterData(json);
      try {
        sessionStorage.setItem(WATER_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: json }));
      } catch {}
    } catch {
      setWaterError(true);
    } finally {
      setWaterLoading(false);
    }
  }, []);

  const fetchMarket = useCallback(async (force = false) => {
    if (!force) {
      const cached = readSessionCache(MARKET_CACHE_KEY, MARKET_CACHE_TTL_MS);
      if (cached) {
        setMarketData(cached);
        setMarketLoading(false);
        return;
      }
    }
    setMarketLoading(true);
    setMarketError(false);
    try {
      const query = new URLSearchParams({ type: 'market', frequency: 'daily' });
      if (force) query.set('refresh', '1');
      const res = await fetch(`/api/agro?${query.toString()}`, {
        headers: { Accept: 'application/json' },
        cache: force ? 'no-store' : 'default'
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json?.error) throw new Error(json.error);
      setMarketData(json);
      try {
        sessionStorage.setItem(MARKET_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: json }));
      } catch {}
    } catch {
      setMarketError(true);
    } finally {
      setMarketLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    waitForInitialOverviewRequests([
      fetchCropsSummary(false),
      fetchWeather(false),
      fetchEnvironment(false),
      fetchWater(false),
      fetchMarket(false)
    ]).then(() => {
      if (!cancelled) onInitialDataReady?.();
    });
    return () => {
      cancelled = true;
    };
  }, [fetchCropsSummary, fetchWeather, fetchEnvironment, fetchWater, fetchMarket, onInitialDataReady]);

  const handleRefresh = useCallback(() => {
    if (cooldown > 0) return;
    setOpenDropdown(null);
    setCooldown(15);
    fetchCropsSummary(true);
    fetchWeather(true);
    fetchEnvironment(true);
    fetchWater(true);
    fetchMarket(true);
    showToast('กำลังอัปเดตข้อมูลภาพรวมล่าสุดครบทั้ง 5 ด้าน');
  }, [cooldown, fetchCropsSummary, fetchWeather, fetchEnvironment, fetchWater, fetchMarket, showToast]);

  const handlePrintPDF = useCallback(() => {
    setOpenDropdown(null);
    setTimeout(() => window.print(), 200);
  }, []);

  const cycleInfo = useMemo(() => {
    return computeCycleInfo(
      cropsData?.currentMonth || '',
      cropsData?.months || [],
      cropsData?.currentMonth || '',
      nowMs
    );
  }, [cropsData, nowMs]);

  const todayLabel = useMemo(() => {
    return formatThaiDateTimeNow(new Date()).split(' เวลา ')[0];
  }, []);

  return (
    <div className="print-root min-h-screen bg-[#F4F6FA] text-slate-800 flex flex-col">
      <OverviewHeader
        todayLabel={todayLabel}
        openDropdown={openDropdown}
        setOpenDropdown={setOpenDropdown}
        navActionsRef={navActionsRef}
        cooldown={cooldown}
        onRefresh={handleRefresh}
        onPrintPDF={handlePrintPDF}
        onNavigate={onNavigate}
        onOpenModal={setModalType}
      />

      <main className="max-w-[1560px] w-full mx-auto px-4 lg:px-8 pt-2 space-y-6 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex">
            <CropsOverviewCard
              cropsData={cropsData}
              cropsLoading={cropsLoading}
              cropsError={cropsError}
              cycleInfo={cycleInfo}
              onOpenCrops={() => onNavigate('/crops')}
              onRetryCrops={() => fetchCropsSummary(true)}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6 [&>article]:flex-1">
            <WeatherOverviewCard
              weatherData={weatherData}
              weatherLoading={weatherLoading}
              weatherError={weatherError}
              onOpenWeather={() => onNavigate('/weather')}
              onRetryWeather={() => fetchWeather(true)}
            />
            <EnvironmentOverviewCard
              envData={envData}
              envLoading={envLoading}
              envError={envError}
              onOpenEnvironment={() => onNavigate('/environment')}
              onRetryEnvironment={() => fetchEnvironment(true)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <WaterOverviewCard
            waterData={waterData}
            waterLoading={waterLoading}
            waterError={waterError}
            onOpenWater={() => onNavigate('/water')}
            onRetryWater={() => fetchWater(true)}
          />
          <MarketOverviewCard
            marketData={marketData}
            marketLoading={marketLoading}
            marketError={marketError}
            onOpenMarket={() => onNavigate('/market')}
            onRetryMarket={() => fetchMarket(true)}
          />
        </div>
      </main>

      <SiteFooter
        pageContext="overview"
        sourceNote={`${weatherData?.fetchedAtThai ? `อัปเดตอากาศ/ฝุ่น ณ ${weatherData.fetchedAtThai} · ` : ''}ฐานข้อมูล ทบก. · Open-Meteo · สสน. · กรมชลประทาน · GISTDA · สศก.`}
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
        pageContext="overview"
      />
    </div>
  );
}
