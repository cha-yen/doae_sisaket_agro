import React from 'react';
import { Activity, AlertTriangle, ArrowUpRight, Gauge, Wind } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';
import Tooltip from '../../../shared/components/Tooltip.jsx';

export default function EnvironmentOverviewCard({
  envData,
  envLoading,
  envError,
  onOpenEnvironment,
  onRetryEnvironment
}) {
  const province = envData?.province || null;
  const level = province?.level || null;

  return (
    <article className="exec-card-light rounded-3xl p-6 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <Wind className="w-6 h-6 text-teal-600 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h2 className="font-bold text-base text-slate-800 leading-snug">
              คุณภาพอากาศและฝุ่น PM2.5
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              เกณฑ์กรมควบคุมมลพิษ (37.5 µg/m³)
            </p>
          </div>
        </div>

        <Tooltip content="เปิดหน้าคุณภาพอากาศและฝุ่น PM2.5 22 อำเภอ" position="bottom-end">
          <button
            type="button"
            onClick={onOpenEnvironment}
            className="group inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-600 transition cursor-pointer shrink-0 pt-0.5 whitespace-nowrap no-print"
          >
            <span>เพิ่มเติม</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </Tooltip>
      </div>

      {envError && !province ? (
        <div className="rounded-2xl bg-rose-50/70 border border-rose-200/70 p-4 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-rose-800">โหลดข้อมูล PM2.5 ไม่สำเร็จ</span>
          <button
            type="button"
            onClick={onRetryEnvironment}
            className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 cursor-pointer"
          >
            ลองใหม่
          </button>
        </div>
      ) : envLoading && !province ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-16 rounded-2xl bg-slate-100" />
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <KpiStatCard title="PM2.5 เฉลี่ยทั้งจังหวัด" tone="teal" size="compact" icon={Wind}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tabular-nums tracking-tight">
                  {province?.avgPm25?.toFixed(1)}
                </span>
                <span className="text-xs font-semibold text-slate-400">µg/m³</span>
                <span className="inline-flex items-center gap-1.5 ml-1 text-xs sm:text-sm font-bold" style={{ color: level?.color || '#0d9488' }}>
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: level?.color || '#0d9488' }} />
                  <span>{level?.label || 'ปกติ'}</span>
                </span>
              </div>
              {province?.highestDistrict && (
                <div className="text-[11.5px] text-slate-400 font-medium tabular-nums">
                  สูงสุด อ.{province.highestDistrict.name} ({province.highestDistrict.pm25.toFixed(1)})
                </div>
              )}
            </div>
          </KpiStatCard>

          <div className="grid grid-cols-3 gap-2.5">
            <KpiStatCard title="PM10" tone="teal" size="mini" icon={Gauge}>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {province?.avgPm10?.toFixed(1)}
                </span>
                <span className="text-[10.5px] font-semibold text-slate-400">µg/m³</span>
              </div>
            </KpiStatCard>

            <KpiStatCard title="US AQI" tone="sky" size="mini" icon={Activity}>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                {province?.avgUsAqi ?? 0}
              </div>
            </KpiStatCard>

            <KpiStatCard title="เกินเกณฑ์" tone="amber" size="mini" icon={AlertTriangle}>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {province?.exceedCount ?? 0}/22
                </span>
                <span className="text-[10.5px] font-semibold text-slate-400">อำเภอ</span>
              </div>
            </KpiStatCard>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            {level?.advice || 'คุณภาพอากาศปกติ สามารถปฏิบัติงานเกษตรกลางแจ้งได้'}
          </p>
        </div>
      )}
    </article>
  );
}
