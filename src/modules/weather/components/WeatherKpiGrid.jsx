import React from 'react';
import { Droplets, Thermometer, Umbrella, Wind } from 'lucide-react';
import WeatherConditionIcon from '../../../shared/components/WeatherConditionIcon';

export default function WeatherKpiGrid({ activeDistrict, province }) {
  if (!activeDistrict) return null;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="exec-card-light rounded-3xl p-5 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-slate-500">อุณหภูมิปัจจุบัน · อ.{activeDistrict.name}</div>
          <div className="text-3xl font-bold text-slate-800 tabular-nums mt-1">
            {activeDistrict.temp.toFixed(1)}°C
          </div>
          <div className="text-xs text-slate-500 mt-1">
            รู้สึกเหมือน {activeDistrict.feelsLike.toFixed(1)}°C · {activeDistrict.conditionTh}
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200/70 flex items-center justify-center shrink-0">
          <WeatherConditionIcon category={activeDistrict.category} className="w-6 h-6" />
        </div>
      </div>

      <div className="exec-card-light rounded-3xl p-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Thermometer className="w-4 h-4 text-amber-500 shrink-0" />
          <span>ช่วงอุณหภูมิวันนี้</span>
        </div>
        <div className="text-3xl font-bold text-slate-800 tabular-nums mt-1">
          {activeDistrict.tempMax.toFixed(1)}° <span className="text-lg font-semibold text-slate-400">/ {activeDistrict.tempMin.toFixed(1)}°</span>
        </div>
        <div className="text-xs text-slate-500 mt-1">
          ร้อนสุดจังหวัด: อ.{province?.hottestDistrict?.name || '-'} ({province?.hottestDistrict?.tempMax?.toFixed(1)}°C)
        </div>
      </div>

      <div className="exec-card-light rounded-3xl p-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Droplets className="w-4 h-4 text-sky-500 shrink-0" />
          <span>ความชื้นและแรงลม</span>
        </div>
        <div className="text-3xl font-bold text-slate-800 tabular-nums mt-1">
          {activeDistrict.humidity}%
        </div>
        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
          <Wind className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          <span>ความเร็วลม {activeDistrict.windKmh.toFixed(1)} กม./ชม.</span>
        </div>
      </div>

      <div className="exec-card-light rounded-3xl p-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Umbrella className="w-4 h-4 text-sky-600 shrink-0" />
          <span>โอกาสและปริมาณฝนวันนี้</span>
        </div>
        <div className="text-3xl font-bold text-slate-800 tabular-nums mt-1">
          {activeDistrict.rainProb}% <span className="text-base font-semibold text-sky-700">({activeDistrict.rainMm.toFixed(1)} มม.)</span>
        </div>
        <div className="text-xs text-slate-500 mt-1">
          อำเภอโอกาสฝน ≥ 50% ทั้งจังหวัด: <strong className="text-sky-700">{province?.rainAlertCount ?? 0} อำเภอ</strong>
        </div>
      </div>
    </section>
  );
}
