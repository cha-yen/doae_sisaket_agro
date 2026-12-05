import React, { useMemo } from 'react';
import { ArrowRight, CheckCircle2, Clock, Sprout, Users } from 'lucide-react';
import { GROUP_COLORS } from '../../../shared/constants/crops';
import { useAnimatedCounter } from '../../../shared/hooks/useAnimatedCounter';

const GROUP_ORDER = ['สินค้าข้าว', 'พืชผัก', 'พืชไร่', 'ไม้ผล', 'ไม้ยืนต้น'];

export default function CropsSummaryBentoCard({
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
  const animatedArea = useAnimatedCounter(totalArea, 900, 2, isReady);
  const animatedHH = useAnimatedCounter(totalHH, 900, 0, isReady);
  const animatedReported = useAnimatedCounter(reportedDist, 900, 0, isReady);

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
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6">
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg text-slate-800 leading-snug">
                ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด
              </h2>
              <p className="text-xs text-slate-500">
                ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ทบก.) ครอบคลุม 22 อำเภอ
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {cropsData?.currentMonth && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                รอบเดือน {cropsData.currentMonth}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                cycleInfo?.isOpen
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                  : 'bg-amber-50 text-amber-700 border border-amber-200/70'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{cycleInfo?.isOpen ? 'เปิดรับข้อมูล (1–25)' : 'ปิดรอบสรุปยอด'}</span>
            </span>
          </div>
        </div>

        {cropsError && !cropsData ? (
          <div className="rounded-2xl bg-rose-50/70 border border-rose-200/70 p-5 flex items-center justify-between gap-4">
            <div className="text-sm text-rose-800 font-medium">
              ไม่สามารถดึงสรุปข้อมูลพืชเศรษฐกิจได้ชั่วคราว
            </div>
            <button
              type="button"
              onClick={onRetryCrops}
              className="px-4 py-2 rounded-full text-xs font-bold bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 transition cursor-pointer shrink-0"
            >
              ลองใหม่
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1.5">
                <Sprout className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>พื้นที่เพาะปลูกรวม</span>
              </div>
              <div className="text-2xl font-bold text-slate-800 tabular-nums tracking-tight">
                {cropsLoading && !cropsData
                  ? '...'
                  : animatedArea.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">ไร่</div>
            </div>

            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-1.5">
                <Users className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>จำนวนเกษตรกร</span>
              </div>
              <div className="text-2xl font-bold text-slate-800 tabular-nums tracking-tight">
                {cropsLoading && !cropsData ? '...' : Math.round(animatedHH).toLocaleString('th-TH')}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">ครัวเรือน</div>
            </div>

            <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>ความคืบหน้ารายงาน</span>
                </span>
                <span className="font-bold text-emerald-700 tabular-nums">{progressPct}%</span>
              </div>
              <div className="text-2xl font-bold text-slate-800 tabular-nums tracking-tight">
                {cropsLoading && !cropsData ? '...' : `${Math.round(animatedReported)}/${totalDist}`}
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-700 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>สัดส่วนพื้นที่เพาะปลูก 5 กลุ่มสินค้า</span>
            <span className="text-slate-400">12 พืชเศรษฐกิจ</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
            {groupBars.map(g => (
              g.pct > 0 ? (
                <div
                  key={g.name}
                  style={{ width: `${Math.max(g.pct, 1.5)}%`, backgroundColor: g.color }}
                  title={`${g.name}: ${g.area.toLocaleString('th-TH', { maximumFractionDigits: 2 })} ไร่`}
                  className="h-full transition-all duration-700"
                />
              ) : null
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
            {groupBars.map(g => (
              <div key={g.name} className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: g.color }} />
                <span className="font-medium">{g.name}</span>
                <span className="text-slate-400 tabular-nums">
                  {totalArea > 0 ? `${g.pct.toFixed(1)}%` : '-'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="text-xs text-slate-500">
          ดูกราฟแนวโน้ม สัดส่วน เปรียบเทียบข้อมูลเพาะปลูก และตารางรายอำเภอครบ 22 อำเภอ
        </div>
        <button
          type="button"
          onClick={onOpenCrops}
          className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_10px_24px_-6px_rgba(16,185,129,0.45)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer shrink-0 no-print"
        >
          <span>เข้าสู่ระบบติดตามพืชเศรษฐกิจ 12 ชนิด</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </div>
    </section>
  );
}
