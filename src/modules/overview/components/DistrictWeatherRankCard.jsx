import React, { useMemo, useState } from 'react';
import { MapPin, Umbrella } from 'lucide-react';
import { WeatherConditionIcon } from './ProvinceWeatherBentoCard';

export default function DistrictWeatherRankCard({ districts, rainAlertCount, weatherLoading }) {
  const [mode, setMode] = useState('rain');

  const sortedDistricts = useMemo(() => {
    const list = Array.isArray(districts) ? [...districts] : [];
    if (mode === 'rain') {
      return list.sort((a, b) => (b.rainProb - a.rainProb) || (b.rainMm - a.rainMm) || a.name.localeCompare(b.name, 'th'));
    }
    if (mode === 'temp') {
      return list.sort((a, b) => (b.tempMax - a.tempMax) || (b.temp - a.temp) || a.name.localeCompare(b.name, 'th'));
    }
    return list.sort((a, b) => a.name.localeCompare(b.name, 'th'));
  }, [districts, mode]);

  return (
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-base sm:text-lg text-slate-800 leading-snug flex items-center gap-2">
            <MapPin className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
            <span>อันดับสภาพอากาศ 22 อำเภอวันนี้</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            อำเภอที่มีโอกาสฝน ≥ 50% วันนี้: <strong className="text-sky-700">{rainAlertCount || 0} อำเภอ</strong>
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200/70 text-xs font-bold no-print">
          <button
            type="button"
            onClick={() => setMode('rain')}
            className={`px-3 py-1 rounded-full transition cursor-pointer ${
              mode === 'rain' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            ฝนสูงสุด
          </button>
          <button
            type="button"
            onClick={() => setMode('temp')}
            className={`px-3 py-1 rounded-full transition cursor-pointer ${
              mode === 'temp' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            อุณหภูมิ
          </button>
          <button
            type="button"
            onClick={() => setMode('all')}
            className={`px-3 py-1 rounded-full transition cursor-pointer ${
              mode === 'all' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            ก–ฮ
          </button>
        </div>
      </div>

      {weatherLoading && sortedDistricts.length === 0 ? (
        <div className="space-y-2 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} className="h-11 rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : sortedDistricts.length > 0 ? (
        <div className="max-h-[348px] overflow-y-auto custom-scrollbar pr-1 space-y-1.5">
          {sortedDistricts.map((d, idx) => (
            <div
              key={d.id || d.name}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-slate-50/80 hover:bg-emerald-50/50 border border-slate-200/50 transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 h-6 rounded-full bg-white border border-slate-200/80 text-[11px] font-bold text-slate-500 flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </span>
                <WeatherConditionIcon category={d.category} className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-800 truncate">อ.{d.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">{d.conditionTh}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <span className="text-xs font-bold text-slate-700 bg-white border border-slate-200/70 px-2.5 py-1 rounded-full">
                  {d.temp.toFixed(1)}°C
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                    d.rainProb >= 50
                      ? 'bg-sky-100 text-sky-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Umbrella className="w-3 h-3 shrink-0" />
                  <span>{d.rainProb}%</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-[260px] rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center justify-center text-sm text-slate-400">
          ยังไม่มีข้อมูลสภาพอากาศรายอำเภอ
        </div>
      )}
    </section>
  );
}
