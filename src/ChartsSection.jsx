import React, { useEffect, useRef, useState, useMemo, memo } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent, MarkLineComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { TrendingUp, PieChart as PieIcon, BarChart3, Layers, ArrowUpRight, Sparkles, ChevronDown, Scale } from 'lucide-react';
import { buildDistrictComparison, buildCropOverviewComparison } from './utils/plantingSurvey';

echarts.use([BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, MarkLineComponent, SVGRenderer]);
export const CROP_META = [
  { name: 'ข้าวขาวดอกมะลิ 105', short: 'ข้าวหอมมะลิ', group: 'สินค้าข้าว', icon: './icon_plant/ข้าวหอมมะลิ.png', image: './crops/jasmine-rice.jpg' },
  { name: 'หอมแดง', short: 'หอมแดง', group: 'พืชผัก', icon: './icon_plant/หอมแดง.png', image: './crops/shallot.jpg' },
  { name: 'กระเทียม', short: 'กระเทียม', group: 'พืชผัก', icon: './icon_plant/กระเทียม.png', image: './crops/garlic.jpg' },
  { name: 'พริก', short: 'พริก', group: 'พืชผัก', icon: './icon_plant/พริก.png', image: './crops/chili.jpg' },
  { name: 'ข้าวโพดเลี้ยงสัตว์', short: 'ข้าวโพด', group: 'พืชไร่', icon: './icon_plant/ข้าวโพด.png', image: './crops/maize.jpg' },
  { name: 'มันสำปะหลังโรงงาน', short: 'มันสำปะหลัง', group: 'พืชไร่', icon: './icon_plant/มันสำปะหลัง.png', image: './crops/cassava.jpg' },
  { name: 'อ้อยโรงงาน', short: 'อ้อยโรงงาน', group: 'พืชไร่', icon: './icon_plant/อ้อยโรงงาน.png', image: './crops/sugarcane.jpg' },
  { name: 'ทุเรียน', short: 'ทุเรียน', group: 'ไม้ผล', icon: './icon_plant/ทุเรียน.png', image: './crops/durian.jpg' },
  { name: 'ส้มโอ', short: 'ส้มโอ', group: 'ไม้ผล', icon: './icon_plant/ส้มโอ.png', image: './crops/pomelo.jpg' },
  { name: 'มะพร้าว', short: 'มะพร้าว', group: 'ไม้ยืนต้น', icon: './icon_plant/มะพร้าว.png', image: './crops/coconut.jpg' },
  { name: 'ยางพารา', short: 'ยางพารา', group: 'ไม้ยืนต้น', icon: './icon_plant/ยางพารา.png', image: './crops/rubber.jpg' },
  { name: 'ปาล์มน้ำมัน', short: 'ปาล์มน้ำมัน', group: 'ไม้ยืนต้น', icon: './icon_plant/ปาล์มน้ำมัน.png', image: './crops/oil-palm.jpg' }
];
export const GROUP_COLORS = {
  'สินค้าข้าว': { main: '#f59e0b', grad: ['#fbbf24', '#d97706'] },
  'พืชผัก': { main: '#10b981', grad: ['#34d399', '#059669'] },
  'พืชไร่': { main: '#f43f5e', grad: ['#fb7185', '#e11d48'] },
  'ไม้ผล': { main: '#8b5cf6', grad: ['#a78bfa', '#7c3aed'] },
  'ไม้ยืนต้น': { main: '#0284c7', grad: ['#38bdf8', '#0369a1'] }
};

export const GROUP_ICONS = {
  'สินค้าข้าว': './icon_plant/กลุ่มสินค้าข้าว.png',
  'พืชผัก': './icon_plant/กลุ่มพืชผัก.png',
  'พืชไร่': './icon_plant/กลุ่มพืชไร่.png',
  'ไม้ผล': './icon_plant/กลุ่มไม้ผล.png',
  'ไม้ยืนต้น': './icon_plant/กลุ่มไม้ยืนต้น.png'
};
const TREND_UP_SVG_WHITE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><polyline points='22 7 13.5 15.5 8.5 10.5 2 17'/><polyline points='16 7 22 7 22 13'/></svg>";
const TREND_DOWN_SVG_WHITE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><polyline points='22 17 13.5 8.5 8.5 13.5 2 7'/><polyline points='16 17 22 17 22 11'/></svg>";

