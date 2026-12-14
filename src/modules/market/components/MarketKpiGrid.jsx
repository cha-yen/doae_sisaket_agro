import React from 'react';
import { CalendarDays, Database, Layers3, TrendingUp } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';
import { MARKET_FREQUENCY_LABELS } from '../../../shared/utils/marketFormat.js';

export default function MarketKpiGrid({ summary, frequency = 'daily' }) {
  if (!summary) return null;
  const frequencyLabel = MARKET_FREQUENCY_LABELS[frequency] || MARKET_FREQUENCY_LABELS.unknown;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <KpiStatCard title="รายการราคาที่มีข้อมูล" tone="amber" size="default" icon={TrendingUp}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.liveCropCount}
          </span>
          <span className="text-sm font-semibold text-slate-400">ชุดราคา</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          เฉพาะข้อมูล{frequencyLabel}ที่มีวันที่หรือรอบข้อมูลต้นทาง
        </div>
      </KpiStatCard>

      <KpiStatCard title="ชุดข้อมูลในรอบที่เลือก" tone="emerald" size="default" icon={Layers3}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.priceFeedCount}
          </span>
          <span className="text-sm font-semibold text-slate-400">ชุดข้อมูล</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          ค้นพบจากบัญชีข้อมูลราคา OAE/NABC
        </div>
      </KpiStatCard>

      <KpiStatCard title="คลังบัญชีข้อมูลราคา สศก." tone="sky" size="default" icon={Database}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.totalCatalogDatasets}
          </span>
          <span className="text-sm font-semibold text-slate-400">ชุดข้อมูล</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          บัญชีข้อมูลเปิดภาครัฐ Open Data สำนักงานเศรษฐกิจการเกษตร
        </div>
      </KpiStatCard>

      <KpiStatCard title={`วันที่/รอบข้อมูลล่าสุด (${frequencyLabel})`} tone="violet" size="default" icon={CalendarDays}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-2xl lg:text-[28px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.latestPriceDateThai || 'ไม่มีข้อมูล'}
          </span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          แสดงตามวันที่หรือรอบที่แหล่งข้อมูลระบุ
        </div>
      </KpiStatCard>
    </section>
  );
}
