import React, { useMemo } from 'react';
import { BarChart3, Waves } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import { WHITE_TOOLTIP_BASE } from '../../../shared/constants/crops';

export default function WaterChartsGrid({ reservoirs, waterlevels, isReady }) {
  const topReservoirs = useMemo(
    () => (Array.isArray(reservoirs) ? reservoirs.slice(0, 12) : []),
    [reservoirs]
  );

  const rivers = useMemo(
    () => (Array.isArray(waterlevels) ? waterlevels : []),
    [waterlevels]
  );

  const damOption = useMemo(() => {
    if (topReservoirs.length === 0) return {};
    const reversed = [...topReservoirs].reverse();
    return {
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      grid: { left: 148, right: 54, top: 14, bottom: 24 },
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: params => {
          const idx = params?.[0]?.dataIndex ?? 0;
          const r = reversed[idx];
          if (!r) return '';
          return `
            <div style="font-family:'Noto Sans Thai',sans-serif;min-width:190px;">
              <div style="font-weight:700;color:#0f172a;margin-bottom:4px;">${r.name}</div>
              <div style="font-size:12px;color:#64748b;margin-bottom:6px;">อ.${r.amphoe} · ${r.agency}</div>
              <div style="font-size:12.5px;color:#334155;display:flex;flex-direction:column;gap:3px;">
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>ปริมาณน้ำเก็บกัก</span>
                  <strong style="color:${r.status.color};">${r.percent.toFixed(1)}%</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>ปริมาตร / ความจุ</span>
                  <strong>${r.storage.toFixed(2)} / ${r.capacity.toFixed(2)} ล.ลบ.ม.</strong>
                </div>
              </div>
            </div>
          `;
        }
      },
      xAxis: {
        type: 'value',
        max: val => Math.max(110, Math.ceil((val.max + 10) / 10) * 10),
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        axisLabel: { color: '#64748b', fontFamily: "'Noto Sans Thai', sans-serif", fontSize: 11, formatter: '{value}%' }
      },
      yAxis: {
        type: 'category',
        data: reversed.map(r => r.name.replace(/^อ่างเก็บน้ำ/, '')),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#334155', fontFamily: "'Noto Sans Thai', sans-serif", fontSize: 11.5, fontWeight: 600 }
      },
      series: [
        {
          id: 'sisaket-reservoirs-bar',
          type: 'bar',
          barMaxWidth: 16,
          data: reversed.map(r => ({
            value: r.percent,
            itemStyle: { color: r.status.color, borderRadius: [0, 6, 6, 0] }
          })),
          label: {
            show: true,
            position: 'right',
            color: '#334155',
            fontFamily: "'Noto Sans Thai', sans-serif",
            fontSize: 11,
            fontWeight: 700,
            formatter: ({ value }) => `${Number(value).toFixed(1)}%`
          }
        }
      ]
    };
  }, [topReservoirs]);

  const riverOption = useMemo(() => {
    if (rivers.length === 0) return {};
    return {
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      grid: { left: 44, right: 20, top: 28, bottom: 56 },
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: params => {
          const idx = params?.[0]?.dataIndex ?? 0;
          const w = rivers[idx];
          if (!w) return '';
          return `
            <div style="font-family:'Noto Sans Thai',sans-serif;min-width:190px;">
              <div style="font-weight:700;color:#0f172a;margin-bottom:4px;">${w.name} (${w.river})</div>
              <div style="font-size:12px;color:#64748b;margin-bottom:6px;">อ.${w.amphoe} · ${w.measuredAt || '-'}</div>
              <div style="font-size:12.5px;color:#334155;display:flex;flex-direction:column;gap:3px;">
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>ระดับน้ำเทียบตลิ่ง</span>
                  <strong style="color:${w.status.color};">${w.percent.toFixed(1)}% (${w.status.label})</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>ระดับน้ำ / ตลิ่ง (ม.รทก.)</span>
                  <strong>${w.levelMsl.toFixed(2)} / ${w.minBank.toFixed(2)}</strong>
                </div>
              </div>
            </div>
          `;
        }
      },
      xAxis: {
        type: 'category',
        data: rivers.map(w => w.name),
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisTick: { show: false },
        axisLabel: {
          color: '#334155',
          fontFamily: "'Noto Sans Thai', sans-serif",
          fontSize: 11,
          interval: 0,
          rotate: 22
        }
      },
      yAxis: {
        type: 'value',
        max: 100,
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        axisLabel: { color: '#64748b', fontFamily: "'Noto Sans Thai', sans-serif", fontSize: 11, formatter: '{value}%' }
      },
      series: [
        {
          id: 'sisaket-waterlevel-bar',
          type: 'bar',
          barMaxWidth: 34,
          data: rivers.map(w => ({
            value: w.percent,
            itemStyle: { color: w.status.color, borderRadius: [8, 8, 0, 0] }
          })),
          label: {
            show: true,
            position: 'top',
            color: '#334155',
            fontFamily: "'Noto Sans Thai', sans-serif",
            fontSize: 11,
            fontWeight: 700,
            formatter: ({ value }) => `${Number(value).toFixed(1)}%`
          }
        }
      ]
    };
  }, [rivers]);

  return (
    <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="exec-card-light rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex items-start gap-3">
          <BarChart3 className="w-6 h-6 text-sky-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              อ่างเก็บน้ำปริมาณน้ำสูงสุด 12 อันดับแรก
            </h2>
            <p className="text-xs text-slate-500">
              สัดส่วนปริมาณน้ำเก็บกักเทียบความจุเก็บกักปกติ (%) · ข้อมูลรายวัน สสน. & กรมชลประทาน
            </p>
          </div>
        </div>
        {topReservoirs.length > 0 ? (
          <EChartBox option={damOption} height="330px" isReady={isReady} />
        ) : (
          <div className="h-[330px] rounded-2xl bg-slate-50 flex items-center justify-center text-sm text-slate-400">
            ยังไม่มีข้อมูลอ่างเก็บน้ำ (ตรวจสอบ THAIWATER_DAM_API_URL ใน .env)
          </div>
        )}
      </div>

      <div className="exec-card-light rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex items-start gap-3">
          <Waves className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              ระดับน้ำลำน้ำสำคัญรายสถานี (เทียบระดับตลิ่ง)
            </h2>
            <p className="text-xs text-slate-500">
              สถานีโทรมาตรวัดระดับน้ำในลุ่มน้ำมูล ห้วยสำราญ และห้วยขะยุง จังหวัดศรีสะเกษ
            </p>
          </div>
        </div>
        {rivers.length > 0 ? (
          <EChartBox option={riverOption} height="330px" isReady={isReady} />
        ) : (
          <div className="h-[330px] rounded-2xl bg-slate-50 flex items-center justify-center text-sm text-slate-400">
            ยังไม่มีข้อมูลสถานีระดับน้ำ (ตรวจสอบ THAIWATER_WATERLEVEL_API_URL ใน .env)
          </div>
        )}
      </div>
    </section>
  );
}