const CALENDAR_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;
const SPROUT_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><path d="M7 20h10"></path><path d="M10 20c5.5-2.5.8-6.4 3-10"></path><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"></path><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"></path></svg>`;
const USERS_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`;
const MAPPIN_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle></svg>`;
const SURVEY_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><path d="M3 3v18h18"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>`;

function EChartBox({ option, height = '320px', onClick, clearOnChange = false, isReady = true, entranceDuration = 1000, printClassName = 'print-chart-box' }) {
  const ref = useRef(null);
  const chartRef = useRef(null);
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;
  const isReadyRef = useRef(isReady);
  isReadyRef.current = isReady;
  const entranceDurationRef = useRef(entranceDuration);
  entranceDurationRef.current = entranceDuration;
  const inViewRef = useRef(false);
  const hasAnimatedRef = useRef(false);
  const isPrintingRef = useRef(false);
  const lastSizeRef = useRef({ width: 0, height: 0 });
  const optionRef = useRef(option);
  optionRef.current = option;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const initRect = el.getBoundingClientRect();
    const vh = typeof window !== 'undefined' ? (window.innerHeight || document.documentElement.clientHeight || 900) : 900;
    inViewRef.current = initRect.height > 0 && initRect.bottom > -30 && initRect.top < vh + 30;
    lastSizeRef.current = { width: Math.round(initRect.width), height: Math.round(initRect.height) };

    const chart = echarts.init(el, null, { renderer: 'svg' });
    chartRef.current = chart;
    let restoreRaf = null;
    let restoreTimer = null;
    const restoreChartSize = () => {
      if (!chartRef.current || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      if (w > 0 && h > 0) {
        lastSizeRef.current = { width: w, height: h };
      }
      chartRef.current.resize({ width: 'auto', height: 'auto', animation: { duration: 0 } });
    };
    const handleBeforePrint = () => {
      isPrintingRef.current = true;
      hasAnimatedRef.current = true;
      if (!chartRef.current || !ref.current) return;
      chartRef.current.clear();
      chartRef.current.resize({ width: 'auto', height: 'auto', animation: { duration: 0 } });
      if (optionRef.current) {
        chartRef.current.setOption({ ...optionRef.current, animation: false, animationDuration: 0 }, true);
      }
    };
    const handleAfterPrint = () => {
      isPrintingRef.current = false;
      restoreChartSize();
      if (restoreRaf) cancelAnimationFrame(restoreRaf);
      restoreRaf = requestAnimationFrame(() => {
        restoreChartSize();
        restoreRaf = null;
      });
      if (restoreTimer) clearTimeout(restoreTimer);
      restoreTimer = setTimeout(() => {
        restoreChartSize();
        restoreTimer = null;
      }, 150);
    };
    const printMql = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('print') : null;
    const handlePrintMediaChange = e => {
      if (e.matches) handleBeforePrint();
      else handleAfterPrint();
    };

    const ro = new ResizeObserver(entries => {
      const entry = entries[0];
      const nextW = Math.round(entry?.contentRect?.width ?? ref.current?.clientWidth ?? 0);
      const nextH = Math.round(entry?.contentRect?.height ?? ref.current?.clientHeight ?? 0);
      if (nextW === 0 || nextH === 0) return;
      if (printMql && printMql.matches) {
        handleBeforePrint();
        return;
      }
      if (nextW === lastSizeRef.current.width && nextH === lastSizeRef.current.height) return;
      lastSizeRef.current = { width: nextW, height: nextH };
      chart.resize({ width: 'auto', height: 'auto', animation: { duration: 0 } });
    });
    ro.observe(el);

    const handleClick = params => {
      if (onClickRef.current) onClickRef.current(params);
    };
    chart.on('click', handleClick);

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    if (printMql && printMql.addEventListener) {
      printMql.addEventListener('change', handlePrintMediaChange);
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            inViewRef.current = true;
            if (isPrintingRef.current) return;
            if (chartRef.current && optionRef.current && isReadyRef.current && !hasAnimatedRef.current) {
              hasAnimatedRef.current = true;
              chartRef.current.clear();
              chartRef.current.setOption({
                animation: true,
                animationDuration: entranceDurationRef.current,
                animationEasing: 'cubicOut',
                animationDurationUpdate: 600,
                animationEasingUpdate: 'cubicOut',
                ...optionRef.current
              }, true);
            }
          } else {
            inViewRef.current = false;
          }
        });
      },
      { threshold: 0.1, rootMargin: '30px' }
    );
    observer.observe(el);

    return () => {
      if (restoreRaf) cancelAnimationFrame(restoreRaf);
      if (restoreTimer) clearTimeout(restoreTimer);
      ro.disconnect();
      observer.disconnect();
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      if (printMql && printMql.removeEventListener) {
        printMql.removeEventListener('change', handlePrintMediaChange);
      }
      chart.off('click', handleClick);
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    const el = ref.current;
    if (!chart || !option || !el || isPrintingRef.current) return;

    const curW = Math.round(el.clientWidth);
    const curH = Math.round(el.clientHeight);
    if (curW > 0 && curH > 0 && (curW !== lastSizeRef.current.width || curH !== lastSizeRef.current.height)) {
      lastSizeRef.current = { width: curW, height: curH };
      chart.resize({ width: 'auto', height: 'auto', animation: { duration: 0 } });
    }

    if (isReady && inViewRef.current) {
      if (!hasAnimatedRef.current) {
        hasAnimatedRef.current = true;
        chart.clear();
        chart.setOption({
          animation: true,
          animationDuration: 1000,
          animationEasing: 'cubicOut',
          animationDurationUpdate: 600,
          animationEasingUpdate: 'cubicOut',
          ...option,
          ...(entranceDuration !== 1000 ? { animationDuration: entranceDuration } : {})
        }, true);
      } else if (clearOnChange) {
        chart.clear();
        chart.setOption({
          animation: true,
          animationDuration: 600,
          animationEasing: 'cubicOut',
          animationDurationUpdate: 600,
          animationEasingUpdate: 'cubicOut',
          ...option
        }, true);
      } else {
        chart.setOption({
          animation: true,
          animationDuration: 600,
          animationEasing: 'cubicOut',
          animationDurationUpdate: 600,
          animationEasingUpdate: 'cubicOut',
          ...option
        }, { replaceMerge: ['series'] });
      }
    } else if (!isReady) {
      if (!inViewRef.current) {
        hasAnimatedRef.current = false;
      }
    } else {
      hasAnimatedRef.current = false;
      chart.setOption({
        animation: false,
        ...option
      }, true);
    }
  }, [option, height, clearOnChange, isReady, entranceDuration]);

  return <div ref={ref} className={printClassName} style={{ width: '100%', height }} />;
}

