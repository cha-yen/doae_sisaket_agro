import React from 'react';
import { AlertTriangle, ArrowUpRight, Gauge, Wind } from 'lucide-react';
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
            className="group inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-600 transition cursor-pointer shrink-0 pt-0.5 no-print"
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
        <div className="space-y-3.5">
          <div className="rounded-2xl bg-gradient-to-br from-teal-50/80 to-slate-50/60 border border-teal-100/90 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-800 tabular-nums tracking-tight">
                {province?.avgPm25?.toFixed(1)}
              </span>
              <span className="text-xs font-semibold text-slate-500">µg/m³</span>
              <span className="inline-flex items-center gap-1.5 ml-1 text-sm font-bold" style={{ color: level?.color || '#0d9488' }}>
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: level?.color || '#0d9488' }} />
                <span>{level?.label || 'ปกติ'}</span>
              </span>
            </div>
            {province?.highestDistrict && (
              <div className="text-xs text-slate-500 tabular-nums">
                สูงสุด อ.{province.highestDistrict.name} ({province.highestDistrict.pm25.toFixed(1)})
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 px-3 py-2.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Gauge className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>PM10</span>
              </div>
              <div className="text-base font-bold text-slate-800 tabular-nums mt-0.5">
                {province?.avgPm10?.toFixed(1)}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 px-3 py-2.5">
              <div className="text-[11px] font-semibold text-slate-500">US AQI</div>
              <div className="text-base font-bold text-slate-800 tabular-nums mt-0.5">
                {province?.avgUsAqi ?? 0}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 px-3 py-2.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>เกินเกณฑ์</span>
              </div>
              <div className="text-base font-bold text-slate-800 tabular-nums mt-0.5">
                {province?.exceedCount ?? 0}/22
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            {level?.advice || 'คุณภาพอากาศปกติ สามารถปฏิบัติงานเกษตรกลางแจ้งได้'}
          </p>
        </div>
      )}
    </article>
  );
}
