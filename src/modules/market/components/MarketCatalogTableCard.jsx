import React, { useMemo, useState } from 'react';
import { Database, ExternalLink, Search } from 'lucide-react';

export default function MarketCatalogTableCard({ catalog }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [onlySisaket, setOnlySisaket] = useState(false);

  const list = useMemo(() => (Array.isArray(catalog) ? catalog : []), [catalog]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim();
    return list.filter(item => {
      if (onlySisaket && !item.isSisaketCrop) return false;
      if (!q) return true;
      return item.title.includes(q) || item.org.includes(q);
    });
  }, [list, searchTerm, onlySisaket]);

  return (
    <section className="exec-card-light rounded-3xl p-6 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Database className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              คลังบัญชีชุดข้อมูลราคาสินค้าเกษตร (สำนักงานเศรษฐกิจการเกษตร)
            </h2>
            <p className="text-xs text-slate-500">
              แสดงรายการชุดข้อมูลเปิดทั้งหมดจาก OAE Open Data Catalog พร้อมลิงก์เข้าถึงไฟล์ข้อมูลต้นทางจริง
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto no-print">
          <div className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200/70 text-xs font-bold">
            <button
              type="button"
              onClick={() => setOnlySisaket(true)}
              className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                onlySisaket ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              สินค้าที่เกี่ยวข้องกับพืชศรีสะเกษ
            </button>
            <button
              type="button"
              onClick={() => setOnlySisaket(false)}
              className={`px-3 py-1.5 rounded-full transition cursor-pointer ${
                !onlySisaket ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ทั้งหมด ({list.length})
            </button>
          </div>

          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="ค้นหาชื่อสินค้าเกษตร..."
              className="w-full pl-10 pr-4 py-2 rounded-full text-sm bg-slate-50 border border-slate-200/80 focus:border-emerald-500 focus:bg-white outline-none transition"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/70">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 text-xs font-bold">
            <tr>
              <th className="px-4 py-3 w-12 text-center">#</th>
              <th className="px-4 py-3">ชื่อชุดข้อมูลราคาสินค้าเกษตร</th>
              <th className="px-4 py-3">หน่วยงานเจ้าของข้อมูล</th>
              <th className="px-4 py-3">รูปแบบไฟล์</th>
              <th className="px-4 py-3 whitespace-nowrap">ปรับปรุงล่าสุด</th>
              <th className="px-4 py-3 text-right">ลิงก์ต้นทาง</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filtered.map((item, idx) => (
              <tr key={item.id} className="hover:bg-slate-50/80 transition">
                <td className="px-4 py-3 text-center text-xs font-bold text-slate-400 tabular-nums">{idx + 1}</td>
                <td className="px-4 py-3 font-semibold text-slate-800">
                  <span>{item.title}</span>
                  {item.isSisaketCrop && (
                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                      สินค้าที่เกี่ยวข้อง
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{item.org}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center gap-1">
                    {item.formats.slice(0, 3).map(fmt => (
                      <span
                        key={fmt}
                        className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-slate-100 text-slate-600"
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">{item.modifiedThai}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {item.resourceUrl ? (
                    <a
                      href={item.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-2"
                    >
                      <span>เปิดข้อมูล</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">-</span>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-400">
                  ไม่พบชุดข้อมูลที่ตรงกับคำค้นหา
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
