import React from 'react';
import { AlertTriangle, CheckCircle2, Flame, Wind } from 'lucide-react';

export default function EnvironmentKpiGrid({ province }) {
  if (!province) return null;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="exec-card-light rounded-3xl p-5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Wind className="w-4 h-4 text-teal-600 shrink-0" />
            <span>PM2.5 เฉลี่ยทั้งจังหวัด</span>
          </span>
          {province.level && (
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${province.level.bgCls}`}>
              {province.level.label}
            </span>
          )}
        </div>
        <div className="text-3xl font-bold text-slate-800 tabular-nums">
          {province.avgPm25.toFixed(1)} <span className="text-sm font-semibold text-slate-500">µg/m³</span>
        </div>
        <div className="text-xs text-slate-500 tabular-nums">
          PM10 เฉลี่ย {province.avgPm10.toFixed(1)} µg/m³ · US AQI {province.avgUsAqi}
        </div>
      </div>

      <div className="exec-card-light rounded-3xl p-5 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Flame className="w-4 h-4 text-orange-500 shrink-0" />
          <span>พื้นที่ค่าฝุ่น PM2.5 สูงสุด</span>
        </div>
        <div className="text-3xl font-bold text-slate-800 tabular-nums">
          {province.highestDistrict?.pm25?.toFixed(1) ?? '-'} <span className="text-sm font-semibold text-slate-500">µg/m³</span>
        </div>
        <div className="text-xs text-slate-600 font-semibold">
          อ.{province.highestDistrict?.name || '-'} · {province.highestDistrict?.level?.label || ''}
        </div>
      </div>

      <div className="exec-card-light rounded-3xl p-5 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>พื้นที่อากาศดีที่สุด</span>
        </div>
        <div className="text-3xl font-bold text-slate-800 tabular-nums">
          {province.lowestDistrict?.pm25?.toFixed(1) ?? '-'} <span className="text-sm font-semibold text-slate-500">µg/m³</span>
        </div>
        <div className="text-xs text-slate-600 font-semibold">
          อ.{province.lowestDistrict?.name || '-'} · {province.lowestDistrict?.level?.label || ''}
        </div>
      </div>

      <div className="exec-card-light rounded-3xl p-5 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          <span>เกินเกณฑ์มาตรฐาน (37.5 µg/m³)</span>
        </div>
        <div className="text-3xl font-bold text-slate-800 tabular-nums">
          {province.exceedCount} <span className="text-base font-semibold text-slate-400">/ 22 อำเภอ</span>
        </div>
        <div className="text-xs text-slate-500">
          {province.exceedCount > 0 ? 'แนะนำสวมหน้ากากและงดเผาในพื้นที่เสี่ยง' : 'ทุกอำเภออยู่ในเกณฑ์ปลอดภัย'}
        </div>
      </div>
    </section>
  );
}
