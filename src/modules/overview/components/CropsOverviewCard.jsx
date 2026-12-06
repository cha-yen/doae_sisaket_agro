import React, { useMemo } from 'react';
import { ArrowUpRight, CheckCircle2, Clock, Sprout, Users } from 'lucide-react';
import { CROP_META } from '../../../shared/constants/crops';
import Tooltip from '../../../shared/components/Tooltip.jsx';
import { useAnimatedCounter } from '../../../shared/hooks/useAnimatedCounter';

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

  const allCrops = useMemo(() => {
    const map = {};
    (cropsData?.cropTotals || []).forEach(c => {
      map[c.name] = {
        totalArea: Number(c.totalArea) || 0,
        totalHH: Math.round(Number(c.totalHH) || 0)
      };
    });
    return CROP_META.map(meta => ({
      ...meta,
      totalArea: map[meta.name]?.totalArea || 0,
      totalHH: map[meta.name]?.totalHH || 0
    }));
  }, [cropsData]);

  return (
    <article className="exec-card-light rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5 w-full">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <Sprout className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <h2 className="font-bold text-base sm:text-lg text-slate-800 leading-snug">
                พืชเศรษฐกิจ 12 ชนิด
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                รอบเดือน {cropsData?.currentMonth || 'ปัจจุบัน'} · ข้อมูลการขึ้นทะเบียนเกษตร (ทบก.)
              </p>
            </div>
          </div>

          <Tooltip content="เปิดหน้าพืชเศรษฐกิจ 12 ชนิดแบบละเอียด" position="bottom-end">
            <button
              type="button"
              onClick={onOpenCrops}
              className="group inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-600 transition cursor-pointer shrink-0 pt-0.5 no-print"
            >
              <span>เพิ่มเติม</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </Tooltip>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50/80 to-slate-50/60 border border-emerald-100/80 px-4 py-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <Sprout className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>พื้นที่เพาะปลูกรวม</span>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-800 tabular-nums tracking-tight">
                    {cropsLoading && !cropsData
                      ? '...'
                      : animatedArea.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">ไร่</span>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 px-4 py-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Users className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>จำนวนเกษตรกร</span>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-800 tabular-nums tracking-tight">
                    {cropsLoading && !cropsData ? '...' : Math.round(animatedHH).toLocaleString('th-TH')}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">ครัวเรือน</span>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50/90 border border-slate-200/60 px-4 py-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>รายงานแล้ว</span>
                  </span>
                  <span className="font-bold text-emerald-700 tabular-nums">{progressPct}%</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold text-slate-800 tabular-nums mt-1">
                  {cropsLoading && !cropsData ? '...' : `${reportedDist}/${totalDist} อำเภอ`}
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div
                className={`rounded-2xl px-4 py-3.5 border flex flex-col justify-between ${
                  cycleInfo?.isOpen
                    ? 'bg-emerald-50/55 border-emerald-200/70'
                    : 'bg-amber-50/60 border-amber-200/70'
                }`}
              >
                <div className={`flex items-center gap-1.5 text-xs font-bold ${cycleInfo?.isOpen ? 'text-emerald-800' : 'text-amber-800'}`}>
                  <Clock className={`w-3.5 h-3.5 shrink-0 ${cycleInfo?.isOpen ? 'text-emerald-600' : 'text-amber-600'}`} />
                  <span>{cycleInfo?.title || 'สถานะรอบรับข้อมูล'}</span>
                </div>
                <div
                  className={`text-xl sm:text-2xl font-bold tabular-nums tracking-tight mt-1 ${
                    cycleInfo?.isOpen ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {cycleInfo?.mainNumber || '-'}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 truncate">
                  {cycleInfo?.subText || 'เปิดรับข้อมูลวันที่ 1–25 ของทุกเดือน'}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-0.5">
              <div className="text-xs font-semibold text-slate-500">
                พืชเศรษฐกิจทั้ง 12 ชนิด
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {allCrops.map(crop => {
                  const hasData = crop.totalArea > 0 || crop.totalHH > 0;
                  return (
                    <div
                      key={crop.name}
                      className="flex items-center justify-between gap-2.5 rounded-2xl bg-slate-50/85 border border-slate-200/50 px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={crop.iconSm}
                          alt={crop.name}
                          width={32}
                          height={32}
                          decoding="async"
                          className="w-8 h-8 object-contain shrink-0"
                        />
                        <span className={`text-[13px] font-bold truncate ${hasData ? 'text-slate-800' : 'text-slate-500'}`}>
                          {crop.name}
                        </span>
                      </div>
                      <div className="text-right tabular-nums shrink-0 leading-tight">
                        <div className={`text-[12.5px] font-bold ${hasData ? 'text-slate-800' : 'text-slate-400'}`}>
                          {crop.totalArea > 0
                            ? crop.totalArea.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                            : '0'}
                          <span className="text-[11px] font-medium text-slate-400 ml-1">ไร่</span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {crop.totalHH > 0 ? crop.totalHH.toLocaleString('th-TH') : '0'} ครัวเรือน
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
