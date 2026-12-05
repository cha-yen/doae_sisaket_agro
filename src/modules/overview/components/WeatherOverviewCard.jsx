import React from 'react';
import { ArrowUpRight, CloudSun, Droplets, Umbrella, Wind } from 'lucide-react';
import Tooltip from '../../../shared/components/Tooltip.jsx';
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
    <article className="exec-card-light rounded-3xl p-6 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <CloudSun className="w-6 h-6 text-sky-600 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h2 className="font-bold text-base text-slate-800 leading-snug">
              สภาพอากาศและพยากรณ์
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              อ.{province?.stationName || 'เมืองศรีสะเกษ'} · สรุป 22 อำเภอ
            </p>
          </div>
        </div>

        <Tooltip content="เปิดหน้าสภาพอากาศและพยากรณ์ 22 อำเภอ" position="bottom-end">
          <button
            type="button"
            onClick={onOpenWeather}
            className="group inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:text-sky-600 transition cursor-pointer shrink-0 pt-0.5 no-print"
          >
            <span>เพิ่มเติม</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </Tooltip>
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
          <div className="h-18 rounded-2xl bg-slate-100" />
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
          </div>
          <div className="h-10 rounded-xl bg-slate-100" />
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="rounded-2xl bg-gradient-to-br from-sky-50/80 to-slate-50/60 border border-sky-100/90 px-4 py-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-bold text-slate-800 tabular-nums tracking-tight">
                  {province?.temp?.toFixed(1)}°C
                </span>
                <span className="text-sm font-bold text-sky-700">
                  {province?.conditionTh}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1 tabular-nums">
                สูงสุด {province?.tempMax?.toFixed(1)}° / ต่ำสุด {province?.tempMin?.toFixed(1)}° · เฉลี่ยจังหวัด {province?.avgTemp?.toFixed(1)}°C
              </div>
            </div>
            <WeatherConditionIcon category={province?.category} className="w-9 h-9 shrink-0" />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 px-3 py-2.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Droplets className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <span>ความชื้น</span>
              </div>
              <div className="text-base font-bold text-slate-800 tabular-nums mt-0.5">
                {province?.humidity ?? 0}%
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 px-3 py-2.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Wind className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>แรงลม</span>
              </div>
              <div className="text-base font-bold text-slate-800 tabular-nums mt-0.5">
                {province?.windKmh?.toFixed(1)} <span className="text-[11px] font-medium text-slate-400">กม./ชม.</span>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 px-3 py-2.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Umbrella className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>โอกาสฝน</span>
              </div>
              <div className="text-base font-bold text-slate-800 tabular-nums mt-0.5">
                {province?.rainProb ?? 0}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {next3Days.map(d => (
              <div
                key={d.date}
                className="rounded-xl bg-slate-50/90 border border-slate-200/50 px-2.5 py-2 flex items-center justify-between gap-1 text-xs"
              >
                <span className="font-bold text-slate-600">{d.weekday}</span>
                <WeatherConditionIcon category={d.category} className="w-4 h-4 shrink-0" />
                <span className="font-bold text-slate-800 tabular-nums">{Math.round(d.tempMax)}°</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
