import React from 'react';
import { CalendarDays, Database, Sprout, TrendingUp } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';

export default function MarketKpiGrid({ summary }) {
  if (!summary) return null;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <KpiStatCard title="สินค้าเกษตรหลักมีราคาล่าสุด" tone="amber" size="default" icon={TrendingUp}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.liveCropCount}
          </span>
          <span className="text-sm font-semibold text-slate-400">ชนิดสินค้า</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          ดึงราคาตลาดกลางและเกษตรกรขายได้จริงจาก NABC
        </div>
      </KpiStatCard>

      <KpiStatCard title="ชุดข้อมูลตรงพืชเศรษฐกิจศรีสะเกษ" tone="emerald" size="default" icon={Sprout}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.sisaketMatchedCount}
          </span>
          <span className="text-sm font-semibold text-slate-400">ชุดข้อมูล</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          ข้าวหอมมะลิ มันสำปะหลัง ข้าวโพด ยางพารา ปาล์ม มะพร้าว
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

      <KpiStatCard title="อัปเดตราคาอ้างอิงล่าสุด" tone="violet" size="default" icon={CalendarDays}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-2xl lg:text-[28px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.latestPriceDateThai || '-'}
          </span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          รายวัน / รายสัปดาห์ / รายเดือน ตามรอบประกาศ สศก.
        </div>
      </KpiStatCard>
    </section>
  );
}
