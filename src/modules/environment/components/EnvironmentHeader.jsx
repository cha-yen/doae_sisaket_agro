import React from 'react';
import {
  ArrowLeft, ChevronDown, Info, MapPin, MoreVertical, PhoneCall, Printer, RefreshCw
} from 'lucide-react';
import Tooltip from '../../../shared/components/Tooltip.jsx';

export default function EnvironmentHeader({
  onBackHome,
  districts,
  selectedDistrict,
  setSelectedDistrict,
  sourceMode = 'open-meteo',
  onChangeSourceMode,
  openDropdown,
  setOpenDropdown,
  navActionsRef,
  cooldown,
  onRefresh,
  onPrintPDF,
  onOpenModal
}) {
  const pillCls = 'bg-white text-slate-700 shadow-[0_8px_25px_-6px_rgba(15,23,42,0.06)]';

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-[#F4F6FA]/85 no-print">
      <div className="max-w-[1560px] mx-auto px-4 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {onBackHome && (
            <Tooltip content="กลับหน้าหลักศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ" position="bottom-start">
              <button
                type="button"
                onClick={onBackHome}
                aria-label="กลับหน้าหลักศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ"
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold border border-slate-200/80 hover:bg-teal-50/70 hover:text-teal-700 hover:border-teal-500/40 active:scale-95 transition cursor-pointer shrink-0 ${pillCls}`}
              >
                <ArrowLeft className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="hidden sm:inline">ศูนย์ข้อมูลฯ</span>
              </button>
            </Tooltip>
          )}
          <img
            src="/doae_logo.png"
            alt="DOAE Logo"
            className="w-10 h-10 sm:w-11 sm:h-11 object-contain shrink-0"
          />
          <div>
            <h1 className="font-bold text-lg lg:text-xl tracking-tight leading-tight text-slate-800">
              คุณภาพอากาศและฝุ่น PM2.5 (22 อำเภอ)
            </h1>
            <p className="text-xs text-slate-500">
              ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ · เกณฑ์กรมควบคุมมลพิษ (37.5 µg/m³)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5" ref={navActionsRef}>
          {onChangeSourceMode && (
            <div className="inline-flex items-center p-1 rounded-full bg-white border border-slate-200/80 shadow-[0_8px_25px_-6px_rgba(15,23,42,0.06)] text-xs font-bold">
              <button
                type="button"
                onClick={() => onChangeSourceMode('open-meteo')}
                className={`px-3 py-1.5 rounded-full transition cursor-pointer whitespace-nowrap ${
                  sourceMode === 'open-meteo'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-teal-700'
                }`}
              >
                Open-Meteo (CAMS)
              </button>
              <button
                type="button"
                onClick={() => onChangeSourceMode('gistda')}
                className={`px-3 py-1.5 rounded-full transition cursor-pointer whitespace-nowrap ${
                  sourceMode === 'gistda'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-teal-700'
                }`}
              >
                GISTDA เช็คฝุ่น ไทย
              </button>
            </div>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'district' ? null : 'district')}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-bold border outline-none transition cursor-pointer ${pillCls} ${
                openDropdown === 'district'
                  ? 'border-teal-500/40 text-teal-700'
                  : 'border-slate-200/80 hover:bg-teal-50/60 hover:text-teal-700 hover:border-teal-500/30'
              }`}
            >
              <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
              <span>อำเภอ{selectedDistrict}</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openDropdown === 'district' ? 'rotate-180 text-teal-600' : ''}`} />
            </button>

            {openDropdown === 'district' && (
              <div className="absolute right-0 mt-2.5 w-64 rounded-2xl overflow-hidden bg-white shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border border-slate-100 p-1.5 z-50 animate-fadeIn">
                <div className="max-h-76 overflow-y-auto custom-scrollbar p-0.5 pr-1.5 space-y-1">
                  {(districts || []).map(d => {
                    const active = d.name === selectedDistrict;
                    return (
                      <button
                        key={d.id || d.name}
                        type="button"
                        onClick={() => { setSelectedDistrict(d.name); setOpenDropdown(null); }}
                        className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none transition cursor-pointer flex items-center justify-between ${
                          active
                            ? 'bg-teal-600 text-white font-bold shadow-xs'
                            : 'text-slate-700 font-semibold hover:bg-teal-50 hover:text-teal-700'
                        }`}
                      >
                        <span>อำเภอ{d.name}</span>
                        <span className={`text-xs tabular-nums ${active ? 'text-teal-100' : 'text-slate-400'}`}>
                          {Number.isFinite(d.pm25) ? d.pm25.toFixed(1) : '-'} µg/m³
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <Tooltip content="ตัวเลือกเพิ่มเติม" position="bottom-end">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'more' ? null : 'more')}
                aria-label="เมนูตัวเลือกหลัก"
                className={`w-10 h-10 rounded-full flex items-center justify-center border outline-none transition cursor-pointer ${pillCls} ${
                  openDropdown === 'more'
                    ? 'border-teal-500/40 text-teal-600'
                    : 'border-slate-200/80 hover:bg-teal-50 hover:text-teal-600'
                }`}
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </Tooltip>

            {openDropdown === 'more' && (
              <div className="absolute right-0 mt-2.5 w-72 rounded-2xl bg-white shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border border-slate-100 p-2 z-50 space-y-0.5 text-sm font-semibold text-slate-700 whitespace-nowrap">
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={cooldown > 0}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-teal-50 hover:text-teal-700 transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 text-teal-600 shrink-0 ${cooldown > 0 ? 'animate-spin' : ''}`} />
                  <span>{cooldown > 0 ? `รอรีเฟรช (${cooldown}s)` : 'รีเฟรชค่าฝุ่น PM2.5 ล่าสุด'}</span>
                </button>
                <button
                  type="button"
                  onClick={onPrintPDF}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-teal-50 hover:text-teal-700 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>พิมพ์รายงาน PDF</span>
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={() => { setOpenDropdown(null); onOpenModal('about'); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-teal-50 hover:text-teal-700 transition cursor-pointer"
                >
                  <Info className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>ข้อมูลและใบอนุญาต</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setOpenDropdown(null); onOpenModal('contact'); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-teal-50 hover:text-teal-700 transition cursor-pointer"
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
