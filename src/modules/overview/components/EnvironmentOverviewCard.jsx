import React from 'react';
import { AlertTriangle, ArrowRight, Gauge, Wind } from 'lucide-react';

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
    <article className="exec-card-light rounded-3xl p-6 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-teal-50 border border-teal-200/70 flex items-center justify-center shrink-0">
              <Wind className="w-5 h-5 text-teal-600" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-base text-slate-800 leading-snug truncate">
                คุณภาพอากาศและฝุ่น PM2.5
              </h2>
              <p className="text-xs text-slate-500 truncate">
                เกณฑ์กรมควบคุมมลพิษ (37.5 µg/m³)
              </p>
            </div>
          </div>
          {level && (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${level.bgCls}`}>
              {level.label}
            </span>
          )}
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
            <div className="h-20 rounded-2xl bg-slate-100" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-20 rounded-2xl bg-slate-100" />
              <div className="h-20 rounded-2xl bg-slate-100" />
            </div>
            <div className="h-12 rounded-2xl bg-slate-100" />
          </div>
        ) : (
          <>
            <div className="rounded-2xl bg-gradient-to-br from-teal-50/80 to-slate-50/60 border border-teal-100/90 px-4 py-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-teal-800">ค่าฝุ่น PM2.5 เฉลี่ยทั้งจังหวัด</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-800 tabular-nums tracking-tight">
                    {province?.avgPm25?.toFixed(1)}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">µg/m³</span>
                </div>
              </div>
              <span
                className="w-4 h-4 rounded-full shrink-0 shadow-xs"
                style={{ backgroundColor: level?.color || '#10b981' }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-3.5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
                  <Gauge className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>PM10 / AQI</span>
                </div>
                <div className="text-lg font-bold text-slate-800 tabular-nums mt-1">
                  {province?.avgPm10?.toFixed(1)}
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  US AQI {province?.avgUsAqi ?? 0}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-3.5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>เกินเกณฑ์ 37.5</span>
                </div>
                <div className="text-lg font-bold text-slate-800 tabular-nums mt-1">
                  {province?.exceedCount ?? 0}/22 อำเภอ
                </div>
                <div className="text-[11px] text-slate-400">
                  {province?.exceedCount > 0 ? 'ควรเฝ้าระวังพื้นที่เสี่ยง' : 'ทุกอำเภออยู่ในเกณฑ์ปกติ'}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50/90 border border-slate-200/50 px-3 py-2 text-[11.5px] text-slate-600 leading-relaxed line-clamp-2">
              {level?.advice || 'คุณภาพอากาศปกติ สามารถปฏิบัติงานเกษตรกลางแจ้งได้'}
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenEnvironment}
        className="group w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-[0_8px_20px_-6px_rgba(13,148,136,0.4)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer no-print"
      >
        <span>ดูรายละเอียดคุณภาพอากาศ</span>
        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </button>
    </article>
  );
}
