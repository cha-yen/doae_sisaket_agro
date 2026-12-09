import React from 'react';
import { Droplets, Thermometer, Umbrella, Wind } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';
import WeatherConditionIcon from '../../../shared/components/WeatherConditionIcon';

export default function WeatherKpiGrid({ activeDistrict, province }) {
  if (!activeDistrict) return null;
  const fmt1 = v => (Number.isFinite(v) ? v.toFixed(1) : '-');

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <KpiStatCard
        title={`อุณหภูมิปัจจุบัน · อ.${activeDistrict.name}`}
        tone="sky"
        size="default"
        iconNode={<WeatherConditionIcon category={activeDistrict.category} className="w-7 h-7 shrink-0" />}
      >
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {fmt1(activeDistrict.temp)}°C
          </span>
          <span className="text-sm font-semibold text-sky-600 truncate">
            {activeDistrict.conditionTh}
          </span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate tabular-nums">
          รู้สึกเหมือน {fmt1(activeDistrict.feelsLike)}°C
        </div>
      </KpiStatCard>

      <KpiStatCard title="ช่วงอุณหภูมิวันนี้" tone="amber" size="default" icon={Thermometer}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {fmt1(activeDistrict.tempMax)}°
          </span>
          <span className="text-sm font-semibold text-slate-400 tabular-nums whitespace-nowrap">
            / {fmt1(activeDistrict.tempMin)}°C
          </span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate tabular-nums">
          ร้อนสุดจังหวัด: อ.{province?.hottestDistrict?.name || '-'} ({fmt1(province?.hottestDistrict?.tempMax)}°C)
        </div>
      </KpiStatCard>

      <KpiStatCard title="ความชื้นและแรงลม" tone="teal" size="default" icon={Droplets}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {activeDistrict.humidity ?? '-'}%
          </span>
          <span className="text-sm font-semibold text-slate-400">ความชื้น</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 flex items-center gap-1 truncate tabular-nums">
          <Wind className="w-3.5 h-3.5 text-teal-500 shrink-0" />
          <span>ความเร็วลม {fmt1(activeDistrict.windKmh)} กม./ชม.</span>
        </div>
      </KpiStatCard>

      <KpiStatCard title="โอกาสและปริมาณฝนวันนี้" tone="sky" size="default" icon={Umbrella}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {activeDistrict.rainProb ?? '-'}%
          </span>
          <span className="text-sm font-semibold text-slate-400 tabular-nums whitespace-nowrap">
            ({fmt1(activeDistrict.rainMm)} มม.)
          </span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate tabular-nums">
          ฝน ≥ 50% ทั้งจังหวัด: <strong className="text-sky-600">{province?.rainAlertCount ?? 0} อำเภอ</strong>
        </div>
      </KpiStatCard>
    </section>
  );
}
