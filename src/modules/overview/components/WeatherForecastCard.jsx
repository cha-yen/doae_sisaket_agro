import React, { useMemo } from 'react';
import * as echarts from 'echarts/core';
import { CloudRain } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import { WHITE_TOOLTIP_BASE } from '../../../shared/constants/crops';
import { WeatherConditionIcon } from './ProvinceWeatherBentoCard';

export default function WeatherForecastCard({ forecast7d, weatherLoading, isReady }) {
  const days = useMemo(() => (Array.isArray(forecast7d) ? forecast7d : []), [forecast7d]);

  const option = useMemo(() => {
    if (days.length === 0) return {};
    const labels = days.map(d => `${d.weekday} ${d.label}`);
    const maxTemps = days.map(d => d.tempMax);
    const minTemps = days.map(d => d.tempMin);
    const rainVals = days.map(d => d.rainMm);
    const maxRain = Math.max(8, ...rainVals);
    const rainAxisMax = Math.max(12, Math.ceil((maxRain * 1.25) / 4) * 4);
    const minTempBound = Math.max(0, Math.floor((Math.min(...minTemps) - 3) / 5) * 5);
    const maxTempBound = Math.ceil((Math.max(...maxTemps) + 3) / 5) * 5;

    return {
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      grid: { left: 42, right: 44, top: 28, bottom: 28 },
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'line', lineStyle: { color: '#cbd5e1', width: 1.5, type: 'dashed' } },
        formatter: params => {
          const idx = params?.[0]?.dataIndex ?? 0;
          const d = days[idx];
          if (!d) return '';
          return `
            <div style="min-width:190px;font-family:'Noto Sans Thai',sans-serif;">
              <div style="font-weight:700;color:#0f172a;margin-bottom:6px;display:flex;justify-content:space-between;gap:12px;">
                <span>วัน${d.weekday} ${d.label}</span>
                <span style="color:#0284c7;font-size:12px;">${d.conditionTh}</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:#334155;">
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>อุณหภูมิสูงสุด / ต่ำสุด</span>
                  <strong style="color:#0f172a;">${d.tempMax.toFixed(1)}° / ${d.tempMin.toFixed(1)}°C</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>ปริมาณฝนคาดการณ์</span>
                  <strong style="color:#0284c7;">${d.rainMm.toFixed(1)} มม.</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>โอกาสเกิดฝน</span>
                  <strong style="color:#0f766e;">${d.rainProb}%</strong>
                </div>
              </div>
            </div>
          `;
        }
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisTick: { show: false },
        axisLabel: {
          color: '#475569',
          fontFamily: "'Noto Sans Thai', sans-serif",
          fontSize: 11.5,
          fontWeight: 600
        }
      },
      yAxis: [
        {
          type: 'value',
          min: minTempBound,
          max: maxTempBound,
          interval: 5,
          splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
          axisLabel: {
            color: '#64748b',
            fontFamily: "'Noto Sans Thai', sans-serif",
            fontSize: 11,
            formatter: '{value}°'
          }
        },
        {
          type: 'value',
          min: 0,
          max: rainAxisMax,
          interval: rainAxisMax / 4,
          splitLine: { show: false },
          axisLabel: {
            color: '#0284c7',
            fontFamily: "'Noto Sans Thai', sans-serif",
            fontSize: 11,
            formatter: '{value} มม.'
          }
        }
      ],
      series: [
        {
          id: 'forecast-rain-bar',
          name: 'ปริมาณฝน (มม.)',
          type: 'bar',
          yAxisIndex: 1,
          barMaxWidth: 26,
          data: rainVals,
          itemStyle: {
            borderRadius: [8, 8, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(14, 165, 233, 0.72)' },
              { offset: 1, color: 'rgba(186, 230, 253, 0.28)' }
            ])
          }
        },
        {
          id: 'forecast-temp-max',
          name: 'อุณหภูมิสูงสุด (°C)',
          type: 'line',
          yAxisIndex: 0,
          smooth: 0.35,
          symbol: 'circle',
          symbolSize: 7,
          data: maxTemps,
          itemStyle: { color: '#f59e0b', borderColor: '#ffffff', borderWidth: 2 },
          lineStyle: { width: 3, color: '#f59e0b' }
        },
        {
          id: 'forecast-temp-min',
          name: 'อุณหภูมิต่ำสุด (°C)',
          type: 'line',
          yAxisIndex: 0,
          smooth: 0.35,
          symbol: 'circle',
          symbolSize: 7,
          data: minTemps,
          itemStyle: { color: '#0d9488', borderColor: '#ffffff', borderWidth: 2 },
          lineStyle: { width: 3, color: '#0d9488' }
        }
      ]
    };
  }, [days]);

  return (
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200/70 flex items-center justify-center shrink-0">
            <CloudRain className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800 leading-snug">
              พยากรณ์ฝนและอุณหภูมิ 7 วันล่วงหน้า
            </h2>
            <p className="text-xs text-slate-500">
              แนวโน้มปริมาณฝนสะสมรายวันและช่วงอุณหภูมิจังหวัดศรีสะเกษ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>สูงสุด (°C)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
            <span>ต่ำสุด (°C)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/80" />
            <span>ปริมาณฝน (มม.)</span>
          </span>
        </div>
      </div>

      {weatherLoading && days.length === 0 ? (
        <div className="h-[260px] rounded-2xl bg-slate-100 animate-pulse" />
      ) : days.length > 0 ? (
        <>
          <EChartBox option={option} height="250px" isReady={isReady} />
          <div className="grid grid-cols-7 gap-1.5 pt-1">
            {days.map(d => (
              <div
                key={d.date}
                className="rounded-2xl bg-slate-50/90 border border-slate-200/60 px-1.5 py-2.5 flex flex-col items-center text-center gap-1"
              >
                <span className="text-[11px] font-bold text-slate-600">{d.weekday}</span>
                <span className="text-[10.5px] text-slate-400">{d.label}</span>
                <WeatherConditionIcon category={d.category} className="w-4 h-4 my-0.5" />
                <div className="text-[11.5px] font-bold text-slate-800 tabular-nums">
                  {Math.round(d.tempMax)}° <span className="font-normal text-slate-400">{Math.round(d.tempMin)}°</span>
                </div>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                    d.rainProb >= 50 ? 'bg-sky-100 text-sky-700' : 'text-slate-400'
                  }`}
                >
                  {d.rainProb}%
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="h-[250px] rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center justify-center text-sm text-slate-400">
          ยังไม่มีข้อมูลพยากรณ์อากาศ 7 วัน
        </div>
      )}
    </section>
  );
}
