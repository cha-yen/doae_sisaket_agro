import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent, MarkLineComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';

echarts.use([BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, MarkLineComponent, SVGRenderer]);

function prefersReducedMotion() {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export default function EChartBox({ option, height = '320px', onClick, clearOnChange = false, isReady = true, entranceDuration = 1000, printClassName = 'print-chart-box' }) {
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
              const reduced = prefersReducedMotion();
              chartRef.current.clear();
              chartRef.current.setOption({
                animation: !reduced,
                animationDuration: reduced ? 0 : entranceDurationRef.current,
                animationEasing: 'cubicOut',
                animationDurationUpdate: reduced ? 0 : 600,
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
      const reduced = prefersReducedMotion();
      if (!hasAnimatedRef.current) {
        hasAnimatedRef.current = true;
        chart.clear();
        chart.setOption({
          animation: !reduced,
          animationDuration: reduced ? 0 : 1000,
          animationEasing: 'cubicOut',
          animationDurationUpdate: 600,
          animationEasingUpdate: 'cubicOut',
          ...option,
          ...(reduced ? { animationDuration: 0, animationDurationUpdate: 0 } : (entranceDuration !== 1000 ? { animationDuration: entranceDuration } : {}))
        }, true);
      } else if (clearOnChange) {
        chart.clear();
        chart.setOption({
          animation: !reduced,
          animationDuration: reduced ? 0 : 600,
          animationEasing: 'cubicOut',
          animationDurationUpdate: reduced ? 0 : 600,
          animationEasingUpdate: 'cubicOut',
          ...option
        }, true);
      } else {
        chart.setOption({
          animation: !reduced,
          animationDuration: reduced ? 0 : 600,
          animationEasing: 'cubicOut',
          animationDurationUpdate: reduced ? 0 : 600,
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
