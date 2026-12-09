import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Search, Table } from 'lucide-react';

export default function EnvironmentDistrictTableCard({
  districts,
  selectedDistrict,
  onSelectDistrict,
  isGistda = false
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState('pm25');
  const [sortAsc, setSortAsc] = useState(false);

  const list = useMemo(() => (Array.isArray(districts) ? districts : []), [districts]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim();
    const base = q
      ? list.filter(d => d.name.includes(q) || (d.level?.label || '').includes(q))
      : list;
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
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Table className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              ตารางฐานข้อมูลคุณภาพอากาศและคำแนะนำ (22 อำเภอ)
            </h2>
            <p className="text-xs text-slate-500">
              คลิกชื่ออำเภอเพื่อดูแนวโน้มค่าฝุ่น PM2.5 รอบ 48 ชั่วโมงของอำเภอนั้น
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-72 no-print">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="ค้นหาอำเภอหรือระดับคุณภาพอากาศ..."
            className="w-full pl-10 pr-4 py-2 rounded-full text-sm bg-slate-50 border border-slate-200/80 focus:border-teal-500 focus:bg-white outline-none transition"
          />
        </div>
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
              <th className="px-4 py-3 text-right">
                <button type="button" onClick={() => toggleSort('pm25')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                  <span>PM2.5 (µg/m³)</span>
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </button>
              </th>
              {isGistda ? (
                <th className="px-4 py-3 text-right">
                  <button type="button" onClick={() => toggleSort('pm25Avg24hr')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    <span>เฉลี่ย 24 ชม. (µg/m³)</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
              ) : (
                <>
                  <th className="px-4 py-3 text-right">
                    <button type="button" onClick={() => toggleSort('pm10')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                      <span>PM10 (µg/m³)</span>
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <button type="button" onClick={() => toggleSort('usAqi')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                      <span>US AQI</span>
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </button>
                  </th>
                </>
              )}
              <th className="px-4 py-3">ระดับคุณภาพอากาศ</th>
              <th className="px-4 py-3">คำแนะนำด้านเกษตรและสุขภาพ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filtered.map((d, idx) => {
              const isSelected = d.name === selectedDistrict;
              return (
                <tr
                  key={d.id || d.name}
                  onClick={() => onSelectDistrict(d.name)}
                  className={`cursor-pointer transition ${isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50/80'}`}
                >
                  <td className="px-4 py-3 text-center text-xs font-bold text-slate-400 tabular-nums">{idx + 1}</td>
                  <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">
                    <span>อ.{d.name}</span>
                    {isSelected && (
                      <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-700">กำลังดู</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums" style={{ color: d.level?.color || '#0f172a' }}>
                    {Number.isFinite(d.pm25) ? d.pm25.toFixed(1) : '-'}
                  </td>
                  {isGistda ? (
                    <td className="px-4 py-3 text-right text-slate-700 font-semibold tabular-nums">
                      {Number.isFinite(d.pm25Avg24hr ?? d.pm25) ? (d.pm25Avg24hr ?? d.pm25).toFixed(1) : '-'}
                    </td>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-right text-slate-700 tabular-nums">{Number.isFinite(d.pm10) ? d.pm10.toFixed(1) : '-'}</td>
                      <td className="px-4 py-3 text-right text-slate-600 tabular-nums">{d.usAqi ?? '-'}</td>
                    </>
                  )}
                  <td className="px-4 py-3 whitespace-nowrap">
                    {d.level && (
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${d.level.bgCls}`}>
                        {d.level.label}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 min-w-[260px]">{d.level?.advice || '-'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
