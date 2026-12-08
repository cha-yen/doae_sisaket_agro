import React from 'react';
import {
  Calendar, CloudSun, Droplets, Info, MoreVertical, PhoneCall, Printer, RefreshCw, ShieldCheck, Sprout, Store, Wind
} from 'lucide-react';
import Tooltip from '../../../shared/components/Tooltip.jsx';

export default function OverviewHeader({
  todayLabel,
  openDropdown,
  setOpenDropdown,
  navActionsRef,
  cooldown,
  onRefresh,
  onPrintPDF,
  onNavigate,
  onOpenModal
}) {
  const pillCls = 'bg-white text-slate-700 border border-slate-200/80 shadow-[0_8px_25px_-6px_rgba(15,23,42,0.06)]';

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-[#F4F6FA]/85 no-print">
      <div className="max-w-[1560px] mx-auto px-4 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src="/doae_logo.png"
            alt="DOAE Logo"
            className="w-10 h-10 sm:w-11 sm:h-11 object-contain shrink-0"
          />
          <div>
            <h1 className="font-bold text-lg lg:text-xl tracking-tight leading-tight text-slate-800">
              ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ
            </h1>
            <p className="text-xs text-slate-500">
              สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2" ref={navActionsRef}>
          <nav aria-label="ระบบย่อยศูนย์ข้อมูลการเกษตร" className="hidden lg:flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/crops')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition hover:bg-emerald-50/70 hover:text-emerald-700 hover:border-emerald-500/35 active:scale-95 cursor-pointer ${pillCls}`}
            >
              <Sprout className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>พืชเศรษฐกิจ 12 ชนิด</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/weather')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition hover:bg-sky-50/70 hover:text-sky-700 hover:border-sky-500/35 active:scale-95 cursor-pointer ${pillCls}`}
            >
              <CloudSun className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>สภาพอากาศ</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/environment')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition hover:bg-teal-50/70 hover:text-teal-700 hover:border-teal-500/35 active:scale-95 cursor-pointer ${pillCls}`}
            >
              <Wind className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span>ฝุ่น PM2.5</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/water')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition hover:bg-sky-50/70 hover:text-sky-700 hover:border-sky-500/35 active:scale-95 cursor-pointer ${pillCls}`}
            >
              <Droplets className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>สถานการณ์น้ำ</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/market')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold transition hover:bg-amber-50/70 hover:text-amber-700 hover:border-amber-500/35 active:scale-95 cursor-pointer ${pillCls}`}
            >
              <Store className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>ราคาสินค้าเกษตร</span>
            </button>
          </nav>

          <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold bg-white/80 text-slate-500 border border-slate-200/70">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{todayLabel}</span>
          </div>

          <div className="relative">
            <Tooltip content="ตัวเลือกเพิ่มเติม" position="bottom-end">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'more' ? null : 'more')}
                aria-label="เมนูตัวเลือกหลัก"
                className={`w-10 h-10 rounded-full flex items-center justify-center outline-none focus:outline-none transition cursor-pointer ${pillCls} ${
                  openDropdown === 'more'
                    ? 'border-emerald-500/40 text-emerald-600'
                    : 'hover:bg-emerald-50 hover:text-emerald-600'
                }`}
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </Tooltip>

            {openDropdown === 'more' && (
              <div className="absolute right-0 mt-2.5 w-76 rounded-2xl bg-white shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border border-slate-100 p-2 z-50 space-y-0.5 text-sm font-semibold text-slate-700 whitespace-nowrap">
                <div className="lg:hidden space-y-0.5">
                  <button
                    type="button"
                    onClick={() => { setOpenDropdown(null); onNavigate('/crops'); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                  >
                    <Sprout className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>พืชเศรษฐกิจ 12 ชนิด</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenDropdown(null); onNavigate('/weather'); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-sky-50 hover:text-sky-700 transition cursor-pointer"
                  >
                    <CloudSun className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>สภาพอากาศ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenDropdown(null); onNavigate('/environment'); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-teal-50 hover:text-teal-700 transition cursor-pointer"
                  >
                    <Wind className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>ฝุ่น PM2.5</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenDropdown(null); onNavigate('/water'); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-sky-50 hover:text-sky-700 transition cursor-pointer"
                  >
                    <Droplets className="w-4 h-4 text-sky-600 shrink-0" />
                    <span>สถานการณ์น้ำ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenDropdown(null); onNavigate('/market'); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-amber-50 hover:text-amber-700 transition cursor-pointer"
                  >
                    <Store className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>ราคาสินค้าเกษตร</span>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                </div>
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={cooldown > 0}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 text-emerald-500 shrink-0 ${cooldown > 0 ? 'animate-spin' : ''}`} />
                  <span>{cooldown > 0 ? `รอรีเฟรช (${cooldown}s)` : 'รีเฟรชข้อมูลล่าสุด'}</span>
                </button>
                <button
                  type="button"
                  onClick={onPrintPDF}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>พิมพ์รายงาน PDF</span>
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={() => { setOpenDropdown(null); onOpenModal('about'); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                >
                  <Info className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>เกี่ยวกับระบบ</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setOpenDropdown(null); onOpenModal('licenses'); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>ใบอนุญาตและแหล่งอ้างอิง</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setOpenDropdown(null); onOpenModal('contact'); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>ติดต่อผู้ดูแลระบบ</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
