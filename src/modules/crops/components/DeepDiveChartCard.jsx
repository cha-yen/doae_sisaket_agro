import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
import { ChevronDown, Layers } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import {
  CROP_META,
  MAPPIN_SVG,
  SPROUT_SVG,
  USERS_SVG,
  WHITE_TOOLTIP_BASE,
  formatPct
} from '../../../shared/constants/crops';

export default function DeepDiveChartCard({ data, selectedCrop, onSelectCrop, darkMode, cardCls, textColor, subTextColor, gridLineColor, isReady }) {
  const [cropDropdownOpen, setCropDropdownOpen] = useState(false);
  const cropDropdownRef = useRef(null);
  const [localCrop, setLocalCrop] = useState(selectedCrop || CROP_META[0].name);

  useEffect(() => {
    if (selectedCrop) setLocalCrop(selectedCrop);
  }, [selectedCrop]);

  useEffect(() => {
    const handleKeyDown = e => {
      if (e.key === 'Escape') {
        setCropDropdownOpen(false);
      }
    };
    const handleClickOutside = e => {
      if (cropDropdownRef.current && !cropDropdownRef.current.contains(e.target)) {
        setCropDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const currentCropMeta = useMemo(() => {
    return CROP_META.find(c => c.name === localCrop) || CROP_META[0];
  }, [localCrop]);

  const deepDive = useMemo(() => {
    if (!data?.districts) return { items: [], totalArea: 0, totalHH: 0, avgHolding: 0 };
    const items = [];
    let totalArea = 0, totalHH = 0;
    data.districts.forEach(d => {
      const cVal = d.crops[localCrop] || { hh: 0, area: 0 };
      if (cVal.area > 0 || cVal.hh > 0) {
        items.push({ name: d.name, area: cVal.area, hh: cVal.hh, holdingAvg: cVal.hh > 0 ? cVal.area / cVal.hh : 0 });
        totalArea += cVal.area; totalHH += cVal.hh;
      }
    });
    items.sort((a, b) => b.area - a.area);
    return { items, totalArea, totalHH, avgHolding: totalHH > 0 ? totalArea / totalHH : 0 };
  }, [data, localCrop]);

  const cropRankOption = useMemo(() => {
    const makeRoundedBarStyle = (val, rgbaTop, rgbaBottom) => {
      if (!val || val <= 0) return { color: 'transparent' };
      return {
        borderRadius: [6, 6, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: rgbaTop },
          { offset: 1, color: rgbaBottom }
        ])
      };
    };

    return {
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(16,185,129,0.05)' } },
        formatter: params => {
          const dName = params[0]?.name || '';
          const area = params[0]?.value || 0;
          const hh = params[1]?.value || 0;
          const areaPct = formatPct(area, deepDive.totalArea);
          const hhPct = formatPct(hh, deepDive.totalHH);
          return `<div style="font-family:'Noto Sans Thai',sans-serif;min-width:180px;">
            <div style="color:#0f172a;font-weight:700;font-size:13px;margin-bottom:6px;border-bottom:1px solid rgba(15,23,42,0.08);padding-bottom:4px;display:flex;align-items:center;">${MAPPIN_SVG}<span>อำเภอ${dName}</span></div>
            <div style="color:#059669;font-weight:800;font-size:14px;margin-bottom:3px;display:flex;align-items:center;">${SPROUT_SVG}<span>${Number(area).toLocaleString('th-TH', { maximumFractionDigits: 2 })} ไร่ <span style="font-size:11.5px;color:#64748b;font-weight:600;">(${areaPct})</span></span></div>
            <div style="color:#d97706;font-weight:800;font-size:14px;display:flex;align-items:center;">${USERS_SVG}<span>${Number(hh).toLocaleString('th-TH')} ครัวเรือน <span style="font-size:11.5px;color:#64748b;font-weight:600;">(${hhPct})</span></span></div>
          </div>`;
        }
      },
      legend: { show: false },
      grid: { left: 30, right: 16, bottom: 8, top: 18, containLabel: true },
      xAxis: {
        type: 'category',
        data: deepDive.items.map(i => i.name),
        axisLabel: { color: textColor, fontFamily: "'Noto Sans Thai', sans-serif", fontWeight: 600, interval: 0, rotate: 24, margin: 12 },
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
      series: [
        {
          id: 'deepdive-area',
          name: 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ไร่)',
          type: 'bar',
          yAxisIndex: 0,
          barMaxWidth: 14,
          barMinHeight: 12,
          barGap: '20%',
          showBackground: false,
          data: deepDive.items.map(i => {
            const v = Number(i.area.toFixed(2));
            return {
              value: v > 0 ? v : null,
              itemStyle: makeRoundedBarStyle(v, 'rgba(16, 185, 129, 0.85)', 'rgba(16, 185, 129, 0.08)')
            };
          })
        },
        {
          id: 'deepdive-hh',
          name: 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ครัวเรือน)',
          type: 'bar',
          yAxisIndex: 1,
          barMaxWidth: 14,
          barMinHeight: 12,
          barGap: '20%',
          showBackground: false,
          data: deepDive.items.map(i => {
            const v = i.hh || 0;
            return {
              value: v > 0 ? v : null,
              itemStyle: makeRoundedBarStyle(v, 'rgba(245, 158, 11, 0.85)', 'rgba(245, 158, 11, 0.08)')
            };
          })
        }
      ]
    };
  }, [deepDive, darkMode, textColor, subTextColor, gridLineColor]);

  return (
    <div id="sec-deepdive" className={`rounded-3xl p-6 ${cardCls}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <Layers className="w-6 h-6 text-emerald-500 shrink-0" />
          <div>
            <h2 className="font-heading font-bold text-base lg:text-lg">ข้อมูลพื้นที่เพาะปลูกและเกษตรกรรายอำเภอ</h2>
            <p className="text-xs opacity-60">แสดงการกระจายตัวของข้อมูลสำรวจการขึ้นทะเบียนเกษตรแยกรายอำเภอ (เรียงลำดับจากมากไปน้อย)</p>
          </div>
        </div>

        <div className="no-print relative" ref={cropDropdownRef}>
          <button
            type="button"
            onClick={() => setCropDropdownOpen(!cropDropdownOpen)}
            aria-expanded={cropDropdownOpen}
            aria-haspopup="listbox"
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-bold border outline-none focus:outline-none transition cursor-pointer bg-white shadow-[0_8px_25px_-6px_rgba(15,23,42,0.06)] ${
              darkMode
                ? cropDropdownOpen
                  ? 'border-emerald-500/40 text-emerald-400 bg-slate-800'
                  : 'border-slate-700 text-slate-200 bg-slate-800 hover:border-emerald-500/30'
                : cropDropdownOpen
                ? 'border-emerald-500/40 text-emerald-600'
                : 'border-slate-200/80 text-slate-700 hover:bg-emerald-50/60 hover:text-emerald-600 hover:border-emerald-500/30'
            }`}
          >
            <img src={currentCropMeta.icon} alt="" className="w-5 h-5 object-contain shrink-0" />
            <span>{currentCropMeta.name}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${cropDropdownOpen ? 'rotate-180 text-emerald-500' : 'text-slate-400'}`} />
          </button>

          {cropDropdownOpen && (
            <div
              role="listbox"
              aria-label="เลือกชนิดพืช"
              className={`absolute right-0 mt-2.5 w-64 rounded-2xl overflow-hidden shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border p-1.5 z-50 ${
                darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'
              }`}
            >
              <div className="max-h-76 overflow-y-auto custom-scrollbar p-0.5 pr-1.5 space-y-1">
                {CROP_META.map(c => {
                  const isSel = c.name === localCrop;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      role="option"
                      aria-selected={isSel}
                      onClick={() => {
                        setLocalCrop(c.name);
                        if (onSelectCrop) onSelectCrop(c.name);
                        setCropDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer flex items-center gap-2.5 ${
                        isSel
                          ? 'bg-emerald-500 text-white font-bold shadow-xs'
                          : darkMode
                          ? 'text-slate-200 font-semibold hover:bg-slate-800 hover:text-emerald-400'
                          : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-600'
                      }`}
                    >
                      <img src={c.icon} alt="" className="w-5 h-5 object-contain shrink-0" />
                      <span className="truncate">{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center my-4">
        <div
          className={`inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full border text-xs shadow-xs transition-colors ${
            darkMode
              ? 'bg-slate-800/80 border-slate-700/80 text-slate-200'
              : 'bg-emerald-50/40 border-emerald-100 text-slate-700'
          }`}
        >
          <img src={currentCropMeta.icon} alt="" className="w-4.5 h-4.5 object-contain shrink-0" />
          <span className="font-bold text-slate-800 dark:text-slate-100">{currentCropMeta.name}:</span>
          <span>รวม</span>
          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
            {deepDive.totalArea.toLocaleString('th-TH', { maximumFractionDigits: 2 })}
          </span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-300">ไร่</span>
          <span className="text-slate-300 dark:text-slate-600">|</span>
          <span className="font-extrabold text-amber-600 dark:text-amber-400">
            {deepDive.totalHH.toLocaleString('th-TH')}
          </span>
          <span className="font-semibold text-amber-700 dark:text-amber-300">ครัวเรือน</span>
          <span className="font-medium text-slate-500 dark:text-slate-400">
            ({deepDive.items.length} อำเภอ)
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 mb-3 text-xs font-bold">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block shrink-0 shadow-xs" />
          <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ไร่)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-500 inline-block shrink-0 shadow-xs" />
          <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ครัวเรือน)</span>
        </div>
      </div>

      <EChartBox option={cropRankOption} height="305px" isReady={isReady} />
    </div>
  );
}
