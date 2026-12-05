import React, { useMemo } from 'react';
import { ArrowRight, CheckCircle2, Clock, Sprout, Users } from 'lucide-react';
import { GROUP_COLORS } from '../../../shared/constants/crops';
import { useAnimatedCounter } from '../../../shared/hooks/useAnimatedCounter';

const GROUP_ORDER = ['สินค้าข้าว', 'พืชผัก', 'พืชไร่', 'ไม้ผล', 'ไม้ยืนต้น'];

export default function CropsOverviewCard({
  cropsData,
  cropsLoading,
  cropsError,
  cycleInfo,
  onOpenCrops,
  onRetryCrops
}) {
  const totalArea = Number(cropsData?.totalArea) || 0;
  const totalHH = Number(cropsData?.totalHH) || 0;
  const totalDist = Number(cropsData?.totalDistricts) || 22;
  const reportedDist = Number(cropsData?.reportedDistricts) || 0;
  const progressPct = totalDist > 0 ? Math.min(100, Math.round((reportedDist / totalDist) * 100)) : 0;

  const isReady = !cropsLoading && Boolean(cropsData);
  const animatedArea = useAnimatedCounter(totalArea, 800, 2, isReady);
  const animatedHH = useAnimatedCounter(totalHH, 800, 0, isReady);

  const groupBars = useMemo(() => {
    const gt = cropsData?.groupTotals || {};
    return GROUP_ORDER.map(name => {
      const area = Number(gt[name]?.area) || 0;
      const pct = totalArea > 0 ? (area / totalArea) * 100 : 0;
      return {
        name,
        area,
        pct,
        color: GROUP_COLORS[name]?.main || '#10b981'
      };
    });
  }, [cropsData, totalArea]);

  return (
    <article className="exec-card-light rounded-3xl p-6 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-base text-slate-800 leading-snug truncate">
                พืชเศรษฐกิจ 12 ชนิด
              </h2>
              <p className="text-xs text-slate-500 truncate">
                รอบเดือน {cropsData?.currentMonth || 'ปัจจุบัน'} · ทบก.
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
              cycleInfo?.isOpen
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                : 'bg-amber-50 text-amber-700 border border-amber-200/70'
            }`}
          >
            <Clock className="w-3 h-3 shrink-0" />
            <span>{cycleInfo?.isOpen ? 'เปิดรับ 1–25' : 'ปิดรอบแล้ว'}</span>
          </span>
        </div>

        {cropsError && !cropsData ? (
          <div className="rounded-2xl bg-rose-50/70 border border-rose-200/70 p-4 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-rose-800">โหลดข้อมูลพืชเศรษฐกิจไม่สำเร็จ</span>
            <button
              type="button"
              onClick={onRetryCrops}
              className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 cursor-pointer"
            >
              ลองใหม่
            </button>
          </div>
        ) : (
          <>
            <div className="rounded-2xl bg-gradient-to-br from-emerald-50/80 to-slate-50/60 border border-emerald-100/80 px-4 py-3.5">
              <div className="text-xs font-semibold text-emerald-800">พื้นที่เพาะปลูกรวมทั้งจังหวัด</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-slate-800 tabular-nums tracking-tight">
                  {cropsLoading && !cropsData
                    ? '...'
                    : animatedArea.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-xs font-semibold text-slate-500">ไร่</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-3.5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
                  <Users className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>เกษตรกร</span>
                </div>
                <div className="text-lg font-bold text-slate-800 tabular-nums mt-1">
                  {cropsLoading && !cropsData ? '...' : Math.round(animatedHH).toLocaleString('th-TH')}
                </div>
                <div className="text-[11px] text-slate-400">ครัวเรือน</div>
              </div>

              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-3.5">
                <div className="flex items-center justify-between text-[11.5px] font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>รายงาน</span>
                  </span>
                  <span className="font-bold text-emerald-700 tabular-nums">{progressPct}%</span>
                </div>
                <div className="text-lg font-bold text-slate-800 tabular-nums mt-1">
                  {cropsLoading && !cropsData ? '...' : `${reportedDist}/${totalDist} อำเภอ`}
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
                {groupBars.map(g => (
                  g.pct > 0 ? (
                    <div
                      key={g.name}
                      style={{ width: `${Math.max(g.pct, 2)}%`, backgroundColor: g.color }}
                      className="h-full"
                    />
                  ) : null
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                {groupBars.map(g => (
                  <span key={g.name} className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: g.color }} />
                    <span>{g.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenCrops}
        className="group w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_8px_20px_-6px_rgba(16,185,129,0.45)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer no-print"
      >
        <span>ดูรายละเอียดพืชเศรษฐกิจ</span>
        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </button>
    </article>
  );
}
