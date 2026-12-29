import React from 'react';
import {
  Calendar, MapPin, RefreshCw, Printer, ExternalLink, PhoneCall,
  Clock, Sprout, MoreVertical, FileSpreadsheet, Info, ChevronDown, BookOpen, ShieldCheck
} from 'lucide-react';
import Tooltip from '../../../shared/components/Tooltip.jsx';
import { getCurrentThaiMonthString } from './DistrictUpdateModal.jsx';
import { DEFAULT_FORM_URL } from '../utils/dataset.js';

function sanitizeExternalHttpsUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export default function HeaderBar({
  data,
  selectedMonth,
  selectedDistrict,
  setSelectedDistrict,
  kpi,
  isCurrentMonth,
  cycleInfo,
  openDropdown,
  setOpenDropdown,
  navActionsRef,
  pillCls,
  cooldown,
  handleMonthChange,
  handleRefresh,
  handleExportExcel,
  handlePrintPDF,
  setEditingDistrict,
  setIsUpdateModalOpen,
  setIsCompareModalOpen,
  setModalType,
  showToast
}) {
  const safeFormUrl = sanitizeExternalHttpsUrl(data?.formUrl || DEFAULT_FORM_URL);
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
            <h1 className="font-bold text-lg lg:text-xl tracking-tight leading-tight">
              ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด
            </h1>
            <p className="text-xs opacity-60">สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5" ref={navActionsRef}>
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'month' ? null : 'month')}
              aria-expanded={openDropdown === 'month'}
              aria-haspopup="listbox"
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-bold border outline-none focus:outline-none transition cursor-pointer ${pillCls} ${
                openDropdown === 'month' ? 'border-emerald-500/40 text-emerald-600' : 'border-slate-200/80 hover:bg-emerald-50/60 hover:text-emerald-600 hover:border-emerald-500/30'
              }`}
            >
              <Calendar className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{selectedMonth || (data?.months?.[0] || getCurrentThaiMonthString())}</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openDropdown === 'month' ? 'rotate-180 text-emerald-500' : ''}`} />
            </button>

            {openDropdown === 'month' && (
              <div
                role="listbox"
                aria-label="เลือกรอบเดือน"
                className="absolute right-0 mt-2.5 w-52 rounded-2xl overflow-hidden bg-white shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border border-slate-100 p-1.5 z-50 animate-fadeIn"
              >
                <div className="max-h-72 overflow-y-auto custom-scrollbar p-0.5 pr-1.5 space-y-1">
                  {(data?.months || [getCurrentThaiMonthString()]).map(m => {
                    const active = m === selectedMonth;
                    return (
                      <button
                        key={m}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => handleMonthChange(m)}
                        className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer ${
                          active
                            ? 'bg-emerald-500 text-white font-bold shadow-xs'
                            : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-600'
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'district' ? null : 'district')}
              aria-expanded={openDropdown === 'district'}
              aria-haspopup="listbox"
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-sm font-bold border outline-none focus:outline-none transition cursor-pointer ${pillCls} ${
                openDropdown === 'district' ? 'border-emerald-500/40 text-emerald-600' : 'border-slate-200/80 hover:bg-emerald-50/60 hover:text-emerald-600 hover:border-emerald-500/30'
              }`}
            >
              <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                {selectedDistrict === 'ALL'
                  ? `ภาพรวมทั้งจังหวัด (${kpi.totalDist} อำเภอ)`
                  : `อำเภอ${selectedDistrict}`}
              </span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${openDropdown === 'district' ? 'rotate-180 text-emerald-500' : ''}`} />
            </button>

            {openDropdown === 'district' && (
              <div
                role="listbox"
                aria-label="เลือกพื้นที่อำเภอ"
                className="absolute right-0 mt-2.5 w-64 rounded-2xl overflow-hidden bg-white shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border border-slate-100 p-1.5 z-50 animate-fadeIn"
              >
                <div className="max-h-76 overflow-y-auto custom-scrollbar p-0.5 pr-1.5 space-y-1">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedDistrict === 'ALL'}
                    onClick={() => { setSelectedDistrict('ALL'); setOpenDropdown(null); }}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer ${
                      selectedDistrict === 'ALL'
                        ? 'bg-emerald-500 text-white font-bold shadow-xs'
                        : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-600'
                    }`}
                  >
                    ภาพรวมทั้งจังหวัด ({kpi.totalDist} อำเภอ)
                  </button>
                  {(data?.districts || []).map(d => {
                    const active = d.name === selectedDistrict;
                    return (
                      <button
                        key={d.name}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => { setSelectedDistrict(d.name); setOpenDropdown(null); }}
                        className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer ${
                          active
                            ? 'bg-emerald-500 text-white font-bold shadow-xs'
                            : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-600'
                        }`}
                      >
                        อำเภอ{d.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {isCurrentMonth && cycleInfo.isOpen && (
            <Tooltip content="บันทึกและปรับปรุงข้อมูลพืชเศรษฐกิจรายอำเภอ" position="bottom">
              <button
                type="button"
                onClick={() => {
                  setEditingDistrict(selectedDistrict !== 'ALL' ? selectedDistrict : '');
                  setIsUpdateModalOpen(true);
                }}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_8px_25px_-6px_rgba(16,185,129,0.4)] transition cursor-pointer shrink-0 active:scale-95"
              >
                <Sprout className="w-4 h-4 shrink-0" />
                <span>+ บันทึก/อัปเดตข้อมูล</span>
              </button>
            </Tooltip>
          )}

          <div className="relative">
            <Tooltip content="ตัวเลือกเพิ่มเติม" position="bottom-end">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'more' ? null : 'more')}
                aria-label="เมนูตัวเลือกหลัก"
                aria-expanded={openDropdown === 'more'}
                aria-haspopup="menu"
                className={`w-10 h-10 rounded-full flex items-center justify-center border outline-none focus:outline-none transition cursor-pointer ${pillCls} ${
                  openDropdown === 'more' ? 'border-emerald-500/40 text-emerald-600' : 'border-transparent hover:bg-emerald-50 hover:text-emerald-600'
                }`}
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </Tooltip>
            {openDropdown === 'more' && (
              <div
                role="menu"
                aria-label="เมนูตัวเลือกเพิ่มเติม"
                className="absolute right-0 mt-2.5 w-80 rounded-2xl bg-white shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border border-slate-100 p-2 z-50 space-y-0.5 text-sm font-semibold text-slate-700 whitespace-nowrap"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleRefresh}
                  disabled={cooldown > 0}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 text-emerald-500 shrink-0 ${cooldown > 0 ? 'animate-spin' : ''}`} />
                  <span>{cooldown > 0 ? `รอรีเฟรช (${cooldown}s)` : 'รีเฟรชข้อมูลล่าสุด'}</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleExportExcel}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>ส่งออกไฟล์ Excel (.xlsx)</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handlePrintPDF}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>พิมพ์รายงาน PDF</span>
                </button>
                <a
                  role="menuitem"
                  href={safeFormUrl || '#'}
                  target={safeFormUrl ? '_blank' : '_self'}
                  rel="noopener noreferrer"
                  onClick={e => {
                    setOpenDropdown(null);
                    if (!safeFormUrl) {
                      e.preventDefault();
                      showToast('ยังไม่ได้กำหนดลิงก์ Google Forms');
                    }
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition"
                >
                  <ExternalLink className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>เปิดแบบฟอร์มเดิม (Google Forms)</span>
                </a>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => { setOpenDropdown(null); setIsCompareModalOpen(true); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer text-emerald-800 font-semibold"
                >
                  <BookOpen className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>แหล่งข้อมูลอ้างอิง</span>
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => { setOpenDropdown(null); setModalType('manual'); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer text-slate-700"
                >
                  <Clock className="w-4 h-4 text-violet-500 shrink-0" />
                  <span>รอบเวลาเปิดรับข้อมูลและคู่มือระบบ</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => { setOpenDropdown(null); setModalType('about'); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer"
                >
                  <Info className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>เกี่ยวกับระบบ</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => { setOpenDropdown(null); setModalType('licenses'); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>ใบอนุญาตและแหล่งอ้างอิง</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => { setOpenDropdown(null); setModalType('contact'); }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition cursor-pointer"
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
