import React, { useMemo, useState } from 'react';
import * as echarts from 'echarts/core';
import { BarChart3, PieChart as PieIcon } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import {
  CROP_META,
  GROUP_COLORS,
  GROUP_ICONS,
  SPROUT_SVG,
  USERS_SVG,
  WHITE_TOOLTIP_BASE,
  formatPct
} from '../../../shared/constants/crops';

export default function OverviewChartsGrid({ displayedCrops, currentScopeTotals, groupTotals, darkMode, cardCls, textColor, subTextColor, gridLineColor, isReady }) {
  const [donutMetric, setDonutMetric] = useState('area');
  const [donutInteracted, setDonutInteracted] = useState(false);

  const overviewBarOption = useMemo(() => {
    const makeRoundedBarStyle = (val, rgbaTop, rgbaBottom) => {
      if (!val || val <= 0) return { color: 'transparent' };
      return {
        borderRadius: [8, 8, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: rgbaTop },
          { offset: 1, color: rgbaBottom }
        ])
      };
    };

    const series = [
      {
        id: 'overview-area',
        name: 'พื้นที่เพาะปลูก (ไร่)',
        type: 'bar',
        yAxisIndex: 0,
        barMaxWidth: 18,
        barMinHeight: 16,
        barGap: '20%',
        showBackground: false,
        data: displayedCrops.map(c => {
          const v = Number((c.totalArea || 0).toFixed(2));
          return {
            value: v > 0 ? v : null,
            cropName: c.name,
            itemStyle: makeRoundedBarStyle(v, 'rgba(16, 185, 129, 0.85)', 'rgba(16, 185, 129, 0.08)')
          };
        })
      },
      {
        id: 'overview-hh',
        name: 'เกษตรกร (ครัวเรือน)',
        type: 'bar',
        yAxisIndex: 1,
        barMaxWidth: 18,
        barMinHeight: 16,
        barGap: '20%',
        showBackground: false,
        data: displayedCrops.map(c => {
          const v = c.totalHH || 0;
          return {
            value: v > 0 ? v : null,
            cropName: c.name,
            itemStyle: makeRoundedBarStyle(v, 'rgba(245, 158, 11, 0.85)', 'rgba(245, 158, 11, 0.08)')
          };
        })
      }
    ];

    return {
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(16,185,129,0.05)' } },
        formatter: params => {
          const idx = params[0]?.dataIndex ?? 0;
          const cObj = displayedCrops[idx];
          const cMeta = CROP_META.find(m => m.name === cObj?.name);
          const iconImg = cMeta?.icon ? `<img src="${cMeta.icon}" alt="" style="width:16px;height:16px;object-fit:contain;vertical-align:-2px;margin-right:6px;display:inline-block;" />` : '';
          const title = cMeta ? `${iconImg}${cObj.name}` : (cObj?.name || '');
          const areaVal = Number((cObj?.totalArea || 0).toFixed(2));
          const hhVal = cObj?.totalHH || 0;
          const areaPct = formatPct(areaVal, currentScopeTotals.area);
          const hhPct = formatPct(hhVal, currentScopeTotals.hh);
          return `<div style="font-family:'Noto Sans Thai',sans-serif;min-width:180px;">
            <div style="color:#0f172a;font-weight:700;font-size:13px;margin-bottom:6px;border-bottom:1px solid rgba(15,23,42,0.08);padding-bottom:4px;">${title}</div>
            <div style="color:#059669;font-weight:800;font-size:14px;margin-bottom:3px;display:flex;align-items:center;">${SPROUT_SVG}<span>${areaVal.toLocaleString('th-TH', { maximumFractionDigits: 2 })} ไร่ <span style="font-size:11.5px;color:#64748b;font-weight:600;">(${areaPct})</span></span></div>
            <div style="color:#d97706;font-weight:800;font-size:14px;display:flex;align-items:center;">${USERS_SVG}<span>${hhVal.toLocaleString('th-TH')} ครัวเรือน <span style="font-size:11.5px;color:#64748b;font-weight:600;">(${hhPct})</span></span></div>
          </div>`;
        }
      },
      legend: { show: false },
      grid: { left: 30, right: 16, bottom: 8, top: 18, containLabel: true },
      xAxis: {
        type: 'category',
        data: displayedCrops.map(c => CROP_META.find(m => m.name === c.name)?.short || c.name),
        axisLabel: { color: textColor, fontFamily: "'Noto Sans Thai', sans-serif", fontWeight: 600, interval: 0, rotate: 18, margin: 12 },
        axisLine: { show: false },
        axisTick: { show: false }
      },
      yAxis: [
        {
          type: 'value',
          splitNumber: 4,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: subTextColor, margin: 14, fontFamily: "'Noto Sans Thai', sans-serif", formatter: v => Number(v).toLocaleString('th-TH') },
          splitLine: { lineStyle: { color: gridLineColor, type: 'dashed' } }
        },
        {
          type: 'value',
          position: 'right',
          splitNumber: 4,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: subTextColor, margin: 14, fontFamily: "'Noto Sans Thai', sans-serif", formatter: v => Number(v).toLocaleString('th-TH') },
          splitLine: { show: false }
        }
      ],
      series
    };
  }, [displayedCrops, currentScopeTotals, darkMode, textColor, subTextColor, gridLineColor]);

  const donutEntries = useMemo(() => {
    const allEntries = Object.keys(GROUP_COLORS).map(g => ({
      name: g,
      value: Number((groupTotals[g]?.[donutMetric] || 0).toFixed(2)),
      color: GROUP_COLORS[g].main,
      icon: GROUP_ICONS[g]
    }));
    const activeEntries = allEntries.filter(e => e.value > 0);
    return activeEntries.length > 0 ? activeEntries : allEntries;
  }, [groupTotals, donutMetric]);

  const donutOption = useMemo(() => {
    const entries = donutEntries.map(e => ({
      name: e.name,
      value: e.value,
      itemStyle: { color: e.color }
    }));
    const sumVal = entries.reduce((acc, e) => acc + e.value, 0);
    return {
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'item',
        formatter: p => {
          const pctStr = formatPct(p.value, sumVal);
          const iconPath = GROUP_ICONS[p.name];
          const grpIcon = iconPath
            ? `<img src="${iconPath}" alt="" style="width:18px;height:18px;object-fit:contain;vertical-align:-3px;margin-right:7px;display:inline-block;" />`
            : '';
          const isArea = donutMetric === 'area';
          const metricSvg = isArea ? SPROUT_SVG : USERS_SVG;
          const metricColor = isArea ? '#059669' : '#d97706';
          const unitStr = isArea ? 'ไร่' : 'ครัวเรือน';
          const formattedVal = isArea
            ? Number(p.value).toLocaleString('th-TH', { maximumFractionDigits: 2 })
            : Number(p.value).toLocaleString('th-TH');

          return `<div style="font-family:'Noto Sans Thai',sans-serif;min-width:180px;">
            <div style="color:#0f172a;font-weight:700;font-size:13px;margin-bottom:6px;border-bottom:1px solid rgba(15,23,42,0.08);padding-bottom:4px;display:flex;align-items:center;">
              ${grpIcon}<span>${p.name}</span>
            </div>
            <div style="color:${metricColor};font-weight:800;font-size:14px;display:flex;align-items:center;">
              ${metricSvg}<span style="margin-left:2px;">${formattedVal} ${unitStr} <span style="font-size:11.5px;color:#64748b;font-weight:600;">(${pctStr})</span></span>
            </div>
          </div>`;
        }
      },
      legend: { show: false },
      series: [{
        id: 'donut-groups',
        type: 'pie',
        radius: ['60%', '86%'],
        center: ['50%', '48%'],
        minAngle: 14,
        animationType: 'expansion',
        animationDuration: donutInteracted ? 600 : 1000,
        animationEasing: 'cubicOut',
        animationDurationUpdate: 600,
        animationEasingUpdate: 'cubicOut',
        itemStyle: { borderRadius: 10, borderColor: darkMode ? '#0b211c' : '#fff', borderWidth: 3 },
        labelLine: { show: false },
        label: {
          show: true,
          position: 'center',
          formatter: () => `{total|${sumVal.toLocaleString('th-TH', { maximumFractionDigits: 0 })}}\n{unit|${donutMetric === 'area' ? 'ไร่รวม' : 'ครัวเรือนรวม'}}`,
          rich: {
            total: { fontSize: 24, fontWeight: 'bold', color: textColor, fontFamily: "'Noto Sans Thai', sans-serif" },
            unit: { fontSize: 13, color: subTextColor, fontFamily: "'Noto Sans Thai', sans-serif", padding: [4, 0, 0, 0] }
          }
        },
        data: entries
      }]
    };
  }, [donutEntries, donutMetric, donutInteracted, darkMode, textColor, subTextColor]);

  return (
    <div id="sec-overview" className="print-page-break grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className={`lg:col-span-8 rounded-3xl p-6 ${cardCls}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-emerald-500 shrink-0" />
            <div>
              <h2 className="font-heading font-bold text-base">เปรียบเทียบพื้นที่เพาะปลูก (ไร่) และเกษตรกร (ครัวเรือน) 12 ชนิดพืช</h2>
              <p className="text-xs opacity-55">แสดงการเปรียบเทียบพื้นที่เพาะปลูกและจำนวนครัวเรือนเกษตรกรของพืชเศรษฐกิจทั้ง 12 ชนิด</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between px-1 mb-3 text-xs font-bold">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block shrink-0 shadow-xs" />
            <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>พื้นที่เพาะปลูก (ไร่)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block shrink-0 shadow-xs" />
            <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>เกษตรกร (ครัวเรือน)</span>
          </div>
        </div>
        <EChartBox option={overviewBarOption} height="295px" isReady={isReady} />
      </div>
      <div className={`lg:col-span-4 rounded-3xl p-6 flex flex-col ${cardCls}`}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2.5">
            <PieIcon className="w-6 h-6 text-emerald-500 shrink-0" />
            <h2 className="font-heading font-bold text-base">สัดส่วน 5 กลุ่มพืช</h2>
          </div>
          <div role="group" aria-label="เลือกหน่วยสัดส่วนกลุ่มพืช" className="no-print inline-flex rounded-full p-1 bg-slate-500/8">
            <button type="button" aria-pressed={donutMetric === 'area'} onClick={() => { setDonutInteracted(true); setDonutMetric('area'); }} className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${donutMetric === 'area' ? 'bg-emerald-500 text-white shadow-xs' : 'opacity-60'}`}>ไร่</button>
            <button type="button" aria-pressed={donutMetric === 'hh'} onClick={() => { setDonutInteracted(true); setDonutMetric('hh'); }} className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${donutMetric === 'hh' ? 'bg-emerald-500 text-white shadow-xs' : 'opacity-60'}`}>ครัวเรือน</button>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-full">
            <EChartBox option={donutOption} height="285px" clearOnChange={true} isReady={isReady} printClassName="print-donut-box" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 -mt-2 print:mt-1.5 print:gap-x-3">
            {donutEntries.map(e => (
              <div key={e.name} className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: e.color }} />
                <span>{e.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
