import React from 'react';
import {
  Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun,
  Droplets, Flame, MapPin, Sun, Umbrella, Wind
} from 'lucide-react';

export function WeatherConditionIcon({ category, className = 'w-6 h-6' }) {
  if (category === 'clear') return <Sun className={`${className} text-amber-500`} />;
  if (category === 'partly-cloudy') return <CloudSun className={`${className} text-amber-500`} />;
  if (category === 'fog') return <CloudFog className={`${className} text-slate-400`} />;
  if (category === 'drizzle') return <CloudDrizzle className={`${className} text-sky-500`} />;
  if (category === 'rain') return <CloudRain className={`${className} text-sky-600`} />;
  if (category === 'storm') return <CloudLightning className={`${className} text-amber-600`} />;
  return <Cloud className={`${className} text-slate-500`} />;
}

export default function ProvinceWeatherBentoCard({
  weatherData,
  weatherLoading,
  weatherError,
  onRetryWeather
}) {
  const province = weatherData?.province || null;

  return (
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5">
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800 leading-snug">
              สภาพอากาศจังหวัดศรีสะเกษวันนี้
            </h2>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>สถานีอ้างอิง อ.{province?.stationName || 'เมืองศรีสะเกษ'} (สรุปรวม 22 อำเภอ)</span>
            </p>
          </div>
          {province && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200/70">
              {province.conditionTh}
            </span>
          )}
        </div>

        {weatherError && !province ? (
          <div className="rounded-2xl bg-rose-50/70 border border-rose-200/70 p-5 flex items-center justify-between gap-4">
            <div className="text-sm text-rose-800 font-medium">
              ไม่สามารถโหลดข้อมูลสภาพอากาศได้ชั่วคราว
            </div>
            <button
              type="button"
              onClick={onRetryWeather}
              className="px-4 py-2 rounded-full text-xs font-bold bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 transition cursor-pointer shrink-0"
            >
              ลองใหม่
            </button>
          </div>
        ) : weatherLoading && !province ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-16 rounded-2xl bg-slate-100" />
            <div className="grid grid-cols-3 gap-2.5">
              <div className="h-16 rounded-2xl bg-slate-100" />
              <div className="h-16 rounded-2xl bg-slate-100" />
              <div className="h-16 rounded-2xl bg-slate-100" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="h-16 rounded-2xl bg-slate-100" />
              <div className="h-16 rounded-2xl bg-slate-100" />
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-sky-50/80 to-emerald-50/50 border border-sky-100/90 px-5 py-4">
              <div className="flex items-center gap-4">
                <div className="w-13 h-13 rounded-2xl bg-white shadow-xs border border-slate-100 flex items-center justify-center shrink-0">
                  <WeatherConditionIcon category={province?.category} className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-bold text-slate-800 tabular-nums leading-none">
                    {province?.temp?.toFixed(1)}°C
                  </div>
                  <div className="text-xs text-slate-500 mt-1.5">
                    รู้สึกเหมือน {province?.feelsLike?.toFixed(1)}°C · เฉลี่ยจังหวัด {province?.avgTemp?.toFixed(1)}°C
                  </div>
                </div>
              </div>
              <div className="text-right text-xs font-semibold text-slate-600 tabular-nums">
                <div className="text-amber-600 font-bold">สูงสุด {province?.tempMax?.toFixed(1)}°</div>
                <div className="text-teal-700 mt-0.5">ต่ำสุด {province?.tempMin?.toFixed(1)}°</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-3">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <Droplets className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span>ความชื้น</span>
                </div>
                <div className="text-lg font-bold text-slate-800 tabular-nums mt-1">
                  {province?.humidity ?? 0}%
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-3">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <Wind className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>แรงลม</span>
                </div>
                <div className="text-lg font-bold text-slate-800 tabular-nums mt-1">
                  {province?.windKmh?.toFixed(1)} <span className="text-xs font-semibold text-slate-500">กม./ชม.</span>
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-3">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <Umbrella className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>โอกาสฝน</span>
                </div>
                <div className="text-lg font-bold text-slate-800 tabular-nums mt-1">
                  {province?.rainProb ?? 0}%
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-amber-50/60 border border-amber-200/60 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-amber-800 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>ร้อนสูงสุดวันนี้</span>
                  </div>
                  <div className="text-sm font-bold text-slate-800 truncate mt-0.5">
                    อ.{province?.hottestDistrict?.name || '-'}
                  </div>
                </div>
                <span className="text-sm font-bold text-amber-700 tabular-nums shrink-0">
                  {province?.hottestDistrict?.tempMax?.toFixed(1)}°C
                </span>
              </div>

              <div className="rounded-2xl bg-sky-50/70 border border-sky-200/70 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-sky-800 flex items-center gap-1">
                    <CloudRain className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>โอกาสฝนสูงสุด</span>
                  </div>
                  <div className="text-sm font-bold text-slate-800 truncate mt-0.5">
                    อ.{province?.rainiestDistrict?.name || '-'}
                  </div>
                </div>
                <span className="text-sm font-bold text-sky-700 tabular-nums shrink-0">
                  {province?.rainiestDistrict?.rainProb ?? 0}%
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-400 font-medium">
        <span>{weatherData?.fetchedAtThai ? `ข้อมูล ณ ${weatherData.fetchedAtThai}` : 'กำลังเชื่อมข้อมูลสภาพอากาศ'}</span>
        <span>แหล่งข้อมูล: Open-Meteo</span>
      </div>
    </section>
  );
}
