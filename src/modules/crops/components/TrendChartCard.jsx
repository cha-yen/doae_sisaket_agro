import React, { useMemo, useState } from 'react';
import * as echarts from 'echarts/core';
import { TrendingUp } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import {
  TREND_UP_SVG_WHITE,
  TREND_DOWN_SVG_WHITE,
  CALENDAR_SVG,
  SPROUT_SVG,
  USERS_SVG,
  WHITE_TOOLTIP_BASE
} from '../../../shared/constants/crops';

export default function TrendChartCard({ data, selectedDistrict, isAll, cardCls, subTextColor, gridLineColor, isReady }) {
  const [trendMetric, setTrendMetric] = useState('all');

  const cumulativeSeries = useMemo(() => {
    const hist = data?.history || [];
    const labels = hist.map(h => h.month);
    const areaPoints = [], hhPoints = [];
    let prevArea = 0, prevHH = 0;
    hist.forEach((h, idx) => {
      const curArea = isAll ? (Number(h.area) || 0) : (Number(h.districts?.[selectedDistrict]?.area) || 0);
      const curHH = isAll ? (Number(h.hh) || 0) : (Number(h.districts?.[selectedDistrict]?.hh) || 0);
      const rawDiffArea = idx === 0 ? 0 : Number((curArea - prevArea).toFixed(2));
      const rawDiffHH = idx === 0 ? 0 : (curHH - prevHH);
      const areaTrend = (idx === 0 || rawDiffArea === 0) ? 'const' : (rawDiffArea > 0 ? 'up' : 'down');
      const hhTrend = (idx === 0 || rawDiffHH === 0) ? 'const' : (rawDiffHH > 0 ? 'up' : 'down');
      areaPoints.push({ value: curArea, diff: Math.abs(rawDiffArea), trend: areaTrend });
      hhPoints.push({ value: curHH, diff: Math.abs(rawDiffHH), trend: hhTrend });
      prevArea = curArea;
      prevHH = curHH;
    });
    return { labels, areaPoints, hhPoints };
  }, [data, selectedDistrict, isAll]);

  const cumulativeLineOption = useMemo(() => {
    const calcNiceBounds = (vals, isLowerBand = false) => {
      const nums = vals.filter(v => v > 0);
      if (nums.length === 0) return { min: 0, max: 100, interval: 20 };
      const minVal = Math.min(...nums);
      const maxVal = Math.max(...nums);
      const mag = Math.pow(10, Math.floor(Math.log10(Math.max(10, maxVal))));
      let step = mag / 2;
      if (maxVal / mag >= 3) step = mag;
      else if (maxVal / mag < 1.5) step = mag / 5;

      let min = Math.max(0, Math.floor((minVal * 0.75) / step) * step);
      let max = Math.ceil((maxVal * (isLowerBand ? 1.42 : 1.15)) / step) * step;
      if (max <= min) max = min + step * 4;
      return { min, max, interval: step };
    };

    const buildWaveCurveData = (vals, stepsPerSegment = 48) => {
      if (!vals || vals.length === 0) return [];
      if (vals.length === 1) return [[-0.35, vals[0]], [0, vals[0]], [0.35, vals[0]]];
      const pts = [];
      for (let i = 0; i < vals.length - 1; i++) {
        const y0 = vals[i];
        const y1 = vals[i + 1];
        for (let s = 0; s < stepsPerSegment; s++) {
          const t = s / stepsPerSegment;
          const u = (1 - Math.cos(Math.PI * t)) / 2;
          const wave = (1 - Math.cos(Math.PI * u)) / 2;
          pts.push([Number((i + t).toFixed(4)), Number((y0 + (y1 - y0) * wave).toFixed(2))]);
        }
      }
      pts.push([vals.length - 1, vals[vals.length - 1]]);
      return pts;
    };

    const showArea = trendMetric === 'all' || trendMetric === 'area';
    const showHH = trendMetric === 'all' || trendMetric === 'hh';
    const showPointLabels = true;
    const areaVals = cumulativeSeries.areaPoints.map(p => Number(p.value.toFixed(2)));
    const hhVals = cumulativeSeries.hhPoints.map(p => p.value);

    const areaBounds = calcNiceBounds(areaVals, false);
    const hhBounds = calcNiceBounds(hhVals, trendMetric === 'all');
    const areaSpan = (areaBounds.max - areaBounds.min) || 1;
    const hhSpan = (hhBounds.max - hhBounds.min) || 1;
    const getAreaRatio = idx => (areaVals[idx] - areaBounds.min) / areaSpan;
    const getHHRatio = idx => (hhVals[idx] - hhBounds.min) / hhSpan;
    const hasLowBottomLabel = showArea && showHH && areaVals.some((_, idx) => Math.min(getAreaRatio(idx), getHHRatio(idx)) < 0.16);

    const pillRich = {
      up: {
        width: 15,
        height: 15,
        align: 'center',
        backgroundColor: { image: TREND_UP_SVG_WHITE }
      },
      down: {
        width: 15,
        height: 15,
        align: 'center',
        backgroundColor: { image: TREND_DOWN_SVG_WHITE }
      },
      txt: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontFamily: "'Noto Sans Thai', sans-serif",
        fontSize: 12,
        padding: [0, 0, 0, 6]
      },
      txtOnly: {
        color: '#ffffff',
        fontWeight: 'bold',
        fontFamily: "'Noto Sans Thai', sans-serif",
        fontSize: 12,
        padding: [0, 0, 0, 0]
      }
    };

    const activeSeries = [];
    const hasMultipleMonths = areaVals.length >= 2;

    if (showArea) {
      if (hasMultipleMonths) {
        activeSeries.push({
          id: 'trend-area-wave',
          name: 'พื้นที่เพาะปลูก-wave',
          type: 'line',
          xAxisIndex: 1,
          yAxisIndex: 0,
          smooth: true,
          symbol: 'none',
          silent: true,
          tooltip: { show: false },
          lineStyle: { width: 4, color: '#10b981', cap: 'round', join: 'round' },
          areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(16, 185, 129, 0.28)' }, { offset: 1, color: 'rgba(16, 185, 129, 0.02)' }]) },
          data: buildWaveCurveData(areaVals)
        });
      }

      activeSeries.push({
        id: 'trend-area-pts',
        name: 'พื้นที่เพาะปลูก (ไร่)',
        type: 'line',
        xAxisIndex: 0,
        yAxisIndex: 0,
        showSymbol: true,
        symbol: 'circle',
        symbolSize: 11,
        lineStyle: { width: 0, opacity: 0 },
        itemStyle: { color: '#10b981', borderColor: '#fff', borderWidth: 3, opacity: 1 },
        emphasis: { scale: 1.25, itemStyle: { color: '#10b981', borderColor: '#fff', borderWidth: 3, opacity: 1 } },
        labelLayout: { hideOverlap: false },
        label: {
          show: showPointLabels,
          position: 'top',
          distance: 14,
          backgroundColor: '#10b981',
          borderRadius: 16,
          padding: [5, 12],
          shadowColor: 'rgba(16,185,129,0.35)',
          shadowBlur: 12,
          shadowOffsetY: 4,
          rich: pillRich,
          formatter: p => {
            const pt = cumulativeSeries.areaPoints[p.dataIndex];
            const val = Array.isArray(p.value) ? p.value[1] : p.value;
            const numStr = Number(val).toLocaleString('th-TH', { maximumFractionDigits: 0 });
            if (!pt || pt.trend === 'const') return `{txtOnly|${numStr}}`;
            return `{${pt.trend}|}{txt|${numStr}}`;
          }
        },
        data: areaVals.map((v, idx) => {
          const isHigher = !(showArea && showHH) || getAreaRatio(idx) >= getHHRatio(idx);
          return {
            value: [idx, v],
            label: {
              position: isHigher ? 'top' : 'bottom',
              distance: isHigher ? 14 : 12
            }
          };
        })
      });
    }

    if (showHH) {
      if (hasMultipleMonths) {
        activeSeries.push({
          id: 'trend-hh-wave',
          name: 'เกษตรกร-wave',
          type: 'line',
          xAxisIndex: 1,
          yAxisIndex: 1,
          smooth: true,
          symbol: 'none',
          silent: true,
          tooltip: { show: false },
          lineStyle: { width: 4, color: '#f59e0b', cap: 'round', join: 'round' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(245, 158, 11, 0.34)' },
              { offset: 1, color: 'rgba(245, 158, 11, 0.03)' }
            ])
          },
          data: buildWaveCurveData(hhVals)
        });
      }

      activeSeries.push({
        id: 'trend-hh-pts',
        name: 'เกษตรกร (ครัวเรือน)',
        type: 'line',
        xAxisIndex: 0,
        yAxisIndex: 1,
        showSymbol: true,
        symbol: 'circle',
        symbolSize: 11,
        lineStyle: { width: 0, opacity: 0 },
        itemStyle: { color: '#f59e0b', borderColor: '#fff', borderWidth: 3, opacity: 1 },
        emphasis: { scale: 1.25, itemStyle: { color: '#f59e0b', borderColor: '#fff', borderWidth: 3, opacity: 1 } },
        labelLayout: { hideOverlap: false },
        label: {
          show: showPointLabels,
          position: trendMetric === 'all' ? 'bottom' : 'top',
          distance: 14,
          backgroundColor: '#f59e0b',
          borderRadius: 16,
          padding: [5, 12],
          shadowColor: 'rgba(245,158,11,0.35)',
          shadowBlur: 12,
          shadowOffsetY: 4,
          rich: pillRich,
          formatter: p => {
            const pt = cumulativeSeries.hhPoints[p.dataIndex];
            const val = Array.isArray(p.value) ? p.value[1] : p.value;
            const numStr = Number(val).toLocaleString('th-TH', { maximumFractionDigits: 0 });
            if (!pt || pt.trend === 'const') return `{txtOnly|${numStr}}`;
            return `{${pt.trend}|}{txt|${numStr}}`;
          }
        },
        data: hhVals.map((v, idx) => {
          const isHigher = !(showArea && showHH) || getHHRatio(idx) > getAreaRatio(idx);
          return {
            value: [idx, v],
            label: {
              position: isHigher ? 'top' : 'bottom',
              distance: isHigher ? 14 : 12
            }
          };
        })
      });
    }

    const monthCount = Math.max(1, cumulativeSeries.labels.length);
    const xPad = monthCount === 1 ? 0.5 : Math.max(0.14, (monthCount - 1) * 0.14);
    const xMin = -xPad;
    const xMax = (monthCount - 1) + xPad;
    const manyMonths = cumulativeSeries.labels.length > 6;
    const shortMonthMap = {
      'มกราคม': 'ม.ค.', 'กุมภาพันธ์': 'ก.พ.', 'มีนาคม': 'มี.ค.', 'เมษายน': 'เม.ย.',
      'พฤษภาคม': 'พ.ค.', 'มิถุนายน': 'มิ.ย.', 'กรกฎาคม': 'ก.ค.', 'สิงหาคม': 'ส.ค.',
      'กันยายน': 'ก.ย.', 'ตุลาคม': 'ต.ค.', 'พฤศจิกายน': 'พ.ย.', 'ธันวาคม': 'ธ.ค.'
    };

    return {
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'line', lineStyle: { color: 'rgba(148,163,184,0.35)', width: 1.5, type: 'dashed' } },
        formatter: params => {
          const ptParam = params.find(p => p.seriesName === 'พื้นที่เพาะปลูก (ไร่)' || p.seriesName === 'เกษตรกร (ครัวเรือน)');
          if (!ptParam) return '';
          const idx = Math.round(Array.isArray(ptParam.value) ? ptParam.value[0] : ptParam.dataIndex);
          const month = cumulativeSeries.labels[idx] || '';
          const aVal = cumulativeSeries.areaPoints[idx]?.value || 0;
          const hVal = cumulativeSeries.hhPoints[idx]?.value || 0;
          let html = `<div style="font-family:'Noto Sans Thai',sans-serif;min-width:170px;"><div style="color:#0f172a;font-weight:700;font-size:13px;margin-bottom:6px;border-bottom:1px solid rgba(15,23,42,0.08);padding-bottom:4px;display:flex;align-items:center;">${CALENDAR_SVG}<span>${month}</span></div>`;
          if (showArea) {
            html += `<div style="color:#059669;font-weight:800;font-size:14px;margin-bottom:3px;display:flex;align-items:center;">${SPROUT_SVG}<span>${Number(aVal).toLocaleString('th-TH', { maximumFractionDigits: 2 })} ไร่</span></div>`;
          }
          if (showHH) {
            html += `<div style="color:#d97706;font-weight:800;font-size:14px;display:flex;align-items:center;">${USERS_SVG}<span>${Number(hVal).toLocaleString('th-TH')} ครัวเรือน</span></div>`;
          }
          return html + '</div>';
        }
      },
      legend: { show: false },
      grid: { left: 26, right: 26, top: 46, bottom: hasLowBottomLabel ? 42 : 28, containLabel: true },
      xAxis: [
        {
          type: 'value',
          min: xMin,
          max: xMax,
          interval: 1,
          splitLine: { show: false },
          axisLabel: {
            color: subTextColor,
            fontFamily: "'Noto Sans Thai', sans-serif",
            fontWeight: 700,
            margin: hasLowBottomLabel ? 36 : 14,
            hideOverlap: true,
            formatter: val => {
              const idx = Math.round(val);
              if (Math.abs(val - idx) > 0.01 || idx < 0 || idx >= cumulativeSeries.labels.length) return '';
              const raw = cumulativeSeries.labels[idx];
              if (!manyMonths) return raw;
              const [m, y] = String(raw).split(/\s+/);
              return `${shortMonthMap[m] || m} ${y ? y.slice(-2) : ''}`;
            }
          },
          axisLine: { show: false },
          axisTick: { show: false }
        },
        {
          type: 'value',
          min: xMin,
          max: xMax,
          show: false,
          axisPointer: { show: false }
        }
      ],
      yAxis: [
        {
          type: 'value',
          show: showArea,
          min: areaBounds.min,
          max: areaBounds.max,
          interval: areaBounds.interval,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: subTextColor, margin: 18, fontFamily: "'Noto Sans Thai', sans-serif", formatter: v => Number(v).toLocaleString('th-TH') },
          splitLine: { lineStyle: { color: gridLineColor, type: 'dashed' } }
        },
        {
          type: 'value',
          show: showHH,
          position: showArea ? 'right' : 'left',
          min: hhBounds.min,
          max: hhBounds.max,
          interval: hhBounds.interval,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: subTextColor, margin: 18, fontFamily: "'Noto Sans Thai', sans-serif", formatter: v => Number(v).toLocaleString('th-TH') },
          splitLine: { show: !showArea, lineStyle: { color: gridLineColor, type: 'dashed' } }
        }
      ],
      series: activeSeries
    };
  }, [cumulativeSeries, trendMetric, subTextColor, gridLineColor]);

  return (
    <div id="sec-cumulative" className={`rounded-3xl p-6 ${cardCls}`}>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2.5">
          <TrendingUp className="w-6 h-6 text-emerald-500 shrink-0" />
          <div>
            <h2 className="font-heading font-bold text-base lg:text-lg">
              แนวโน้มพื้นที่เพาะปลูกและจำนวนเกษตรกรรายเดือน ({isAll ? 'ทั้งจังหวัด 22 อำเภอ' : `อำเภอ${selectedDistrict}`})
            </h2>
            <p className="text-xs opacity-55">แสดงข้อมูลพื้นที่เพาะปลูกและจำนวนเกษตรกรตามจริงในแต่ละเดือน</p>
          </div>
        </div>
        <div className="no-print inline-flex rounded-full p-1 bg-slate-500/8">
          <button
            type="button"
            onClick={() => setTrendMetric('all')}
            className={`px-3.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${trendMetric === 'all' ? 'bg-emerald-500 text-white shadow-xs' : 'opacity-60 hover:opacity-100'}`}
          >ภาพรวม</button>
          <button
            type="button"
            onClick={() => setTrendMetric('area')}
            className={`px-3.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${trendMetric === 'area' ? 'bg-emerald-500 text-white shadow-xs' : 'opacity-60 hover:opacity-100'}`}
          >ไร่</button>
          <button
            type="button"
            onClick={() => setTrendMetric('hh')}
            className={`px-3.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${trendMetric === 'hh' ? 'bg-amber-500 text-white shadow-xs' : 'opacity-60 hover:opacity-100'}`}
          >ครัวเรือน</button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-bold mt-1 mb-3">
        {(trendMetric === 'all' || trendMetric === 'area') && (
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
            <span>พื้นที่เพาะปลูก (ไร่)</span>
          </div>
        )}
        {(trendMetric === 'all' || trendMetric === 'hh') && (
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
            <span>เกษตรกร (ครัวเรือน)</span>
          </div>
        )}
      </div>
      <EChartBox option={cumulativeLineOption} height="340px" isReady={isReady} />
    </div>
  );
}
