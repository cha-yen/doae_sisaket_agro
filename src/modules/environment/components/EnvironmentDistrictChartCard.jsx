import React, { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import { THAI_PM25_THRESHOLD } from '../../../shared/utils/airQualityFormat';
import { WHITE_TOOLTIP_BASE } from '../../../shared/constants/crops';

const LEVEL_LEGEND = [
  { label: 'ดีมาก (≤15)', color: '#0284c7' },
  { label: 'ดี (15.1–25)', color: '#10b981' },
  { label: 'ปานกลาง (25.1–37.5)', color: '#f59e0b' },
  { label: 'เริ่มมีผลกระทบ (37.6–75)', color: '#f97316' },
  { label: 'มีผลกระทบ (>75)', color: '#e11d48' }
];

export default function EnvironmentDistrictChartCard({ districts, selectedDistrict, isReady }) {
  const ordered = useMemo(() => {
    return [...(Array.isArray(districts) ? districts : [])].sort(
      (a, b) => (b.pm25 - a.pm25) || a.name.localeCompare(b.name, 'th')
    );
  }, [districts]);

  const option = useMemo(() => {
    if (ordered.length === 0) return {};
    const maxVal = Math.max(45, ...ordered.map(d => d.pm25));
    const yMax = Math.ceil((maxVal * 1.15) / 10) * 10;

    return {
      animation: true,
      animationDuration: 700,
      animationEasing: 'cubicOut',
      grid: { left: 46, right: 18, top: 28, bottom: 72 },
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: params => {
          const idx = params?.[0]?.dataIndex ?? 0;
          const d = ordered[idx];
          if (!d) return '';
          const pm25Txt = Number.isFinite(d.pm25) ? d.pm25.toFixed(1) : '-';
          const subLine = Number.isFinite(d.pm10)
            ? `PM10: ${d.pm10.toFixed(1)} µg/m³ · US AQI: ${d.usAqi ?? '-'}`
            : `เฉลี่ย 24 ชม.: ${Number.isFinite(d.pm25Avg24hr) ? d.pm25Avg24hr.toFixed(1) : pm25Txt} µg/m³ (GISTDA)`;
          return `
            <div style="font-family:'Noto Sans Thai',sans-serif;min-width:185px;">
              <div style="font-weight:700;color:#0f172a;margin-bottom:4px;">อำเภอ${d.name}</div>
              <div style="font-size:12.5px;color:${d.level?.color || '#0f172a'};font-weight:700;">PM2.5: ${pm25Txt} µg/m³ (${d.level?.label || ''})</div>
              <div style="font-size:12px;color:#475569;margin-top:2px;">${subLine}</div>
            </div>
          `;
        }
      },
      xAxis: {
        type: 'category',
        data: ordered.map(d => d.name),
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisTick: { show: false },
        axisLabel: {
          color: '#475569',
          fontFamily: "'Noto Sans Thai', sans-serif",
          fontSize: 11,
          rotate: 35,
          interval: 0
        }
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: yMax,
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        axisLabel: {
          color: '#64748b',
          fontFamily: "'Noto Sans Thai', sans-serif",
          fontSize: 11
        }
      },
      series: [
        {
          id: 'pm25-22-bar',
          type: 'bar',
          barMaxWidth: 24,
          data: ordered.map(d => ({
            value: d.pm25,
            itemStyle: {
              borderRadius: [7, 7, 0, 0],
              color: d.level?.color || '#10b981',
              borderColor: d.name === selectedDistrict ? '#0f172a' : 'transparent',
              borderWidth: d.name === selectedDistrict ? 2 : 0
            }
          })),
          markLine: {
            silent: true,
            symbol: ['none', 'none'],
            lineStyle: { color: '#f97316', type: 'dashed', width: 1.5 },
            label: {
              formatter: `37.5 µg/m³`,
              color: '#c2410c',
              fontFamily: "'Noto Sans Thai', sans-serif",
              fontSize: 11,
              fontWeight: 700,
              position: 'insideEndTop'
            },
            data: [{ yAxis: THAI_PM25_THRESHOLD }]
          }
        }
      ]
    };
  }, [ordered, selectedDistrict]);

  return (
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <BarChart3 className="w-6 h-6 text-sky-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              เปรียบเทียบค่าฝุ่น PM2.5 ทั้ง 22 อำเภอ
            </h2>
            <p className="text-xs text-slate-500">
              เรียงลำดับจากค่าฝุ่นสูงสุดไปต่ำสุด ระบายสีตามเกณฑ์มาตรฐานกรมควบคุมมลพิษไทย
            </p>
          </div>
        </div>
      </div>

      {ordered.length > 0 && <EChartBox option={option} height="280px" isReady={isReady} />}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 pt-1">
        {LEVEL_LEGEND.map(item => (
          <span key={item.label} className="inline-flex items-center gap-1.5 font-medium">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
            <span>{item.label}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
