import React from 'react';
import { ArrowUpRight, CloudRain, Droplets, Gauge, Waves } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';
import Tooltip from '../../../shared/components/Tooltip.jsx';

export default function WaterOverviewCard({
  waterData,
  waterLoading,
  waterError,
  onOpenWater,
  onRetryWater
}) {
  const summary = waterData?.summary || null;

  return (
    <article className="exec-card-light rounded-3xl p-6 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <Droplets className="w-6 h-6 text-sky-600 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h2 className="font-bold text-base text-slate-800 leading-snug">
              สถานการณ์น้ำและอ่างเก็บน้ำ
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              อ่างเก็บน้ำขนาดกลาง · ระดับน้ำลำน้ำ · ฝนสะสม 24 ชม. จ.ศรีสะเกษ
            </p>
          </div>
        </div>

        <Tooltip content="เปิดหน้าสถานการณ์น้ำ อ่างเก็บน้ำ และฝนสะสม" position="bottom-end">
          <button
            type="button"
            onClick={onOpenWater}
            className="group inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:text-sky-600 transition cursor-pointer shrink-0 pt-0.5 whitespace-nowrap no-print"
          >
            <span>เพิ่มเติม</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </Tooltip>
      </div>

      {waterError && !summary ? (
        <div className="rounded-2xl bg-rose-50/70 border border-rose-200/70 p-4 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-rose-800">โหลดข้อมูลสถานการณ์น้ำไม่สำเร็จ</span>
          <button
            type="button"
            onClick={onRetryWater}
            className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 cursor-pointer"
          >
            ลองใหม่
          </button>
        </div>
      ) : waterLoading && !summary ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-18 rounded-2xl bg-slate-100" />
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <KpiStatCard title="ปริมาณน้ำเก็บกักรวมอ่างเก็บน้ำ" tone="sky" size="compact" icon={Droplets}>
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tabular-nums tracking-tight">
                {summary?.avgStoragePercent?.toFixed(1) ?? '0.0'}%
              </span>
              <span className="text-xs sm:text-sm font-bold text-sky-600">
                {summary?.totalStorageMcm?.toLocaleString('th-TH', { maximumFractionDigits: 1 })} / {summary?.totalCapacityMcm?.toLocaleString('th-TH', { maximumFractionDigits: 1 })} ล.ลบ.ม.
              </span>
            </div>
            <div className="text-[11.5px] text-slate-400 font-medium mt-1">
              สสน. ThaiWater & กรมชลประทาน (RID) · {summary?.overflowCount > 0 ? `เกินความจุ ${summary.overflowCount} แห่ง` : 'ภาพรวมปกติ'}
            </div>
          </KpiStatCard>

          <div className="grid grid-cols-3 gap-2.5">
            <KpiStatCard title="อ่างเก็บน้ำ" tone="teal" size="mini" icon={Gauge}>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {summary?.reservoirCount ?? 0}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">แห่ง</span>
              </div>
            </KpiStatCard>

            <KpiStatCard title="ระดับน้ำลำน้ำ" tone="emerald" size="mini" icon={Waves}>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {summary?.waterlevelCount ?? 0}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">สถานี</span>
              </div>
            </KpiStatCard>

            <KpiStatCard title="ฝน 24 ชม. สูงสุด" tone="amber" size="mini" icon={CloudRain}>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {summary?.maxRain24hMm?.toFixed(1) ?? '0.0'}
                </span>
                <span className="text-[10.5px] font-semibold text-slate-400">มม.</span>
              </div>
            </KpiStatCard>
          </div>
        </div>
      )}
    </article>
  );
}
