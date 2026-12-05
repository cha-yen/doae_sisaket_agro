import React, { useMemo } from 'react';
import * as echarts from 'echarts/core';
import { Clock } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import { WHITE_TOOLTIP_BASE } from '../../../shared/constants/crops';

export default function WeatherHourlyCard({ districtName, hourly24, isReady }) {
  const hours = useMemo(() => (Array.isArray(hourly24) ? hourly24 : []), [hourly24]);

  const option = useMemo(() => {
    if (hours.length === 0) return {};
    const labels = hours.map(h => h.hourLabel);
    const temps = hours.map(h => h.temp);
    const rainProbs = hours.map(h => h.rainProb);
    const minT = Math.max(0, Math.floor((Math.min(...temps) - 3) / 5) * 5);
    const maxT = Math.ceil((Math.max(...temps) + 3) / 5) * 5;

    return {
      animation: true,
      animationDuration: 800,
      animationEasing: 'cubicOut',
      grid: { left: 40, right: 44, top: 28, bottom: 28 },
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'line', lineStyle: { color: '#cbd5e1', width: 1.5, type: 'dashed' } },
        formatter: params => {
          const idx = params?.[0]?.dataIndex ?? 0;
          const h = hours[idx];
          if (!h) return '';
          return `
            <div style="min-width:180px;font-family:'Noto Sans Thai',sans-serif;">
              <div style="font-weight:700;color:#0f172a;margin-bottom:6px;display:flex;justify-content:space-between;gap:12px;">
                <span>เวลา ${h.hourLabel} น.</span>
                <span style="color:#0284c7;font-size:12px;">${h.conditionTh}</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:#334155;">
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>อุณหภูมิ</span>
                  <strong style="color:#d97706;">${h.temp.toFixed(1)}°C</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>โอกาสเกิดฝน</span>
                  <strong style="color:#0284c7;">${h.rainProb}%</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>ปริมาณฝน</span>
                  <strong style="color:#0f766e;">${h.rainMm.toFixed(1)} มม.</strong>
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
          color: '#64748b',
          fontFamily: "'Noto Sans Thai', sans-serif",
          fontSize: 11,
          interval: 2
        }
      },
      yAxis: [
        {
          type: 'value',
          min: minT,
          max: maxT,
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
          max: 100,
          interval: 25,
          splitLine: { show: false },
          axisLabel: {
            color: '#0284c7',
            fontFamily: "'Noto Sans Thai', sans-serif",
            fontSize: 11,
            formatter: '{value}%'
          }
        }
      ],
      series: [
        {
          id: 'hourly-rain-prob',
          name: 'โอกาสฝน (%)',
          type: 'bar',
          yAxisIndex: 1,
          barMaxWidth: 14,
          data: rainProbs,
          itemStyle: {
            borderRadius: [6, 6, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(14, 165, 233, 0.55)' },
              { offset: 1, color: 'rgba(186, 230, 253, 0.15)' }
            ])
          }
        },
        {
          id: 'hourly-temp-line',
          name: 'อุณหภูมิ (°C)',
          type: 'line',
          yAxisIndex: 0,
          smooth: 0.35,
          symbol: 'circle',
          symbolSize: 5,
          data: temps,
          itemStyle: { color: '#f59e0b', borderColor: '#ffffff', borderWidth: 1.5 },
          lineStyle: { width: 3, color: '#f59e0b' }
        }
      ]
    };
  }, [hours]);

  return (
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/70 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              พยากรณ์รายชั่วโมง 24 ชั่วโมงข้างหน้า · อ.{districtName}
            </h2>
            <p className="text-xs text-slate-500">
              แนวโน้มอุณหภูมิ (°C) และโอกาสเกิดฝน (%) รายชั่วโมงสำหรับวางแผนงานเกษตร
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>อุณหภูมิ (°C)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/75" />
            <span>โอกาสฝน (%)</span>
          </span>
        </div>
      </div>

      {hours.length > 0 ? (
        <EChartBox option={option} height="260px" isReady={isReady} />
      ) : (
        <div className="h-[260px] rounded-2xl bg-slate-50 flex items-center justify-center text-sm text-slate-400">
          ไม่มีข้อมูลพยากรณ์รายชั่วโมง
        </div>
      )}
    </section>
  );
}
