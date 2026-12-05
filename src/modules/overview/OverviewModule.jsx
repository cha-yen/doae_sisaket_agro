import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { normalizeDataset, computeCycleInfo } from '../crops/utils/dataset';
import { formatThaiDateTimeNow } from '../../shared/utils/weatherFormat';
import SystemInfoModals from '../../shared/components/SystemInfoModals';
import OverviewHeader from './components/OverviewHeader';
import CropsSummaryBentoCard from './components/CropsSummaryBentoCard';
import ProvinceWeatherBentoCard from './components/ProvinceWeatherBentoCard';
import WeatherForecastCard from './components/WeatherForecastCard';
import DistrictWeatherRankCard from './components/DistrictWeatherRankCard';

const WEATHER_CACHE_KEY = 'doae_sisaket_weather_v1';
const WEATHER_CACHE_TTL_MS = 15 * 60 * 1000;

function readCachedCrops() {
  try {
    const raw = localStorage.getItem('doae_sisaket_cache_v7_latest');
    if (raw) return normalizeDataset(JSON.parse(raw));
  } catch {}
  return null;
}

function readCachedWeather() {
  try {
    const raw = sessionStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.ts && Date.now() - parsed.ts < WEATHER_CACHE_TTL_MS && parsed.data) {
      return parsed.data;
    }
  } catch {}
  return null;
}

export default function OverviewModule({ onOpenCrops }) {
  const [cropsData, setCropsData] = useState(() => readCachedCrops());
  const [cropsLoading, setCropsLoading] = useState(() => !readCachedCrops());
  const [cropsError, setCropsError] = useState(false);

  const [weatherData, setWeatherData] = useState(() => readCachedWeather());
  const [weatherLoading, setWeatherLoading] = useState(() => !readCachedWeather());
  const [weatherError, setWeatherError] = useState(false);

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
    setCropsLoading(true);
    setCropsError(false);
    try {
      const url = force ? '/api/dashboard?force=true' : '/api/dashboard';
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json?.error) throw new Error(json.error);
      const clean = normalizeDataset(json);
      setCropsData(clean);
      try {
        localStorage.setItem('doae_sisaket_cache_v7_latest', JSON.stringify(clean));
        if (clean.currentMonth) {
          localStorage.setItem('doae_sisaket_cache_v7_' + clean.currentMonth, JSON.stringify(clean));
        }
      } catch {}
    } catch {
      setCropsError(true);
    } finally {
      setCropsLoading(false);
    }
  }, []);

  const fetchWeather = useCallback(async (force = false) => {
    if (!force) {
      const cached = readCachedWeather();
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

  useEffect(() => {
    fetchCropsSummary(false);
    fetchWeather(false);
  }, [fetchCropsSummary, fetchWeather]);

  const handleRefresh = useCallback(() => {
    if (cooldown > 0) return;
    setOpenDropdown(null);
    setCooldown(15);
    fetchCropsSummary(true);
    fetchWeather(true);
    showToast('กำลังอัปเดตข้อมูลล่าสุดจากระบบ');
  }, [cooldown, fetchCropsSummary, fetchWeather, showToast]);

  const handlePrintPDF = useCallback(() => {
    setOpenDropdown(null);
    setTimeout(() => window.print(), 200);
  }, []);

  const cycleInfo = useMemo(() => {
    return computeCycleInfo(
      cropsData?.currentMonth || '',
      cropsData?.months || [],
      cropsData?.currentMonth || '',
      Date.now()
    );
  }, [cropsData]);

  const todayLabel = useMemo(() => {
    return formatThaiDateTimeNow(new Date()).split(' เวลา ')[0];
  }, []);

  return (
    <div className="print-root min-h-screen pb-14 bg-[#F4F6FA] text-slate-800">
      <OverviewHeader
        todayLabel={todayLabel}
        openDropdown={openDropdown}
        setOpenDropdown={setOpenDropdown}
        navActionsRef={navActionsRef}
        cooldown={cooldown}
        onRefresh={handleRefresh}
        onPrintPDF={handlePrintPDF}
        onOpenCrops={onOpenCrops}
        onOpenModal={setModalType}
      />

      <main className="max-w-[1560px] mx-auto px-4 lg:px-8 pt-2 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex">
            <div className="w-full flex flex-col [&>section]:flex-1">
              <CropsSummaryBentoCard
                cropsData={cropsData}
                cropsLoading={cropsLoading}
                cropsError={cropsError}
                cycleInfo={cycleInfo}
                onOpenCrops={onOpenCrops}
                onRetryCrops={() => fetchCropsSummary(true)}
              />
            </div>
          </div>
          <div className="lg:col-span-5 flex">
            <div className="w-full flex flex-col [&>section]:flex-1">
              <ProvinceWeatherBentoCard
                weatherData={weatherData}
                weatherLoading={weatherLoading}
                weatherError={weatherError}
                onRetryWeather={() => fetchWeather(true)}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex">
            <div className="w-full flex flex-col [&>section]:flex-1">
              <WeatherForecastCard
                forecast7d={weatherData?.forecast7d}
                weatherLoading={weatherLoading}
                isReady={!weatherLoading && Boolean(weatherData)}
              />
            </div>
          </div>
          <div className="lg:col-span-5 flex">
            <div className="w-full flex flex-col [&>section]:flex-1">
              <DistrictWeatherRankCard
                districts={weatherData?.districts}
                rainAlertCount={weatherData?.province?.rainAlertCount}
                weatherLoading={weatherLoading}
              />
            </div>
          </div>
        </div>

        <footer className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400 font-medium">
          <span>กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</span>
          <span>ฐานข้อมูล ทบก. กรมส่งเสริมการเกษตร · Open-Meteo Weather API · © 2569 กรมส่งเสริมการเกษตร</span>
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
      />
    </div>
  );
}
