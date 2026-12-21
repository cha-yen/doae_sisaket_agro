import React from 'react';
import { CheckCircle2, Clock, Sprout, Users, ChevronDown } from 'lucide-react';
import Tooltip from '../../../shared/components/Tooltip.jsx';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';
import { getCurrentThaiMonthString, getNowThaiDateTimeString } from './DistrictUpdateModal.jsx';

export default function KpiAndTimelineSection({
  data,
  selectedMonth,
  selectedDistrict,
  kpi,
  cycleInfo,
  cardCls,
  animatedReported,
  animatedArea,
  animatedHH,
  isTimelineExpanded,
  setIsTimelineExpanded
}) {
  return (
    <>
      <div className="hidden print-only-header">
        <div className="flex items-center gap-3">
          <img src="/doae_logo.png" alt="DOAE Logo" className="w-11 h-11 object-contain shrink-0" />
          <div>
            <div className="font-bold text-base text-slate-900 leading-tight">
              รายงานสถานการณ์พืชเศรษฐกิจ 12 ชนิด จังหวัดศรีสะเกษ
            </div>
            <div className="text-xs text-slate-500">
              กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร
            </div>
          </div>
        </div>
        <div className="text-right text-xs text-slate-600 space-y-0.5">
          <div className="font-bold text-emerald-700">
            รอบข้อมูล: ประจำเดือน{selectedMonth || data?.currentMonth || getCurrentThaiMonthString()}
          </div>
          <div>
            ขอบเขต: {selectedDistrict === 'ALL' ? `ภาพรวมทั้งจังหวัด (${kpi.totalDist} อำเภอ)` : `อำเภอ${selectedDistrict}`} · พิมพ์เมื่อ {getNowThaiDateTimeString()}
          </div>
        </div>
      </div>

      <div className="print-kpi-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiStatCard
          title="ความคืบหน้าการส่งข้อมูล"
          tone="sky"
          size="default"
          icon={CheckCircle2}
          className="print-kpi-card"
        >
          <div className="flex items-baseline gap-2">
            <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900">
              {animatedReported}/{kpi.totalDist}
            </span>
            <span className="text-sm font-semibold text-slate-400">อำเภอ</span>
          </div>
        </KpiStatCard>

        <KpiStatCard
          title="พื้นที่เพาะปลูกรวม"
          tone="emerald"
          size="default"
          icon={Sprout}
          className="print-kpi-card"
        >
          <div className="flex items-baseline gap-2">
            <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 whitespace-nowrap">
              {animatedArea.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-sm font-semibold text-slate-400">ไร่</span>
          </div>
        </KpiStatCard>

        <KpiStatCard
          title="เกษตรกรผู้ปลูก"
          tone="amber"
          size="default"
          icon={Users}
          className="print-kpi-card"
        >
          <div className="flex items-baseline gap-2">
            <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 whitespace-nowrap">
              {Math.round(animatedHH).toLocaleString('th-TH')}
            </span>
            <span className="text-sm font-semibold text-slate-400">ครัวเรือน</span>
          </div>
        </KpiStatCard>

        <Tooltip content={cycleInfo.scheduleTip} position="bottom" className="w-full h-full block">
          <KpiStatCard
            title={cycleInfo.title}
            tone="violet"
            size="default"
            icon={Clock}
            className="print-kpi-card h-full"
          >
            <div className="flex flex-col justify-end">
              <div className="flex items-baseline gap-2">
                {cycleInfo.isOpen ? (
                  <>
                    <span className="text-sm sm:text-base font-bold text-slate-500 shrink-0">
                      เหลืออีก
                    </span>
                    <span className="font-extrabold text-2xl sm:text-3xl lg:text-[34px] text-slate-900 tracking-tight tabular-nums">
                      {cycleInfo.mainNumber}
                    </span>
                    {cycleInfo.unit && (
                      <span className="text-sm sm:text-base font-bold text-slate-500 shrink-0">
                        {cycleInfo.unit}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <span className="font-extrabold text-2xl sm:text-3xl lg:text-[30px] text-slate-900 tracking-tight whitespace-nowrap">
                      {cycleInfo.mainNumber}
                    </span>
                    {cycleInfo.unit && (
                      <span className="text-xs sm:text-sm font-semibold text-slate-400 truncate">
                        {cycleInfo.unit}
                      </span>
                    )}
                  </>
                )}
              </div>
              {cycleInfo.subText && (
                <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate tabular-nums">
                  {cycleInfo.subText}
                </div>
              )}
            </div>
          </KpiStatCard>
        </Tooltip>
      </div>

      <div className={`rounded-3xl p-5 sm:p-6 ${cardCls} no-print border border-slate-100 shadow-sm transition-all`}>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-heading font-bold text-base text-slate-800">
              กระดานไทม์ไลน์กำกับการส่งข้อมูลรายอำเภอ
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              แสดงวันและเวลาที่แต่ละอำเภอส่งข้อมูลจริง
            </p>
          </div>

          <Tooltip content={isTimelineExpanded ? 'พับเก็บ' : 'คลี่ออกดู 22 อำเภอ'} position="left">
            <button
              type="button"
              onClick={() => setIsTimelineExpanded(!isTimelineExpanded)}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer shrink-0"
              aria-label={isTimelineExpanded ? 'พับเก็บ' : 'คลี่ออกดู 22 อำเภอ'}
              aria-expanded={isTimelineExpanded}
              aria-controls="district-timeline-grid"
            >
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isTimelineExpanded ? 'rotate-180 text-emerald-600' : 'text-slate-500'}`} />
            </button>
          </Tooltip>
        </div>

        {isTimelineExpanded && (
          <div id="district-timeline-grid" className="mt-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
              {(data?.districts || []).map(d => {
                const isReported = d.reported;
                const partialInfo = d.partialInfo;
                const tooltipText = !isReported
                  ? 'ยังไม่มีการส่งข้อมูลประจำเดือน (รอข้อมูล)'
                  : d.submittedAt
                    ? `ส่งเมื่อ: ${d.submittedAt}`
                    : 'ส่งข้อมูลประจำเดือนแล้ว';

                return (
                  <Tooltip key={d.name} content={tooltipText} position="top" className="block">
                    <div
                      className={`p-3 rounded-2xl text-left text-xs transition border flex flex-col justify-between gap-1.5 select-none h-full ${
                        isReported
                          ? partialInfo
                            ? 'bg-amber-50/50 border-amber-200/80 hover:border-amber-300'
                            : 'bg-white border-slate-200/80 shadow-2xs hover:border-emerald-300'
                          : 'bg-slate-50/80 border-slate-200/70 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className={`font-bold ${isReported ? 'text-slate-800' : 'text-slate-500'}`}>
                          {d.name}
                        </span>
                        {isReported ? (
                          partialInfo ? (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
                              {partialInfo}
                            </span>
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                          )
                        ) : (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-600">
                            ยังไม่ส่งข้อมูล
                          </span>
                        )}
                      </div>
                      <div className={`text-[10.5px] truncate font-medium ${isReported ? 'text-slate-500' : 'text-slate-400'}`}>
                        {isReported ? (d.submittedAt || 'มีข้อมูลแล้ว') : 'รอข้อมูล'}
                      </div>
                    </div>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
