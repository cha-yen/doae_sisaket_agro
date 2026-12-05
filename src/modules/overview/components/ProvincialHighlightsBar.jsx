import React from 'react';
import { ChevronRight, CloudRain, Flame, Sprout, Wind } from 'lucide-react';

export default function ProvincialHighlightsBar({ cropsData, weatherData, envData, onNavigate }) {
  const totalDist = Number(cropsData?.totalDistricts) || 22;
  const reportedDist = Number(cropsData?.reportedDistricts) || 0;
  const remainingDist = Math.max(0, totalDist - reportedDist);

  const hottest = weatherData?.province?.hottestDistrict;
  const rainiest = weatherData?.province?.rainiestDistrict;
  const highestPm = envData?.province?.highestDistrict;

  return (
    <section aria-label="จุดเฝ้าระวังและไฮไลต์วันนี้" className="space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
          จุดเฝ้าระวังและไฮไลต์ประจำวัน
        </h2>
        {weatherData?.fetchedAtThai && (
          <span className="text-[11.5px] text-slate-400 font-medium">
            อัปเดตสภาพอากาศ/ฝุ่น ณ {weatherData.fetchedAtThai}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('/crops')}
          className="group exec-card-light rounded-2xl px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
              <Sprout className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-500">ติดตามการรายงานพืชเศรษฐกิจ</div>
              <div className="text-sm font-bold text-slate-800 truncate">
                {!cropsData
                  ? 'กำลังตรวจสอบสถานะรายงาน...'
                  : remainingDist === 0
                    ? 'รายงานครบทั้ง 22 อำเภอแล้ว'
                    : `รอรายงานอีก ${remainingDist} อำเภอ (ส่งแล้ว ${reportedDist}/${totalDist})`}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/weather')}
          className="group exec-card-light rounded-2xl px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/70 flex items-center justify-center shrink-0">
              {rainiest && rainiest.rainProb >= 40
                ? <CloudRain className="w-4 h-4 text-sky-600" />
                : <Flame className="w-4 h-4 text-amber-500" />}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-500">พื้นที่อากาศเด่นวันนี้</div>
              <div className="text-sm font-bold text-slate-800 truncate">
                {hottest && rainiest
                  ? `ฝน อ.${rainiest.name} ${rainiest.rainProb}% · ร้อน อ.${hottest.name} ${hottest.tempMax.toFixed(1)}°`
                  : 'กำลังดึงสภาพอากาศ 22 อำเภอ...'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/environment')}
          className="group exec-card-light rounded-2xl px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200/70 flex items-center justify-center shrink-0">
              <Wind className="w-4 h-4 text-teal-600" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-500">พื้นที่ค่าฝุ่น PM2.5 สูงสุด</div>
              <div className="text-sm font-bold text-slate-800 truncate">
                {highestPm
                  ? `อ.${highestPm.name} (${highestPm.pm25.toFixed(1)} µg/m³ · ${highestPm.level?.label || ''})`
                  : 'กำลังดึงข้อมูลคุณภาพอากาศ 22 อำเภอ...'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition shrink-0" />
        </button>
      </div>
    </section>
  );
}
