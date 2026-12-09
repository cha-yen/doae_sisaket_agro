import React from 'react';
import { AlertTriangle, CheckCircle2, Flame, Wind } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';

export default function EnvironmentKpiGrid({ province }) {
  if (!province) return null;
  const fmt1 = v => (Number.isFinite(v) ? v.toFixed(1) : '-');

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <KpiStatCard title="PM2.5 เฉลี่ยทั้งจังหวัด" tone="teal" size="default" icon={Wind}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {fmt1(province.avgPm25)}
          </span>
          <span className="text-sm font-semibold text-slate-400">µg/m³</span>
          {province.level && (
            <span
              className="inline-flex items-center gap-1 text-xs font-bold shrink-0"
              style={{ color: province.level.color || '#0d9488' }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: province.level.color || '#0d9488' }}
              />
              <span>{province.level.label}</span>
            </span>
          )}
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate tabular-nums">
          {province.isGistda
            ? `เฉลี่ย 24 ชม. ${fmt1(province.avgPm25_24h ?? province.avgPm25)} µg/m³ · ดาวเทียม GISTDA (เช็คฝุ่น)`
            : `PM10 เฉลี่ย ${fmt1(province.avgPm10)} µg/m³ · US AQI ${province.avgUsAqi ?? '-'}`}
        </div>
      </KpiStatCard>

      <KpiStatCard title="พื้นที่ค่าฝุ่น PM2.5 สูงสุด" tone="orange" size="default" icon={Flame}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {province.highestDistrict?.pm25?.toFixed(1) ?? '-'}
          </span>
          <span className="text-sm font-semibold text-slate-400">µg/m³</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          อ.{province.highestDistrict?.name || '-'} · {province.highestDistrict?.level?.label || ''}
        </div>
      </KpiStatCard>

      <KpiStatCard title="พื้นที่อากาศดีที่สุด" tone="emerald" size="default" icon={CheckCircle2}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {province.lowestDistrict?.pm25?.toFixed(1) ?? '-'}
          </span>
          <span className="text-sm font-semibold text-slate-400">µg/m³</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          อ.{province.lowestDistrict?.name || '-'} · {province.lowestDistrict?.level?.label || ''}
        </div>
      </KpiStatCard>

      <KpiStatCard title="เกินเกณฑ์มาตรฐาน (37.5 µg/m³)" tone="amber" size="default" icon={AlertTriangle}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {province.exceedCount}/22
          </span>
          <span className="text-sm font-semibold text-slate-400">อำเภอ</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          {province.exceedCount > 0 ? 'แนะนำสวมหน้ากากและงดเผาในพื้นที่เสี่ยง' : 'ทุกอำเภออยู่ในเกณฑ์ปลอดภัย'}
        </div>
      </KpiStatCard>
    </section>
  );
}
