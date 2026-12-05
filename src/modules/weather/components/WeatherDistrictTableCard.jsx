import React, { useMemo, useState } from 'react';
import { ArrowUpDown, BarChart3, Search } from 'lucide-react';
import EChartBox from '../../../shared/components/EChartBox';
import WeatherConditionIcon from '../../../shared/components/WeatherConditionIcon';
import { WHITE_TOOLTIP_BASE } from '../../../shared/constants/crops';

export default function WeatherDistrictTableCard({
  districts,
  selectedDistrict,
  onSelectDistrict,
  isReady
}) {
  const [chartMetric, setChartMetric] = useState('rainProb');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState('rainProb');
  const [sortAsc, setSortAsc] = useState(false);

  const list = useMemo(() => (Array.isArray(districts) ? districts : []), [districts]);

  const barOption = useMemo(() => {
    if (list.length === 0) return {};
    const ordered = [...list].sort((a, b) => (b[chartMetric] - a[chartMetric]) || a.name.localeCompare(b.name, 'th'));
    const unit = chartMetric === 'rainProb' ? '%' : chartMetric === 'tempMax' ? '°C' : ' มม.';
    const colorMain = chartMetric === 'rainProb' ? '#0284c7' : chartMetric === 'tempMax' ? '#f59e0b' : '#0d9488';

    return {
      animation: true,
      animationDuration: 700,
      animationEasing: 'cubicOut',
      grid: { left: 44, right: 16, top: 20, bottom: 72 },
      tooltip: {
        ...WHITE_TOOLTIP_BASE,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: params => {
          const idx = params?.[0]?.dataIndex ?? 0;
          const d = ordered[idx];
          if (!d) return '';
          return `
            <div style="font-family:'Noto Sans Thai',sans-serif;min-width:170px;">
              <div style="font-weight:700;color:#0f172a;margin-bottom:4px;">อำเภอ${d.name}</div>
              <div style="font-size:12.5px;color:#334155;">อุณหภูมิ: <strong>${d.temp.toFixed(1)}°C</strong> (สูงสุด ${d.tempMax.toFixed(1)}°C)</div>
              <div style="font-size:12.5px;color:#0284c7;">โอกาสฝน: <strong>${d.rainProb}%</strong> (${d.rainMm.toFixed(1)} มม.)</div>
              <div style="font-size:12px;color:#64748b;margin-top:2px;">${d.conditionTh}</div>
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
        splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' } },
        axisLabel: {
          color: '#64748b',
          fontFamily: "'Noto Sans Thai', sans-serif",
          fontSize: 11,
          formatter: `{value}${unit}`
        }
      },
      series: [
        {
          id: 'weather-22-bar',
          type: 'bar',
          barMaxWidth: 24,
          data: ordered.map(d => ({
            value: d[chartMetric],
            itemStyle: {
              borderRadius: [7, 7, 0, 0],
              color: d.name === selectedDistrict ? '#0f766e' : colorMain,
              opacity: d.name === selectedDistrict ? 1 : 0.82
            }
          }))
        }
      ]
    };
  }, [list, chartMetric, selectedDistrict]);

  const filteredTable = useMemo(() => {
    const q = searchTerm.trim();
    const base = q ? list.filter(d => d.name.includes(q) || d.conditionTh.includes(q)) : list;
    return [...base].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const diff = typeof av === 'string' ? av.localeCompare(bv, 'th') : (av - bv);
      return sortAsc ? diff : -diff;
    });
  }, [list, searchTerm, sortKey, sortAsc]);

  const toggleSort = key => {
    if (sortKey === key) setSortAsc(v => !v);
    else {
      setSortKey(key);
      setSortAsc(key === 'name');
    }
  };

  return (
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              เปรียบเทียบและฐานข้อมูลสภาพอากาศครบทั้ง 22 อำเภอ
            </h2>
            <p className="text-xs text-slate-500">
              คลิกชื่ออำเภอในตารางเพื่อสลับดูกราฟพยากรณ์ 24 ชม. และ 7 วันของอำเภอนั้นทันที
            </p>
          </div>
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200/70 text-xs font-bold no-print">
          <button
            type="button"
            onClick={() => setChartMetric('rainProb')}
            className={`px-3 py-1.5 rounded-full transition cursor-pointer ${chartMetric === 'rainProb' ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}
          >
            โอกาสฝน (%)
          </button>
          <button
            type="button"
            onClick={() => setChartMetric('tempMax')}
            className={`px-3 py-1.5 rounded-full transition cursor-pointer ${chartMetric === 'tempMax' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}
          >
            อุณหภูมิสูงสุด
          </button>
          <button
            type="button"
            onClick={() => setChartMetric('rainMm')}
            className={`px-3 py-1.5 rounded-full transition cursor-pointer ${chartMetric === 'rainMm' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}
          >
            ปริมาณฝน (มม.)
          </button>
        </div>
      </div>

      {list.length > 0 && <EChartBox option={barOption} height="270px" isReady={isReady} />}

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="ค้นหาอำเภอหรือสภาพอากาศ..."
              className="w-full pl-10 pr-4 py-2 rounded-full text-sm bg-slate-50 border border-slate-200/80 focus:border-sky-500 focus:bg-white outline-none transition"
            />
          </div>
          <span className="text-xs font-semibold text-slate-400">
            แสดง {filteredTable.length} จาก {list.length} อำเภอ
          </span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200/70">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs font-bold">
              <tr>
                <th className="px-4 py-3 w-12 text-center">#</th>
                <th className="px-4 py-3">
                  <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    <span>อำเภอ</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">สภาพอากาศ</th>
                <th className="px-4 py-3 text-right">
                  <button type="button" onClick={() => toggleSort('temp')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    <span>ปัจจุบัน (°C)</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button type="button" onClick={() => toggleSort('tempMax')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    <span>สูงสุด / ต่ำสุด</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button type="button" onClick={() => toggleSort('humidity')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    <span>ความชื้น</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button type="button" onClick={() => toggleSort('windKmh')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    <span>แรงลม</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button type="button" onClick={() => toggleSort('rainProb')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    <span>โอกาสฝน / ปริมาณ</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredTable.map((d, idx) => {
                const isSelected = d.name === selectedDistrict;
                return (
                  <tr
                    key={d.id || d.name}
                    onClick={() => onSelectDistrict(d.name)}
                    className={`cursor-pointer transition ${isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50/80'}`}
                  >
                    <td className="px-4 py-3 text-center text-xs font-bold text-slate-400 tabular-nums">{idx + 1}</td>
                    <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">
                      <span>อ.{d.name}</span>
                      {isSelected && (
                        <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-700">กำลังดู</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2 text-slate-700">
                        <WeatherConditionIcon category={d.category} className="w-4 h-4 shrink-0" />
                        <span>{d.conditionTh}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-800 tabular-nums">{d.temp.toFixed(1)}°</td>
                    <td className="px-4 py-3 text-right text-slate-600 tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-amber-600">{d.tempMax.toFixed(1)}°</span>
                      <span className="text-slate-300 mx-1">/</span>
                      <span className="text-teal-700">{d.tempMin.toFixed(1)}°</span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 tabular-nums">{d.humidity}%</td>
                    <td className="px-4 py-3 text-right text-slate-600 tabular-nums whitespace-nowrap">{d.windKmh.toFixed(1)} กม./ชม.</td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${d.rainProb >= 50 ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-600'}`}>
                        {d.rainProb}% · {d.rainMm.toFixed(1)} มม.
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
