import React from 'react';
import { CloudRain, Droplets, Gauge, Waves } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';

export default function WaterKpiGrid({ summary }) {
  if (!summary) return null;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      <KpiStatCard title="ปริมาณน้ำเก็บกักรวมอ่างเก็บน้ำ" tone="sky" size="default" icon={Droplets}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.avgStoragePercent.toFixed(1)}%
          </span>
          <span className="text-sm font-semibold text-slate-400">ความจุรวม</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate tabular-nums">
          เก็บกัก {summary.totalStorageMcm.toLocaleString('th-TH', { maximumFractionDigits: 2 })} / {summary.totalCapacityMcm.toLocaleString('th-TH', { maximumFractionDigits: 2 })} ล้าน ลบ.ม.
        </div>
      </KpiStatCard>

      <KpiStatCard title="อ่างเก็บน้ำขนาดกลาง จ.ศรีสะเกษ" tone="teal" size="default" icon={Gauge}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.reservoirCount}
          </span>
          <span className="text-sm font-semibold text-slate-400">แห่ง</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          {summary.overflowCount > 0 ? `เกินความจุ (>100%) จำนวน ${summary.overflowCount} แห่ง` : 'ทุกอ่างอยู่ในเกณฑ์ควบคุมปกติ'}
        </div>
      </KpiStatCard>

      <KpiStatCard title="สถานีวัดระดับน้ำลำน้ำ" tone="emerald" size="default" icon={Waves}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.waterlevelCount}
          </span>
          <span className="text-sm font-semibold text-slate-400">สถานี</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          {summary.watchRiverCount > 0 ? `เฝ้าระวังระดับน้ำสูง ${summary.watchRiverCount} สถานี` : 'แม่น้ำมูล ห้วยสำราญ ห้วยขะยุง ปกติ'}
        </div>
      </KpiStatCard>

      <KpiStatCard title="ฝนสะสม 24 ชม. สูงสุด" tone="amber" size="default" icon={CloudRain}>
        <div className="flex items-baseline gap-2">
          <span className="font-extrabold text-3xl lg:text-[34px] text-slate-900 tabular-nums tracking-tight whitespace-nowrap">
            {summary.maxRain24hMm.toFixed(1)}
          </span>
          <span className="text-sm font-semibold text-slate-400">มม.</span>
        </div>
        <div className="text-[11.5px] font-medium text-slate-400 mt-1 truncate">
          ตรวจวัด {summary.rainStationCount} สถานี · มีฝนตก {summary.rainActiveCount} สถานี
        </div>
      </KpiStatCard>
    </section>
  );
}