function formatPct(val, total) {
  if (!total || total <= 0 || !val || val <= 0) return '0.00%';
  const pct = (val / total) * 100;
  if (pct < 0.01) return '<0.01%';
  return `${pct.toFixed(2)}%`;
}

const ChartsSection = memo(function ChartsSection({ data, selectedDistrict, onSelectDistrict, selectedCrop, onSelectCrop, darkMode, isReady = true }) {
  const [donutMetric, setDonutMetric] = useState('area');
  const [donutInteracted, setDonutInteracted] = useState(false);
  const [trendMetric, setTrendMetric] = useState('all');
  const [cropDropdownOpen, setCropDropdownOpen] = useState(false);
  const cropDropdownRef = useRef(null);
  const [localCrop, setLocalCrop] = useState(selectedCrop || CROP_META[0].name);
  const [cmpScope, setCmpScope] = useState('ALL');
  const [cmpMetric, setCmpMetric] = useState('area');
  const [cmpInteracted, setCmpInteracted] = useState(false);
  const [cmpCropDropdownOpen, setCmpCropDropdownOpen] = useState(false);
  const cmpCropDropdownRef = useRef(null);

  useEffect(() => {
    if (selectedCrop) setLocalCrop(selectedCrop);
  }, [selectedCrop]);

  const importedCrops = useMemo(() => {
    const survey = data?.plantingSurvey;
    if (!survey || typeof survey !== 'object') return [];
    return CROP_META.filter(c => survey[c.name]?.districts && Object.keys(survey[c.name].districts).length > 0);
  }, [data]);

  const activeCmpScope = useMemo(() => {
    if (cmpScope === 'ALL') return 'ALL';
    if (importedCrops.some(c => c.name === cmpScope)) return cmpScope;
    return 'ALL';
  }, [importedCrops, cmpScope]);

  const activeCmpCropMeta = useMemo(() => {
    return CROP_META.find(c => c.name === activeCmpScope) || importedCrops[0] || CROP_META[0];
  }, [activeCmpScope, importedCrops]);

  useEffect(() => {
    const handleClickOutside = e => {
      if (cropDropdownRef.current && !cropDropdownRef.current.contains(e.target)) {
        setCropDropdownOpen(false);
      }
      if (cmpCropDropdownRef.current && !cmpCropDropdownRef.current.contains(e.target)) {
        setCmpCropDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentCropMeta = useMemo(() => {
    return CROP_META.find(c => c.name === localCrop) || CROP_META[0];
  }, [localCrop]);

  const isAll = selectedDistrict === 'ALL';
  const textColor = darkMode ? '#e2e8f0' : '#1e293b';
  const subTextColor = darkMode ? '#94a3b8' : '#94a3b8';
  const gridLineColor = darkMode ? 'rgba(148,163,184,0.12)' : 'rgba(226,232,240,0.8)';
  const cardCls = darkMode ? 'exec-card-dark text-slate-100 card-lift' : 'exec-card-light text-slate-800 card-lift border border-slate-200/60';

  const { cropTotals, groupTotals } = useMemo(() => {
    if (!data) return { cropTotals: [], groupTotals: {} };
    if (isAll) return { cropTotals: data.cropTotals, groupTotals: data.groupTotals };
    const dObj = data.districts.find(d => d.name === selectedDistrict);
    if (!dObj) return { cropTotals: data.cropTotals, groupTotals: data.groupTotals };
    const cTotals = CROP_META.map(c => {
      const val = dObj.crops[c.name] || { hh: 0, area: 0 };
      return { name: c.name, group: c.group, totalArea: val.area, totalHH: val.hh };
    });
    const gTotals = {};
    cTotals.forEach(c => {
      if (!gTotals[c.group]) gTotals[c.group] = { area: 0, hh: 0 };
      gTotals[c.group].area += c.totalArea;
      gTotals[c.group].hh += c.totalHH;
    });
    return { cropTotals: cTotals, groupTotals: gTotals };
  }, [data, selectedDistrict, isAll]);

  const currentScopeTotals = useMemo(() => {
    if (!cropTotals || cropTotals.length === 0) return { area: 0, hh: 0 };
    const area = cropTotals.reduce((sum, c) => sum + (c.totalArea || 0), 0);
    const hh = cropTotals.reduce((sum, c) => sum + (c.totalHH || 0), 0);
    return { area, hh };
  }, [cropTotals]);

  const displayedCrops = useMemo(() => {
    const active = cropTotals.filter(c => (c.totalArea > 0 || c.totalHH > 0));
    return active.length > 0 ? active : cropTotals;
  }, [cropTotals]);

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

  const cmpOverviewData = useMemo(() => {
    if (importedCrops.length === 0) return null;
    return buildCropOverviewComparison(data?.districts || [], selectedDistrict, data?.plantingSurvey || {}, cmpMetric);
  }, [data, selectedDistrict, importedCrops, cmpMetric]);

  const cmpDistrictData = useMemo(() => {
    if (activeCmpScope === 'ALL' || !data?.plantingSurvey?.[activeCmpScope]) return null;
    const modeKey = cmpMetric === 'farmers' ? 'cmp_hh' : 'cmp_area';
    return buildDistrictComparison(data?.districts || [], activeCmpScope, data.plantingSurvey[activeCmpScope], modeKey);
  }, [data, activeCmpScope, cmpMetric]);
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
  const whiteTooltipBase = {
    confine: true,
    backgroundColor: 'rgba(255, 255, 255, 0.97)',
    borderColor: 'rgba(226, 232, 240, 0.95)',
    borderWidth: 1,
    borderRadius: 18,
    padding: [12, 16],
    textStyle: { color: '#0f172a', fontFamily: "'Noto Sans Thai', sans-serif" },
    extraCssText: 'box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.12), 0 4px 10px -2px rgba(15, 23, 42, 0.05); backdrop-filter: blur(8px);'
  };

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
        ...whiteTooltipBase,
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
        ...whiteTooltipBase,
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
        ...whiteTooltipBase,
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
        ...whiteTooltipBase,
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
        ...whiteTooltipBase,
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
        ...whiteTooltipBase,
        trigger: 'axis',
        axisPointer: { type: 'line', snap: true, lineStyle: { color: 'rgba(16,185,129,0.35)', width: 2, type: 'dashed' } },
        formatter: params => {
          const anchorParam = params.find(p => !String(p.seriesName).endsWith('-wave')) || params[0];
          const idx = anchorParam?.dataIndex ?? 0;
          const mLabel = cumulativeSeries.labels[idx] || '';
          const aPt = cumulativeSeries.areaPoints[idx] || { value: 0, diff: 0, trend: 'const' };
          const hPt = cumulativeSeries.hhPoints[idx] || { value: 0, diff: 0, trend: 'const' };
          const aSign = aPt.trend === 'up' ? '+ ' : '- ';
          const hSign = hPt.trend === 'up' ? '+ ' : '- ';
          const aDiffHtml = aPt.trend === 'const'
            ? ''
            : ` <span style="font-size:12.5px;opacity:0.9;font-weight:700;margin-left:4px;">(${aSign}${Number(aPt.diff).toLocaleString('th-TH', { maximumFractionDigits: 2 })})</span>`;
          const hDiffHtml = hPt.trend === 'const'
            ? ''
            : ` <span style="font-size:12.5px;opacity:0.9;font-weight:700;margin-left:4px;">(${hSign}${Number(hPt.diff).toLocaleString('th-TH')})</span>`;
          return `<div style="font-family:'Noto Sans Thai',sans-serif;min-width:190px;">
            <div style="color:#0f172a;font-weight:700;font-size:13px;margin-bottom:6px;border-bottom:1px solid rgba(15,23,42,0.08);padding-bottom:4px;display:flex;align-items:center;">${CALENDAR_SVG}<span>${mLabel}</span></div>
            ${showArea ? `<div style="color:#059669;font-weight:800;font-size:14.5px;margin-bottom:3px;display:flex;align-items:center;">${SPROUT_SVG}<span>${Number(aPt.value).toLocaleString('th-TH', { maximumFractionDigits: 2 })} ไร่${aDiffHtml}</span></div>` : ''}
            ${showHH ? `<div style="color:#d97706;font-weight:800;font-size:14.5px;display:flex;align-items:center;">${USERS_SVG}<span>${Number(hPt.value).toLocaleString('th-TH')} ครัวเรือน${hDiffHtml}</span></div>` : ''}
          </div>`;
        }
      },
      legend: { show: false },
      grid: { left: 24, right: 24, bottom: hasLowBottomLabel ? 54 : 44, top: 40, containLabel: true },
      xAxis: [
        {
          type: 'value',
          min: xMin,
          max: xMax,
          minInterval: 1,
          maxInterval: 1,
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
    <div className="space-y-6">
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
            <div className="no-print inline-flex rounded-full p-1 bg-slate-500/8">
              <button onClick={() => { setDonutInteracted(true); setDonutMetric('area'); }} className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${donutMetric === 'area' ? 'bg-emerald-500 text-white shadow-xs' : 'opacity-60'}`}>ไร่</button>
              <button onClick={() => { setDonutInteracted(true); setDonutMetric('hh'); }} className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${donutMetric === 'hh' ? 'bg-emerald-500 text-white shadow-xs' : 'opacity-60'}`}>ครัวเรือน</button>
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

      {importedCrops.length > 0 && (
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
                      <Layers className="w-4 h-4 text-blue-600 shrink-0" />
                    ) : (
                      <img src={activeCmpCropMeta.icon} alt="" className="w-4.5 h-4.5 object-contain shrink-0" />
                    )}
                    <span className="truncate">
                      {activeCmpScope === 'ALL' ? 'ภาพรวมทุกพืช' : activeCmpCropMeta.name}
                    </span>
                  </span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform duration-200 ${cmpCropDropdownOpen ? 'rotate-180 text-blue-500' : 'text-slate-400'}`} />
                </button>

                {cmpCropDropdownOpen && (
                  <div
                    className={`absolute right-0 mt-2 w-60 rounded-2xl overflow-hidden shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border p-1.5 z-50 ${
                      darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'
                    }`}
                  >
                    <div className="max-h-72 overflow-y-auto custom-scrollbar p-0.5 space-y-1">
                      <button
                        type="button"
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
                        <Layers className={`w-4.5 h-4.5 shrink-0 ${activeCmpScope === 'ALL' ? 'text-white' : 'text-blue-600'}`} />
                        <span className="truncate">ภาพรวมทุกพืช</span>
                      </button>
                      <div className={`my-1 border-t ${darkMode ? 'border-slate-800' : 'border-slate-100'}`} />
                      {importedCrops.map(c => {
                        const isSel = c.name === activeCmpScope;
                        return (
                          <button
                            key={c.name}
                            type="button"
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
                className={`inline-flex items-center p-1 rounded-full border text-xs font-bold shrink-0 ${
                  darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-100/90 border-slate-200/80'
                }`}
              >
                <button
                  type="button"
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
      )}
    </div>
  );
});
export default ChartsSection;
