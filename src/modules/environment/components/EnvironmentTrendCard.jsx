import React, { useMemo } from 'react';
import * as echarts from 'echarts/core';
import { Activity } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import { THAI_PM25_THRESHOLD, getThaiPm25Level } from '../../../shared/utils/airQualityFormat';
import { WHITE_TOOLTIP_BASE } from '../../../shared/constants/crops';

export default function EnvironmentTrendCard({
  districtName,
  hourly48,
  districts = [],
  isGistda = false,
  isReady
}) {
  const points = useMemo(() => (Array.isArray(hourly48) ? hourly48 : []), [hourly48]);
  const topGistda = useMemo(() => {
    if (!isGistda || !Array.isArray(districts)) return [];
    return [...districts].sort((a, b) => b.pm25 - a.pm25).slice(0, 10);
  }, [isGistda, districts]);

  const gistdaOption = useMemo(() => {
    if (!isGistda || topGistda.length === 0) return {};
    const maxVal = Math.max(45, ...topGistda.map(d => Math.max(d.pm25, d.pm25Avg24hr || 0)));
    const yMax = Math.ceil((maxVal * 1.15) / 10) * 10;
    return {
      animation: true,
      animationDuration: 800,
      animationEasing: 'cubicOut',
      legend: {
        top: 0,
        right: 8,
        textStyle: { color: '#475569', fontFamily: "'Noto Sans Thai', sans-serif", fontSize: 11.5 }
      },
      grid: { left: 46, right: 20, top: 34, bottom: 48 },
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      xAxis: {
        type: 'category',
        data: topGistda.map(d => d.name),
        axisLine: { lineStyle: { color: '#e2e8f0' } },
        axisTick: { show: false },
        axisLabel: { color: '#475569', fontFamily: "'Noto Sans Thai', sans-serif", fontSize: 11, interval: 0, rotate: 22 }
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: yMax,
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        axisLabel: { color: '#64748b', fontFamily: "'Noto Sans Thai', sans-serif", fontSize: 11 }
      },
      series: [
        {
          id: 'gistda-pm25-hourly',
          name: 'PM2.5 รายชั่วโมง',
          type: 'bar',
          barMaxWidth: 16,
          data: topGistda.map(d => d.pm25),
          itemStyle: { color: '#0d9488', borderRadius: [5, 5, 0, 0] }
        },
        {
          id: 'gistda-pm25-24h',
          name: 'เฉลี่ย 24 ชม.',
          type: 'bar',
          barMaxWidth: 16,
          data: topGistda.map(d => d.pm25Avg24hr ?? d.pm25),
          itemStyle: { color: '#f59e0b', borderRadius: [5, 5, 0, 0] },
          markLine: {
            silent: true,
            symbol: ['none', 'none'],
            lineStyle: { color: '#f97316', type: 'dashed', width: 1.5 },
            label: {
              formatter: `เกณฑ์ไทย ${THAI_PM25_THRESHOLD} µg/m³`,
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
  }, [isGistda, topGistda]);

  const option = useMemo(() => {
    if (points.length === 0) return {};
    const labels = points.map(p => p.hourLabel);
    const pm25Vals = points.map(p => p.pm25);
    const maxVal = Math.max(45, ...pm25Vals);
    const yMax = Math.ceil((maxVal * 1.15) / 10) * 10;

    return {
      animation: true,
      animationDuration: 800,
      animationEasing: 'cubicOut',
      grid: { left: 46, right: 24, top: 28, bottom: 28 },
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'line', lineStyle: { color: '#cbd5e1', width: 1.5, type: 'dashed' } },
        formatter: params => {
          const idx = params?.[0]?.dataIndex ?? 0;
          const p = points[idx];
          if (!p) return '';
          const lv = getThaiPm25Level(p.pm25);
          return `
            <div style="min-width:190px;font-family:'Noto Sans Thai',sans-serif;">
              <div style="font-weight:700;color:#0f172a;margin-bottom:6px;display:flex;justify-content:space-between;gap:12px;">
                <span>${p.label} น.</span>
                <span style="color:${p.isForecast ? '#0284c7' : '#64748b'};font-size:11.5px;">${p.isForecast ? 'พยากรณ์' : 'ที่ผ่านมา'}</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:#334155;">
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>PM2.5</span>
                  <strong style="color:${lv.color};">${p.pm25.toFixed(1)} µg/m³ (${lv.label})</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>PM10</span>
                  <strong>${p.pm10.toFixed(1)} µg/m³</strong>
                </div>
                <div style="display:flex;justify-content:space-between;gap:12px;">
                  <span>US AQI</span>
                  <strong>${p.usAqi}</strong>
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
          interval: 5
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
          id: 'pm25-48h-line',
          name: 'PM2.5 (µg/m³)',
          type: 'line',
          smooth: 0.3,
          symbol: 'none',
          data: pm25Vals,
          lineStyle: { width: 3, color: '#0d9488' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(13, 148, 136, 0.25)' },
              { offset: 1, color: 'rgba(13, 148, 136, 0.02)' }
            ])
          },
          markLine: {
            silent: true,
            symbol: ['none', 'none'],
            lineStyle: { color: '#f97316', type: 'dashed', width: 1.5 },
            label: {
              formatter: `เกณฑ์ไทย ${THAI_PM25_THRESHOLD} µg/m³`,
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
  }, [points]);

  return (
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Activity className="w-6 h-6 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              {isGistda
                ? 'เปรียบเทียบ PM2.5 รายชั่วโมง vs เฉลี่ย 24 ชม. (10 อำเภอสูงสุด · GISTDA)'
                : `แนวโน้มค่าฝุ่น PM2.5 รอบ 48 ชั่วโมง · อ.${districtName}`}
            </h2>
            <p className="text-xs text-slate-500">
              {isGistda
                ? 'ข้อมูลดาวเทียม GISTDA เช็คฝุ่น เทียบเกณฑ์มาตรฐานไทย 37.5 µg/m³'
                : 'ย้อนหลัง 24 ชั่วโมงและคาดการณ์ 24 ชั่วโมงล่วงหน้า เทียบเกณฑ์มาตรฐานไทย 37.5 µg/m³'}
            </p>
          </div>
        </div>
      </div>

      {isGistda ? (
        topGistda.length > 0 ? (
          <EChartBox key="env-gistda-compare" option={gistdaOption} height="280px" isReady={isReady} />
        ) : (
          <div className="h-[280px] rounded-2xl bg-slate-50 flex items-center justify-center text-sm text-slate-400">
            ไม่มีข้อมูลเปรียบเทียบจาก GISTDA
          </div>
        )
      ) : points.length > 0 ? (
        <EChartBox key="env-openmeteo-48h" option={option} height="280px" isReady={isReady} />
      ) : (
        <div className="h-[280px] rounded-2xl bg-slate-50 flex items-center justify-center text-sm text-slate-400">
          ไม่มีข้อมูลแนวโน้ม 48 ชั่วโมง
        </div>
      )}
    </section>
  );
}
