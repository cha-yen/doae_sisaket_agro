import React from 'react';
import { ArrowRight, CloudSun, Droplets, Umbrella } from 'lucide-react';
import WeatherConditionIcon from '../../../shared/components/WeatherConditionIcon';

export default function WeatherOverviewCard({
  weatherData,
  weatherLoading,
  weatherError,
  onOpenWeather,
  onRetryWeather
}) {
  const province = weatherData?.province || null;
  const next3Days = Array.isArray(weatherData?.forecast7d) ? weatherData.forecast7d.slice(0, 3) : [];

  return (
    <article className="exec-card-light rounded-3xl p-6 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200/70 flex items-center justify-center shrink-0">
              <CloudSun className="w-5 h-5 text-sky-600" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-base text-slate-800 leading-snug truncate">
                สภาพอากาศและพยากรณ์
              </h2>
              <p className="text-xs text-slate-500 truncate">
                อ.{province?.stationName || 'เมืองศรีสะเกษ'} · สรุป 22 อำเภอ
              </p>
            </div>
          </div>
          {province && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200/70 shrink-0">
              {province.conditionTh}
            </span>
          )}
        </div>

        {weatherError && !province ? (
          <div className="rounded-2xl bg-rose-50/70 border border-rose-200/70 p-4 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-rose-800">โหลดข้อมูลสภาพอากาศไม่สำเร็จ</span>
            <button
              type="button"
              onClick={onRetryWeather}
              className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 cursor-pointer"
            >
              ลองใหม่
            </button>
          </div>
        ) : weatherLoading && !province ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-20 rounded-2xl bg-slate-100" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-20 rounded-2xl bg-slate-100" />
              <div className="h-20 rounded-2xl bg-slate-100" />
            </div>
            <div className="h-12 rounded-2xl bg-slate-100" />
          </div>
        ) : (
          <>
            <div className="rounded-2xl bg-gradient-to-br from-sky-50/85 to-slate-50/60 border border-sky-100/90 px-4 py-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-sky-800">อุณหภูมิปัจจุบัน</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-800 tabular-nums tracking-tight">
                    {province?.temp?.toFixed(1)}°C
                  </span>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    {province?.tempMax?.toFixed(0)}° / {province?.tempMin?.toFixed(0)}°
                  </span>
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-white border border-slate-100 shadow-xs flex items-center justify-center shrink-0">
                <WeatherConditionIcon category={province?.category} className="w-6 h-6" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-3.5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
                  <Droplets className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span>ความชื้น / ลม</span>
                </div>
                <div className="text-lg font-bold text-slate-800 tabular-nums mt-1">
                  {province?.humidity ?? 0}%
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  ลม {province?.windKmh?.toFixed(1)} กม./ชม.
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-3.5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
                  <Umbrella className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>โอกาสฝนวันนี้</span>
                </div>
                <div className="text-lg font-bold text-slate-800 tabular-nums mt-1">
                  {province?.rainProb ?? 0}%
                </div>
                <div className="text-[11px] text-slate-400">
                  ฝน ≥50% {province?.rainAlertCount ?? 0} อำเภอ
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {next3Days.map(d => (
                <div
                  key={d.date}
                  className="rounded-xl bg-slate-50/90 border border-slate-200/50 px-2 py-2 flex items-center justify-between gap-1 text-[11px]"
                >
                  <span className="font-bold text-slate-600">{d.weekday}</span>
                  <WeatherConditionIcon category={d.category} className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-bold text-slate-800 tabular-nums">{Math.round(d.tempMax)}°</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenWeather}
        className="group w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold bg-sky-600 hover:bg-sky-500 text-white shadow-[0_8px_20px_-6px_rgba(2,132,199,0.4)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer no-print"
      >
        <span>ดูรายละเอียดสภาพอากาศ</span>
        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </button>
    </article>
  );
}
