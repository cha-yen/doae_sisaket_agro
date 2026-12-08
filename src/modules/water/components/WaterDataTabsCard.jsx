import React, { useMemo, useState } from 'react';
import { CloudRain, Droplets, Search, Waves } from 'lucide-react';

export default function WaterDataTabsCard({ reservoirs, waterlevels, rainfall }) {
  const [activeTab, setActiveTab] = useState('reservoirs');
  const [searchTerm, setSearchTerm] = useState('');

  const q = searchTerm.trim();

  const filteredReservoirs = useMemo(() => {
    const arr = Array.isArray(reservoirs) ? reservoirs : [];
    if (!q) return arr;
    return arr.filter(r => r.name.includes(q) || r.amphoe.includes(q) || r.status.label.includes(q));
  }, [reservoirs, q]);

  const filteredRivers = useMemo(() => {
    const arr = Array.isArray(waterlevels) ? waterlevels : [];
    if (!q) return arr;
    return arr.filter(w => w.name.includes(q) || w.amphoe.includes(q) || w.river.includes(q));
  }, [waterlevels, q]);

  const filteredRain = useMemo(() => {
    const arr = Array.isArray(rainfall) ? rainfall : [];
    if (!q) return arr;
    return arr.filter(r => r.name.includes(q) || r.amphoe.includes(q) || r.tambon.includes(q));
  }, [rainfall, q]);

  const tabs = [
    { key: 'reservoirs', label: `อ่างเก็บน้ำ (${(reservoirs || []).length})`, icon: Droplets },
    { key: 'waterlevels', label: `ระดับน้ำลำน้ำ (${(waterlevels || []).length})`, icon: Waves },
    { key: 'rainfall', label: `ฝนสะสม 24 ชม. (${(rainfall || []).length})`, icon: CloudRain }
  ];

  return (
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/70">
          {tabs.map(t => {
            const Icon = t.icon;
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                  active
                    ? 'bg-white text-sky-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72 no-print">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="ค้นหาชื่ออ่าง ลำน้ำ สถานี หรืออำเภอ..."
            className="w-full pl-10 pr-4 py-2 rounded-full text-sm bg-slate-50 border border-slate-200/80 focus:border-sky-500 focus:bg-white outline-none transition"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/70">
        {activeTab === 'reservoirs' ? (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs font-bold">
              <tr>
                <th className="px-4 py-3 w-12 text-center">#</th>
                <th className="px-4 py-3">อ่างเก็บน้ำ</th>
                <th className="px-4 py-3">อำเภอ</th>
                <th className="px-4 py-3 text-right">ปริมาณน้ำ (ล้าน ลบ.ม.)</th>
                <th className="px-4 py-3 text-right">ความจุปกติ (ล้าน ลบ.ม.)</th>
                <th className="px-4 py-3 text-right">% เก็บกัก</th>
                <th className="px-4 py-3 text-right">น้ำเข้า / ระบาย (RID)</th>
                <th className="px-4 py-3">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredReservoirs.map((r, idx) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3 text-center text-xs font-bold text-slate-400 tabular-nums">{idx + 1}</td>
                  <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">{r.name}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">อ.{r.amphoe}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-800 tabular-nums">{r.storage.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">{r.capacity.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums" style={{ color: r.status.color }}>
                    {r.percent.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-slate-600 tabular-nums whitespace-nowrap">
                    {r.inflow !== null || r.outflow !== null
                      ? `${r.inflow !== null ? r.inflow.toFixed(2) : '-'} / ${r.outflow !== null ? r.outflow.toFixed(2) : '-'}`
                      : '-'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${r.status.bgCls}`}>
                      {r.status.label}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredReservoirs.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-sm text-slate-400">
                    ไม่พบข้อมูลอ่างเก็บน้ำที่ตรงกับคำค้นหา
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : activeTab === 'waterlevels' ? (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs font-bold">
              <tr>
                <th className="px-4 py-3 w-12 text-center">#</th>
                <th className="px-4 py-3">สถานีวัดระดับน้ำ</th>
                <th className="px-4 py-3">ลำน้ำ</th>
                <th className="px-4 py-3">อำเภอ</th>
                <th className="px-4 py-3 text-right">ระดับน้ำ (ม.รทก.)</th>
                <th className="px-4 py-3 text-right">ตลิ่ง (ม.รทก.)</th>
                <th className="px-4 py-3 text-right">% ความจุลำน้ำ</th>
                <th className="px-4 py-3">สถานะ</th>
                <th className="px-4 py-3">เวลาตรวจวัด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredRivers.map((w, idx) => (
                <tr key={w.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3 text-center text-xs font-bold text-slate-400 tabular-nums">{idx + 1}</td>
                  <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">{w.name}</td>
                  <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{w.river}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">อ.{w.amphoe}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-800 tabular-nums">{w.levelMsl.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">{w.minBank.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums" style={{ color: w.status.color }}>
                    {w.percent.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${w.status.bgCls}`}>
                      {w.status.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">{w.measuredAt || '-'}</td>
                </tr>
              ))}
              {filteredRivers.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-sm text-slate-400">
                    ไม่พบข้อมูลสถานีระดับน้ำที่ตรงกับคำค้นหา
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 text-xs font-bold">
              <tr>
                <th className="px-4 py-3 w-12 text-center">#</th>
                <th className="px-4 py-3">สถานีตรวจวัดฝน</th>
                <th className="px-4 py-3">อำเภอ</th>
                <th className="px-4 py-3">ตำบล</th>
                <th className="px-4 py-3 text-right">ฝนสะสม 24 ชม. (มม.)</th>
                <th className="px-4 py-3">หน่วยงาน</th>
                <th className="px-4 py-3">เวลาตรวจวัด</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredRain.map((r, idx) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3 text-center text-xs font-bold text-slate-400 tabular-nums">{idx + 1}</td>
                  <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">{r.name}</td>
                  <td className="px-4 py-3 text-slate-700 whitespace-nowrap">อ.{r.amphoe}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">ต.{r.tambon}</td>
                  <td className={`px-4 py-3 text-right font-bold tabular-nums ${r.rain24h > 0 ? 'text-sky-700' : 'text-slate-500'}`}>
                    {r.rain24h.toFixed(1)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{r.agency}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">{r.measuredAt || '-'}</td>
                </tr>
              ))}
              {filteredRain.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                    ไม่พบข้อมูลสถานีฝนสะสม 24 ชม. (หากเพิ่งอัปเดต .env.example ให้เพิ่ม THAIWATER_RAIN_24H_API_URL ใน .env)
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
