import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as echarts from 'echarts/core';
import { ChevronDown, Scale } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import { buildDistrictComparison, buildCropOverviewComparison } from '../utils/plantingSurvey';
import {
  CROP_META,
  MAPPIN_SVG,
  SPROUT_SVG,
  SURVEY_SVG,
  USERS_SVG,
  WHITE_TOOLTIP_BASE
} from '../../../shared/constants/crops';

export default function ComparisonChartCard({ data, selectedDistrict, isAll, importedCrops, darkMode, cardCls, textColor, subTextColor, gridLineColor, isReady }) {
  const [cmpScope, setCmpScope] = useState('ALL');
  const [cmpMetric, setCmpMetric] = useState('area');
  const [cmpInteracted, setCmpInteracted] = useState(false);
  const [cmpCropDropdownOpen, setCmpCropDropdownOpen] = useState(false);
  const cmpCropDropdownRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = e => {
      if (e.key === 'Escape') {
        setCmpCropDropdownOpen(false);
      }
    };
    const handleClickOutside = e => {
      if (cmpCropDropdownRef.current && !cmpCropDropdownRef.current.contains(e.target)) {
        setCmpCropDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const activeCmpScope = useMemo(() => {
    if (cmpScope === 'ALL') return 'ALL';
    if (importedCrops.some(c => c.name === cmpScope)) return cmpScope;
    return 'ALL';
  }, [importedCrops, cmpScope]);

  const activeCmpCropMeta = useMemo(() => {
    return CROP_META.find(c => c.name === activeCmpScope) || importedCrops[0] || CROP_META[0];
  }, [activeCmpScope, importedCrops]);

  const cmpOverviewData = useMemo(() => {
    if (importedCrops.length === 0) return null;
    return buildCropOverviewComparison(data?.districts || [], selectedDistrict, data?.plantingSurvey || {}, cmpMetric);
  }, [data, selectedDistrict, importedCrops, cmpMetric]);

  const cmpDistrictData = useMemo(() => {
    if (activeCmpScope === 'ALL' || !data?.plantingSurvey?.[activeCmpScope]) return null;
    const modeKey = cmpMetric === 'farmers' ? 'cmp_hh' : 'cmp_area';
    return buildDistrictComparison(data?.districts || [], activeCmpScope, data.plantingSurvey[activeCmpScope], modeKey);
  }, [data, activeCmpScope, cmpMetric]);

  const cmpOverviewOption = useMemo(() => {
    if (!cmpOverviewData || cmpOverviewData.items.length === 0) return null;
    const isArea = cmpMetric !== 'farmers';
    const unitLabel = isArea ? 'ไร่' : 'ครัวเรือน';
    const surveyUnit = isArea ? 'ไร่' : 'ครัวเรือน';
    const regGrad = isArea
      ? ['rgba(16, 185, 129, 0.9)', 'rgba(16, 185, 129, 0.25)']
      : ['rgba(245, 158, 11, 0.9)', 'rgba(245, 158, 11, 0.25)'];
    const regColorHex = isArea ? '#059669' : '#d97706';
    const regIcon = isArea ? SPROUT_SVG : USERS_SVG;
    const fmtVal = v => Number(v || 0).toLocaleString('th-TH', { maximumFractionDigits: isArea ? 2 : 0 });

    const makeHorizBarStyle = (val, rgbaRight, rgbaLeft) => {
      if (!val || val <= 0) return { color: 'transparent' };
      return {
        borderRadius: [0, 8, 8, 0],
        color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
          { offset: 0, color: rgbaRight },
          { offset: 1, color: rgbaLeft }
        ])
      };
    };

    return {
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(37,99,235,0.05)' } },
        formatter: params => {
          const idx = params[0]?.dataIndex ?? 0;
          const item = cmpOverviewData.items[idx];
          if (!item) return '';
          const cMeta = CROP_META.find(m => m.name === item.crop);
          const iconImg = cMeta?.icon ? `<img src="${cMeta.icon}" alt="" style="width:16px;height:16px;object-fit:contain;vertical-align:-2px;margin-right:6px;display:inline-block;" />` : '';
          const diffSign = item.diff > 0 ? '+' : '';
          const diffColor = item.diff >= 0 ? '#059669' : '#e11d48';
          const dateNote = item.asOfDate
            ? `<div style="margin-top:6px;padding-top:5px;border-top:1px dashed rgba(15,23,42,0.08);font-size:11px;color:#64748b;">ข้อมูลสำรวจการเพาะปลูก ณ ${item.asOfDate}</div>`
            : '';
          return `<div style="font-family:'Noto Sans Thai',sans-serif;min-width:240px;">
            <div style="color:#0f172a;font-weight:700;font-size:13px;margin-bottom:6px;border-bottom:1px solid rgba(15,23,42,0.08);padding-bottom:4px;">${iconImg}${item.crop}</div>
            <div style="color:${regColorHex};font-weight:800;font-size:13.5px;margin-bottom:3px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <span style="display:flex;align-items:center;font-weight:600;font-size:12px;color:#334155;">${regIcon}ขึ้นทะเบียนเกษตร</span>
              <span>${fmtVal(item.regVal)} ${unitLabel}</span>
            </div>
            <div style="color:#2563eb;font-weight:800;font-size:13.5px;margin-bottom:5px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <span style="display:flex;align-items:center;font-weight:600;font-size:12px;color:#334155;">${SURVEY_SVG}สำรวจการเพาะปลูก</span>
              <span>${fmtVal(item.surveyVal)} ${surveyUnit}</span>
            </div>
            <div style="background:#f8fafc;border-radius:10px;padding:6px 9px;font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <span style="color:#475569;font-weight:600;">ส่วนต่าง</span>
              <strong style="color:${diffColor};">${diffSign}${fmtVal(item.diff)} ${surveyUnit}</strong>
            </div>
            ${dateNote}
          </div>`;
        }
      },
      legend: { show: false },
      grid: { left: 16, right: 76, top: 14, bottom: 14, containLabel: true },
      xAxis: {
        type: 'value',
        splitNumber: 4,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: subTextColor, fontFamily: "'Noto Sans Thai', sans-serif", formatter: v => Number(v).toLocaleString('th-TH') },
        splitLine: { lineStyle: { color: gridLineColor, type: 'dashed' } }
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: cmpOverviewData.items.map(i => i.crop),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: textColor, fontFamily: "'Noto Sans Thai', sans-serif", fontWeight: 700, fontSize: 13, margin: 14 }
      },
      series: [
        {
          id: 'cmp-ov-reg',
          name: isArea ? 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ไร่)' : 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ครัวเรือน)',
          type: 'bar',
          barMaxWidth: 22,
          barMinHeight: 10,
          barGap: '24%',
          label: {
            show: true,
            position: 'right',
            distance: 8,
            fontFamily: "'Noto Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 11.5,
            color: regColorHex,
            formatter: p => {
              const item = cmpOverviewData.items[p.dataIndex];
              return item ? fmtVal(item.regVal) : '';
            }
          },
          data: cmpOverviewData.items.map(i => ({
            value: i.regVal,
            cropName: i.crop,
            itemStyle: makeHorizBarStyle(i.regVal, regGrad[0], regGrad[1])
          }))
        },
        {
          id: 'cmp-ov-survey',
          name: isArea ? 'ข้อมูลสำรวจการเพาะปลูก (ไร่)' : 'ข้อมูลสำรวจการเพาะปลูก (ครัวเรือน)',
          type: 'bar',
          barMaxWidth: 22,
          barMinHeight: 10,
          barGap: '24%',
          label: {
            show: true,
            position: 'right',
            distance: 8,
            fontFamily: "'Noto Sans Thai', sans-serif",
            fontWeight: 700,
            fontSize: 11.5,
            color: '#2563eb',
            formatter: p => {
              const item = cmpOverviewData.items[p.dataIndex];
              return item ? fmtVal(item.surveyVal) : '';
            }
          },
          data: cmpOverviewData.items.map(i => ({
            value: i.surveyVal,
            cropName: i.crop,
            itemStyle: makeHorizBarStyle(i.surveyVal, 'rgba(37, 99, 235, 0.9)', 'rgba(37, 99, 235, 0.25)')
          }))
        }
      ]
    };
  }, [cmpOverviewData, cmpMetric, data?.currentMonth, darkMode, textColor, subTextColor, gridLineColor]);

  const cmpDistrictOption = useMemo(() => {
    if (!cmpDistrictData) return null;
    const isArea = cmpMetric !== 'farmers';
    const unitLabel = isArea ? 'ไร่' : 'ครัวเรือน';
    const surveyUnit = isArea ? 'ไร่' : 'ครัวเรือน';
    const regGrad = isArea
      ? ['rgba(16, 185, 129, 0.88)', 'rgba(16, 185, 129, 0.14)']
      : ['rgba(245, 158, 11, 0.88)', 'rgba(245, 158, 11, 0.14)'];
    const regColorHex = isArea ? '#059669' : '#d97706';
    const regIcon = isArea ? SPROUT_SVG : USERS_SVG;
    const fmtVal = v => Number(v || 0).toLocaleString('th-TH', { maximumFractionDigits: isArea ? 2 : 0 });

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
        axisPointer: { type: 'shadow', shadowStyle: { color: darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(37,99,235,0.05)' } },
        formatter: params => {
          const idx = params[0]?.dataIndex ?? 0;
          const item = cmpDistrictData.items[idx];
          if (!item) return '';
          const regVal = isArea ? item.regArea : item.regHH;
          const surVal = isArea ? item.surveyArea : item.surveyFarmers;
          const diffVal = isArea ? item.diffArea : item.diffFarmers;
          const diffSign = diffVal > 0 ? '+' : '';
          const diffColor = diffVal >= 0 ? '#059669' : '#e11d48';
          const dateNote = cmpDistrictData.asOfDate
            ? `<div style="margin-top:6px;padding-top:5px;border-top:1px dashed rgba(15,23,42,0.08);font-size:11px;color:#64748b;">ข้อมูลสำรวจการเพาะปลูก ณ ${cmpDistrictData.asOfDate}</div>`
            : '';
          return `<div style="font-family:'Noto Sans Thai',sans-serif;min-width:235px;">
            <div style="color:#0f172a;font-weight:700;font-size:13px;margin-bottom:6px;border-bottom:1px solid rgba(15,23,42,0.08);padding-bottom:4px;display:flex;align-items:center;">${MAPPIN_SVG}<span>อำเภอ${item.name}</span></div>
            <div style="color:${regColorHex};font-weight:800;font-size:13.5px;margin-bottom:3px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <span style="display:flex;align-items:center;font-weight:600;font-size:12px;color:#334155;">${regIcon}ขึ้นทะเบียนเกษตร</span>
              <span>${fmtVal(regVal)} ${unitLabel}</span>
            </div>
            <div style="color:#2563eb;font-weight:800;font-size:13.5px;margin-bottom:5px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <span style="display:flex;align-items:center;font-weight:600;font-size:12px;color:#334155;">${SURVEY_SVG}สำรวจการเพาะปลูก</span>
              <span>${fmtVal(surVal)} ${surveyUnit}</span>
            </div>
            <div style="background:#f8fafc;border-radius:10px;padding:6px 9px;font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <span style="color:#475569;font-weight:600;">ส่วนต่าง</span>
              <strong style="color:${diffColor};">${diffSign}${fmtVal(diffVal)} ${surveyUnit}</strong>
            </div>
            ${dateNote}
          </div>`;
        }
      },
      legend: { show: false },
      grid: { left: 30, right: 16, bottom: 8, top: 18, containLabel: true },
      xAxis: {
        type: 'category',
        data: cmpDistrictData.items.map(i => i.name),
        axisLabel: { color: textColor, fontFamily: "'Noto Sans Thai', sans-serif", fontWeight: 600, interval: 0, rotate: 24, margin: 12 },
        axisLine: { show: false },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        splitNumber: 4,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: subTextColor, margin: 14, fontFamily: "'Noto Sans Thai', sans-serif", formatter: v => Number(v).toLocaleString('th-TH') },
        splitLine: { lineStyle: { color: gridLineColor, type: 'dashed' } }
      },
      series: [
        {
          id: 'cmp-dist-reg',
          name: isArea ? 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ไร่)' : 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ครัวเรือน)',
          type: 'bar',
          barMaxWidth: 16,
          barMinHeight: 8,
          barGap: '20%',
          showBackground: false,
          data: cmpDistrictData.items.map(i => {
            const v = isArea ? i.regArea : i.regHH;
            return {
              value: v > 0 ? v : null,
              itemStyle: makeRoundedBarStyle(v, regGrad[0], regGrad[1])
            };
          })
        },
        {
          id: 'cmp-dist-survey',
          name: isArea ? 'ข้อมูลสำรวจการเพาะปลูก (ไร่)' : 'ข้อมูลสำรวจการเพาะปลูก (ครัวเรือน)',
          type: 'bar',
          barMaxWidth: 16,
          barMinHeight: 8,
          barGap: '20%',
          showBackground: false,
          data: cmpDistrictData.items.map(i => {
            const v = isArea ? i.surveyArea : i.surveyFarmers;
            return {
              value: v > 0 ? v : null,
              itemStyle: makeRoundedBarStyle(v, 'rgba(37, 99, 235, 0.88)', 'rgba(37, 99, 235, 0.14)')
            };
          })
        }
      ]
    };
  }, [cmpDistrictData, cmpMetric, data?.currentMonth, darkMode, textColor, subTextColor, gridLineColor]);

  if (importedCrops.length === 0) return null;

  return (
    <div id="sec-comparison" className={`rounded-3xl p-6 ${cardCls}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <Scale className="w-6 h-6 text-blue-600 shrink-0" />
          <div>
            <h2 className="font-heading font-bold text-base lg:text-lg">
              เปรียบเทียบข้อมูลสำรวจการขึ้นทะเบียนเกษตร และข้อมูลสำรวจการเพาะปลูก
            </h2>
            <p className="text-xs opacity-60">
              {activeCmpScope === 'ALL'
                ? `ภาพรวมทุกพืชที่มีข้อมูลสำรวจการเพาะปลูก (${isAll ? 'ทั้งจังหวัด 22 อำเภอ' : 'อำเภอ' + selectedDistrict})`
                : 'เปรียบเทียบรายอำเภอทั้ง 22 อำเภอ (อิสระจากตัวกรองอำเภอด้านบน)'}
            </p>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <div className="relative" ref={cmpCropDropdownRef}>
            <button
              type="button"
              onClick={() => setCmpCropDropdownOpen(!cmpCropDropdownOpen)}
              aria-expanded={cmpCropDropdownOpen}
              aria-haspopup="listbox"
              className={`w-48 flex items-center justify-between gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold border outline-none focus:outline-none transition cursor-pointer bg-white shadow-[0_8px_25px_-6px_rgba(15,23,42,0.06)] ${
                darkMode
                  ? cmpCropDropdownOpen
                    ? 'border-blue-500/40 text-blue-400 bg-slate-800'
                    : 'border-slate-700 text-slate-200 bg-slate-800'
                  : cmpCropDropdownOpen
                  ? 'border-blue-500/40 text-blue-600'
                  : 'border-slate-200/80 text-slate-700 hover:bg-blue-50/60 hover:text-blue-600 hover:border-blue-500/30'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                {activeCmpScope === 'ALL' ? (
                  <img src="/icon_plant/sm/กลุ่มพืชทุกชนิด.webp" alt="" className="w-5 h-5 object-contain shrink-0" />
                ) : (
                  <img src={activeCmpCropMeta.icon} alt="" className="w-5 h-5 object-contain shrink-0" />
                )}
                <span className="truncate">
                  {activeCmpScope === 'ALL' ? 'ภาพรวมทุกพืช' : activeCmpCropMeta.name}
                </span>
              </span>
              <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${cmpCropDropdownOpen ? 'rotate-180 text-blue-500' : 'text-slate-400'}`} />
            </button>

            {cmpCropDropdownOpen && (
              <div
                role="listbox"
                aria-label="เลือกขอบเขตพืชเปรียบเทียบ"
                className={`absolute right-0 mt-2 w-60 rounded-2xl overflow-hidden shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border p-1.5 z-50 ${
                  darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'
                }`}
              >
                <div className="max-h-72 overflow-y-auto custom-scrollbar p-0.5 pr-1.5 space-y-1">
                  <button
                    type="button"
                    role="option"
                    aria-selected={activeCmpScope === 'ALL'}
                    onClick={() => {
                      setCmpInteracted(true);
                      setCmpScope('ALL');
                      setCmpCropDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer flex items-center gap-2.5 ${
                      activeCmpScope === 'ALL'
                        ? 'bg-blue-600 text-white font-bold shadow-xs'
                        : darkMode
                        ? 'text-slate-200 font-semibold hover:bg-slate-800 hover:text-blue-400'
                        : 'text-slate-700 font-semibold hover:bg-blue-50 hover:text-blue-600'
                    }`}
                  >
                    <img src="/icon_plant/sm/กลุ่มพืชทุกชนิด.webp" alt="" className="w-5 h-5 object-contain shrink-0" />
                    <span className="truncate">ภาพรวมทุกพืช</span>
                  </button>
                  <div className={`my-1 border-t ${darkMode ? 'border-slate-800' : 'border-slate-100'}`} />
                  {importedCrops.map(c => {
                    const isSel = c.name === activeCmpScope;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        role="option"
                        aria-selected={isSel}
                        onClick={() => {
                          setCmpInteracted(true);
                          setCmpScope(c.name);
                          setCmpCropDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer flex items-center gap-2.5 ${
                          isSel
                            ? 'bg-blue-600 text-white font-bold shadow-xs'
                            : darkMode
                            ? 'text-slate-200 font-semibold hover:bg-slate-800 hover:text-blue-400'
                            : 'text-slate-700 font-semibold hover:bg-blue-50 hover:text-blue-600'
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

          <div
            role="group"
            aria-label="เลือกหน่วยเปรียบเทียบ"
            className={`inline-flex items-center p-1 rounded-full border text-xs font-bold shrink-0 ${
              darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100/90 border-slate-200/80'
            }`}
          >
            <button
              type="button"
              aria-pressed={cmpMetric === 'area'}
              onClick={() => setCmpMetric('area')}
              className={`px-3.5 py-1.5 rounded-full transition cursor-pointer ${
                cmpMetric === 'area'
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : darkMode ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ไร่
            </button>
            <button
              type="button"
              aria-pressed={cmpMetric === 'farmers'}
              onClick={() => setCmpMetric('farmers')}
              className={`px-3.5 py-1.5 rounded-full transition cursor-pointer ${
                cmpMetric === 'farmers'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : darkMode ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ครัวเรือน
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center my-4">
        {activeCmpScope === 'ALL' && cmpOverviewData ? (
          <div
            className={`inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full border text-xs shadow-xs transition-colors ${
              darkMode
                ? 'bg-slate-800/80 border-blue-800/60 text-slate-200'
                : 'bg-blue-50/50 border-blue-100 text-slate-700'
            }`}
          >
            <span className="font-bold text-slate-800 dark:text-slate-100">
              รวม {cmpOverviewData.items.length} ชนิดพืช:
            </span>
            <span>ขึ้นทะเบียน</span>
            <span className={`font-extrabold ${cmpMetric === 'area' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
              {cmpOverviewData.totalReg.toLocaleString('th-TH', { maximumFractionDigits: cmpMetric === 'area' ? 2 : 0 })}
            </span>
            <span className={`font-semibold ${cmpMetric === 'area' ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}>
              {cmpMetric === 'area' ? 'ไร่' : 'ครัวเรือน'}
            </span>
            <span className="text-slate-300 dark:text-slate-600">vs</span>
            <span>สำรวจการเพาะปลูก</span>
            <span className="font-extrabold text-blue-600 dark:text-blue-400">
              {cmpOverviewData.totalSurvey.toLocaleString('th-TH', { maximumFractionDigits: cmpMetric === 'area' ? 2 : 0 })}
            </span>
            <span className="font-semibold text-blue-700 dark:text-blue-300">
              {cmpMetric === 'area' ? 'ไร่' : 'ครัวเรือน'}
            </span>
            {cmpOverviewData.items[0]?.asOfDate && (
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                · ข้อมูล ณ {cmpOverviewData.items[0].asOfDate}
              </span>
            )}
          </div>
        ) : cmpDistrictData ? (
          <div
            className={`inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full border text-xs shadow-xs transition-colors ${
              darkMode
                ? 'bg-slate-800/80 border-blue-800/60 text-slate-200'
                : 'bg-blue-50/50 border-blue-100 text-slate-700'
            }`}
          >
            <img src={activeCmpCropMeta.icon} alt="" className="w-4.5 h-4.5 object-contain shrink-0" />
            <span className="font-bold text-slate-800 dark:text-slate-100">{activeCmpCropMeta.name}:</span>
            {cmpMetric === 'area' ? (
              <>
                <span>ขึ้นทะเบียน</span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                  {cmpDistrictData.totalRegArea.toLocaleString('th-TH', { maximumFractionDigits: 2 })}
                </span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">ไร่</span>
                <span className="text-slate-300 dark:text-slate-600">vs</span>
                <span>สำรวจการเพาะปลูก</span>
                <span className="font-extrabold text-blue-600 dark:text-blue-400">
                  {cmpDistrictData.totalSurveyArea.toLocaleString('th-TH', { maximumFractionDigits: 2 })}
                </span>
                <span className="font-semibold text-blue-700 dark:text-blue-300">ไร่</span>
              </>
            ) : (
              <>
                <span>ขึ้นทะเบียน</span>
                <span className="font-extrabold text-amber-600 dark:text-amber-400">
                  {cmpDistrictData.totalRegHH.toLocaleString('th-TH')}
                </span>
                <span className="font-semibold text-amber-700 dark:text-amber-300">ครัวเรือน</span>
                <span className="text-slate-300 dark:text-slate-600">vs</span>
                <span>สำรวจการเพาะปลูก</span>
                <span className="font-extrabold text-blue-600 dark:text-blue-400">
                  {cmpDistrictData.totalSurveyFarmers.toLocaleString('th-TH')}
                </span>
                <span className="font-semibold text-blue-700 dark:text-blue-300">ครัวเรือน</span>
              </>
            )}
            {cmpDistrictData.asOfDate && (
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                · ข้อมูล ณ {cmpDistrictData.asOfDate}
              </span>
            )}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 mb-3 text-xs font-bold">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full inline-block shrink-0 shadow-xs ${cmpMetric === 'area' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>
            {cmpMetric === 'area' ? 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ไร่)' : 'ข้อมูลสำรวจการขึ้นทะเบียนเกษตร (ครัวเรือน)'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-600 inline-block shrink-0 shadow-xs" />
          <span className={darkMode ? 'text-slate-200' : 'text-slate-700'}>
            {cmpMetric === 'area' ? 'ข้อมูลสำรวจการเพาะปลูก (ไร่)' : 'ข้อมูลสำรวจการเพาะปลูก (ครัวเรือน)'}
          </span>
        </div>
      </div>

      {activeCmpScope === 'ALL' && cmpOverviewOption ? (
        <EChartBox
          key="cmp-overview"
          option={cmpOverviewOption}
          height={`${Math.max(210, Math.min(540, (cmpOverviewData?.items?.length || 1) * 76 + 90))}px`}
          entranceDuration={cmpInteracted ? 600 : 1000}
          isReady={isReady}
        />
      ) : cmpDistrictOption ? (
        <EChartBox
          key="cmp-district"
          option={cmpDistrictOption}
          height="305px"
          entranceDuration={600}
          isReady={isReady}
        />
      ) : null}
    </div>
  );
}
