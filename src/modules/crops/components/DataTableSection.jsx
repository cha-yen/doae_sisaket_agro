import React, { useState, useMemo, memo, useRef, useEffect, useLayoutEffect } from 'react';
import { Table, Search, FileSpreadsheet, Clock, ChevronDown, ArrowUpDown, Info, ExternalLink, Calendar, X } from 'lucide-react';
import { CROP_META } from '../../../shared/constants/crops';
import Tooltip from '../../../shared/components/Tooltip.jsx';

const GROUP_STYLES = {
  'สินค้าข้าว': { head: 'bg-amber-100 dark:bg-amber-950/50 text-slate-900 dark:text-slate-100', sub: 'bg-amber-50/80 dark:bg-amber-950/25 text-slate-800 dark:text-slate-200' },
  'พืชผัก': { head: 'bg-emerald-100 dark:bg-emerald-950/50 text-slate-900 dark:text-slate-100', sub: 'bg-emerald-50/80 dark:bg-emerald-950/25 text-slate-800 dark:text-slate-200' },
  'พืชไร่': { head: 'bg-rose-100 dark:bg-rose-950/50 text-slate-900 dark:text-slate-100', sub: 'bg-rose-50/80 dark:bg-rose-950/25 text-slate-800 dark:text-slate-200' },
  'ไม้ผล': { head: 'bg-purple-100 dark:bg-purple-950/50 text-slate-900 dark:text-slate-100', sub: 'bg-purple-50/80 dark:bg-purple-950/25 text-slate-800 dark:text-slate-200' },
  'ไม้ยืนต้น': { head: 'bg-sky-100 dark:bg-sky-950/50 text-slate-900 dark:text-slate-100', sub: 'bg-sky-50/80 dark:bg-sky-950/25 text-slate-800 dark:text-slate-200' }
};

const GROUP_OPTIONS = [
  { value: 'ALL', label: 'แสดงครบทั้ง 5 กลุ่ม (12 พืช)', shortLabel: 'ครบ 5 กลุ่ม (12 พืช)', icon: '/icon_plant/sm/กลุ่มพืชทุกชนิด.webp' },
  { value: 'สินค้าข้าว', label: 'กลุ่มสินค้าข้าว', shortLabel: 'สินค้าข้าว', icon: '/icon_plant/sm/กลุ่มสินค้าข้าว.webp' },
  { value: 'พืชผัก', label: 'กลุ่มพืชผัก', shortLabel: 'พืชผัก', icon: '/icon_plant/sm/กลุ่มพืชผัก.webp' },
  { value: 'พืชไร่', label: 'กลุ่มพืชไร่', shortLabel: 'พืชไร่', icon: '/icon_plant/sm/กลุ่มพืชไร่.webp' },
  { value: 'ไม้ผล', label: 'กลุ่มไม้ผล', shortLabel: 'ไม้ผล', icon: '/icon_plant/sm/กลุ่มไม้ผล.webp' },
  { value: 'ไม้ยืนต้น', label: 'กลุ่มไม้ยืนต้น', shortLabel: 'ไม้ยืนต้น', icon: '/icon_plant/sm/กลุ่มไม้ยืนต้น.webp' }
];

const SORT_OPTIONS = [
  { value: 'seq_asc', label: 'เรียงตาม: ก-ฮ (ลำดับอำเภอ)', shortLabel: 'เรียง: ก-ฮ' },
  { value: 'area_desc', label: 'เรียงตาม: พื้นที่เพาะปลูก (มาก ➔ น้อย)', shortLabel: 'พื้นที่: มาก ➔ น้อย' },
  { value: 'area_asc', label: 'เรียงตาม: พื้นที่เพาะปลูก (น้อย ➔ มาก)', shortLabel: 'พื้นที่: น้อย ➔ มาก' },
  { value: 'hh_desc', label: 'เรียงตาม: จำนวนครัวเรือน (มาก ➔ น้อย)', shortLabel: 'ครัวเรือน: มาก ➔ น้อย' },
  { value: 'hh_asc', label: 'เรียงตาม: จำนวนครัวเรือน (น้อย ➔ มาก)', shortLabel: 'ครัวเรือน: น้อย ➔ มาก' },
  { value: 'prog_desc', label: 'เรียงตาม: ความคืบหน้าการส่งข้อมูล (มาก ➔ น้อย)', shortLabel: 'ความคืบหน้า: มาก ➔ น้อย' },
];

function HouseholdHeaderCell({ className, isTotal = false }) {
  const cellRef = useRef(null);
  const [isWide, setIsWide] = useState(false);

  useLayoutEffect(() => {
    const el = cellRef.current;
    if (!el) return;

    const evaluateWidth = () => {
      const width = el.getBoundingClientRect().width;
      setIsWide(prev => {
        if (!prev && width >= 54) return true;
        if (prev && width < 50) return false;
        return prev;
      });
    };

    evaluateWidth();
    const ro = new ResizeObserver(evaluateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <th ref={cellRef} className={className} title="ครัวเรือน">
      <span className="whitespace-nowrap select-none transition-opacity duration-150">
        {isWide ? 'ครัวเรือน' : 'คร.'}
      </span>
    </th>
  );
}

function getDistrictProgress(d) {
  if (!d || !d.reported) return { count: 0, pct: 0, isComplete: false, partialInfo: null };
  if (d.crops) {
    let filled = 0;
    CROP_META.forEach(c => {
      const item = d.crops[c.name];

      const hasHH = item?.hh !== null && item?.hh !== undefined && item?.hh !== '' && !isNaN(Number(item?.hh));
      const hasArea = item?.area !== null && item?.area !== undefined && item?.area !== '' && !isNaN(Number(item?.area));
      if (hasHH || hasArea) {
        filled++;
      }
    });
    const pct = Math.min(100, Math.round((filled / 12) * 100));
    return { count: filled, pct, isComplete: filled === 12, partialInfo: filled < 12 ? `${filled}/12 พืช` : null };
  }
  if (d.partialInfo) {
    const match = d.partialInfo.match(/^(\d+)/);
    const count = match ? Number(match[1]) : 8;
    const pct = Math.round((count / 12) * 100);
    return { count, pct, isComplete: false, partialInfo: d.partialInfo };
  }
  return { count: 12, pct: 100, isComplete: true, partialInfo: null };
}

function formatArea(val) {
  if (val === null || val === undefined || val === '') return '-';
  const num = Number(val);
  if (isNaN(num)) return '-';
  if (num === 0) return '0';
  if (num % 1 === 0 || Math.round(num * 100) % 100 === 0) {
    return Math.round(num).toLocaleString('th-TH');
  }
  return num.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatHH(val) {
  if (val === null || val === undefined || val === '') return '-';
  const num = Number(val);
  if (isNaN(num)) return '-';
  if (num === 0) return '0';
  return Math.round(num).toLocaleString('th-TH');
}

const DataTableSection = memo(function DataTableSection({
  districts = [],
  selectedDistrict,
  currentMonth,
  darkMode,
  onToast,
  onExportExcel
}) {
  const [search, setSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState('ALL');
  const [sortBy, setSortBy] = useState('seq_asc');
  const [openDropdown, setOpenDropdown] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    }
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const visibleCrops = useMemo(() => {
    return activeGroup === 'ALL' ? CROP_META : CROP_META.filter(c => c.group === activeGroup);
  }, [activeGroup]);

  const visibleGroups = useMemo(() => {
    const map = [];
    visibleCrops.forEach(c => {
      const last = map[map.length - 1];
      if (last && last.group === c.group) last.span += 2;
      else map.push({ group: c.group, span: 2 });
    });
    return map;
  }, [visibleCrops]);

  const filteredDistricts = useMemo(() => {
    let list = [...districts];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(d => d.name.toLowerCase().includes(q));
    }

    if (sortBy === 'area_desc') {
      list.sort((a, b) => (b.totalArea || 0) - (a.totalArea || 0));
    } else if (sortBy === 'area_asc') {
      list.sort((a, b) => (a.totalArea || 0) - (b.totalArea || 0));
    } else if (sortBy === 'hh_desc') {
      list.sort((a, b) => (b.totalHH || 0) - (a.totalHH || 0));
    } else if (sortBy === 'hh_asc') {
      list.sort((a, b) => (a.totalHH || 0) - (b.totalHH || 0));
    } else if (sortBy === 'prog_desc') {
      list.sort((a, b) => {
        const pA = getDistrictProgress(a).pct;
        const pB = getDistrictProgress(b).pct;
        return pB - pA;
      });
    } else if (sortBy === 'seq_asc') {
      list.sort((a, b) => a.name.localeCompare(b.name, 'th'));
    }

    return list;
  }, [districts, search, sortBy]);

  const totals = useMemo(() => {
    const colSums = {};
    CROP_META.forEach(c => { colSums[c.name] = { hh: 0, area: 0 }; });
    let grandHH = 0, grandArea = 0, reportedCount = 0;
    filteredDistricts.forEach(d => {
      if (d.reported) reportedCount++;
      grandHH += d.totalHH || 0;
      grandArea += d.totalArea || 0;
      CROP_META.forEach(c => {
        colSums[c.name].hh += d.crops?.[c.name]?.hh || 0;
        colSums[c.name].area += d.crops?.[c.name]?.area || 0;
      });
    });
    return { colSums, grandHH, grandArea, hasAnyReported: reportedCount > 0 };
  }, [filteredDistricts]);

  const exportToExcel = () => {
    if (typeof onExportExcel === 'function') {
      onExportExcel();
    } else if (onToast) {
      onToast('ไม่พบฟังก์ชันส่งออก Excel');
    }
  };

  const cardCls = darkMode ? 'exec-card-dark text-slate-100 card-lift' : 'exec-card-light text-slate-800 bg-white card-lift border border-slate-200/60';
  const borderCls = darkMode ? 'border-slate-700' : 'border-slate-200';

  const currentGroupMeta = GROUP_OPTIONS.find(g => g.value === activeGroup) || GROUP_OPTIONS[0];
  const currentSortMeta = SORT_OPTIONS.find(s => s.value === sortBy) || SORT_OPTIONS[0];

  return (
    <div className={`print-page-break print-table-page rounded-3xl ${cardCls} p-6 sm:p-7 space-y-5`}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Table className="w-6 h-6 text-emerald-500 shrink-0" />
            <div>
              <h2 className="font-heading font-bold text-lg text-slate-800 dark:text-slate-100">
                ตารางฐานข้อมูลรายอำเภอ (พืชเศรษฐกิจ 12 ชนิด)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                แสดงรายละเอียดพื้นที่เพาะปลูกและจำนวนเกษตรกรแยกรายอำเภอ ครอบคลุมพืชเศรษฐกิจ 12 ชนิด · ประจำเดือน{currentMonth || ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={exportToExcel}
            className="no-print flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_8px_25px_-6px_rgba(16,185,129,0.4)] transition cursor-pointer shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>ส่งออก Excel</span>
          </button>
        </div>

        <div
          ref={dropdownRef}
          className="flex flex-wrap items-center justify-between gap-3 no-print"
        >
          <div className="relative flex-1 min-w-[280px] max-w-xl">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-600 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="ค้นหาชื่ออำเภอ..."
              aria-label="ค้นหาชื่ออำเภอ"
              className={`w-full pl-10 pr-9 py-2 rounded-full text-xs font-medium border outline-none transition ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 focus:border-emerald-500 text-white shadow-xs'
                  : 'bg-slate-50/90 hover:bg-slate-50 border-slate-300/80 focus:border-emerald-500 focus:bg-white text-slate-800 shadow-xs'
              }`}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition p-0.5 rounded-full cursor-pointer"
                aria-label="ล้างการค้นหา"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'group' ? null : 'group')}
                aria-expanded={openDropdown === 'group'}
                aria-haspopup="listbox"
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border outline-none transition cursor-pointer shadow-xs ${
                  darkMode
                    ? openDropdown === 'group'
                      ? 'border-emerald-500/40 text-emerald-400 bg-slate-800'
                      : 'border-slate-700 text-slate-200 bg-slate-800 hover:border-emerald-500/30'
                    : openDropdown === 'group'
                    ? 'border-emerald-500/50 text-emerald-700 bg-white ring-2 ring-emerald-500/10'
                    : 'border-slate-300/80 text-slate-700 bg-slate-50/90 hover:bg-emerald-50/60 hover:text-emerald-700 hover:border-emerald-500/40'
                }`}
              >
                <img src={currentGroupMeta.icon} alt="" className="w-5 h-5 object-contain shrink-0" />
                <span>{currentGroupMeta.shortLabel}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openDropdown === 'group' ? 'rotate-180 text-emerald-500' : 'text-slate-400'
                  }`}
                />
              </button>

              {openDropdown === 'group' && (
                <div
                  role="listbox"
                  aria-label="กรองตามกลุ่มสินค้า"
                  className={`absolute right-0 mt-2.5 min-w-[250px] w-max rounded-2xl overflow-hidden shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border p-1.5 z-50 ${
                    darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'
                  }`}
                >
                  <div className="p-0.5 space-y-1">
                    {GROUP_OPTIONS.map(g => {
                      const isSel = activeGroup === g.value;
                      return (
                        <button
                          key={g.value}
                          type="button"
                          role="option"
                          aria-selected={isSel}
                          onClick={() => {
                            setActiveGroup(g.value);
                            setOpenDropdown(null);
                          }}
                          className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none transition cursor-pointer flex items-center gap-2.5 whitespace-nowrap ${
                            isSel
                              ? 'bg-emerald-500 text-white font-bold shadow-xs'
                              : darkMode
                              ? 'text-slate-200 font-semibold hover:bg-slate-800 hover:text-emerald-400'
                              : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-600'
                          }`}
                        >
                          <img src={g.icon} alt="" className="w-5 h-5 object-contain shrink-0" />
                          <span className="whitespace-nowrap">{g.label}</span>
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
                onClick={() => setOpenDropdown(openDropdown === 'sort' ? null : 'sort')}
                aria-expanded={openDropdown === 'sort'}
                aria-haspopup="listbox"
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border outline-none transition cursor-pointer shadow-xs ${
                  darkMode
                    ? openDropdown === 'sort'
                      ? 'border-emerald-500/40 text-emerald-400 bg-slate-800'
                      : 'border-slate-700 text-slate-200 bg-slate-800 hover:border-emerald-500/30'
                    : openDropdown === 'sort'
                    ? 'border-emerald-500/50 text-emerald-700 bg-white ring-2 ring-emerald-500/10'
                    : 'border-slate-300/80 text-slate-700 bg-slate-50/90 hover:bg-emerald-50/60 hover:text-emerald-700 hover:border-emerald-500/40'
                }`}
              >
                <ArrowUpDown className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{currentSortMeta.shortLabel}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openDropdown === 'sort' ? 'rotate-180 text-emerald-500' : 'text-slate-400'
                  }`}
                />
              </button>

              {openDropdown === 'sort' && (
                <div
                  role="listbox"
                  aria-label="เรียงลำดับตาราง"
                  className={`absolute right-0 mt-2.5 min-w-[310px] w-max rounded-2xl overflow-hidden shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] border p-1.5 z-50 ${
                    darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-100'
                  }`}
                >
                  <div className="p-0.5 space-y-1">
                    {SORT_OPTIONS.map(opt => {
                      const isSel = sortBy === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="option"
                          aria-selected={isSel}
                          onClick={() => {
                            setSortBy(opt.value);
                            setOpenDropdown(null);
                          }}
                          className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none transition cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                            isSel
                              ? 'bg-emerald-500 text-white font-bold shadow-xs'
                              : darkMode
                              ? 'text-slate-200 font-semibold hover:bg-slate-800 hover:text-emerald-400'
                              : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-600'
                          }`}
                        >
                          <span className="whitespace-nowrap">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="print-table-outer rounded-2xl border border-slate-200 dark:border-slate-700/80 overflow-hidden bg-white dark:bg-slate-900 shadow-xs">
        <div className="print-table-scroll w-full overflow-x-auto custom-scrollbar bg-white dark:bg-slate-900">
          <table
            id="smartReportTable"
            className="w-full min-w-[1200px] border-collapse text-[10px] sm:text-[10.5px] leading-tight tabular-nums bg-white dark:bg-slate-900"
          >
              <thead>
                <tr>
                  <th
                    rowSpan={3}
                    className={`sticky left-0 z-10 px-2 py-1.5 text-center align-middle font-bold border-r border-b ${borderCls} bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 min-w-[95px] rounded-tl-2xl`}
                  >
                    อำเภอ
                  </th>
                  {visibleGroups.map(g => (
                    <th key={g.group} colSpan={g.span} className={`px-0.5 py-1 text-center align-middle font-bold border-r border-b ${borderCls} ${GROUP_STYLES[g.group]?.head}`}>
                      {g.group}
                    </th>
                  ))}
                  <th colSpan={2} rowSpan={2} className={`px-1 py-1 text-center align-middle font-bold border-b ${borderCls} bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tr-2xl`}>
                    รวมทั้งสิ้น
                  </th>
                </tr>
                <tr>
                  {visibleCrops.map(c => (
                    <th key={c.name} colSpan={2} className={`px-0.5 py-1 text-center align-middle font-bold border-r border-b ${borderCls} ${GROUP_STYLES[c.group]?.sub}`}>
                      {c.short}
                    </th>
                  ))}
                </tr>
                <tr>
                  {visibleCrops.map(c => (
                    <React.Fragment key={c.name}>
                      <th className={`px-0.5 py-1 text-center align-middle font-semibold border-r border-b ${borderCls} bg-white dark:bg-slate-900 opacity-80 text-slate-700 dark:text-slate-300`}>
                        ไร่
                      </th>
                      <HouseholdHeaderCell
                        className={`px-0.5 py-1 text-center align-middle font-semibold border-r border-b ${borderCls} bg-white dark:bg-slate-900 opacity-80 text-slate-700 dark:text-slate-300`}
                      />
                    </React.Fragment>
                  ))}
                  <th className={`px-1 py-1 text-center align-middle font-bold border-r border-b ${borderCls} bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200`}>
                    ไร่
                  </th>
                  <HouseholdHeaderCell
                    isTotal
                    className={`px-1 py-1 text-center align-middle font-bold border-b ${borderCls} bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 min-w-[65px]`}
                  />
                </tr>
              </thead>
              <tbody>
                {filteredDistricts.map(d => {
                  const isSelected = selectedDistrict && selectedDistrict !== 'ALL' && d.name === selectedDistrict;

                  const rowBorderTop = isSelected ? 'border-t border-emerald-400 dark:border-emerald-600' : '';
                  const rowBorderBottom = isSelected ? 'border-b border-emerald-400 dark:border-emerald-600' : `border-b ${borderCls}`;
                  const cropCellBg = isSelected ? 'bg-emerald-50/70 dark:bg-emerald-950/40' : 'bg-white dark:bg-slate-900';
                  const totalCellBg = isSelected ? 'bg-emerald-100/50 dark:bg-emerald-900/40' : 'bg-slate-50 dark:bg-slate-800/50';

                  return (
                    <tr
                      key={d.name}
                      className={`transition ${
                        isSelected
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/40'
                          : 'hover:bg-emerald-50/40 dark:hover:bg-slate-800/60 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <td className={`sticky left-0 z-10 px-2.5 py-1.5 font-semibold border-r ${rowBorderBottom} ${rowBorderTop} ${borderCls} ${
                        isSelected
                          ? 'bg-emerald-100/80 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-50 font-bold'
                          : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
                      } align-middle whitespace-nowrap min-w-[95px] relative`}>
                        {isSelected && (
                          <div className="absolute inset-y-0 left-0 w-1 bg-emerald-600 dark:bg-emerald-400 rounded-r-xs pointer-events-none" />
                        )}
                        <span className="truncate">{d.name}</span>
                      </td>
                      {visibleCrops.map(c => {
                        const rawCrop = d.crops?.[c.name];
                        const areaVal = d.reported ? rawCrop?.area : null;
                        const hhVal = d.reported ? rawCrop?.hh : null;
                        const formattedArea = formatArea(areaVal);
                        const formattedHH = formatHH(hhVal);

                        const hasArea = areaVal !== null && areaVal !== undefined && areaVal !== '' && !isNaN(Number(areaVal));
                        const isAreaPositive = hasArea && Number(areaVal) > 0;
                        const isAreaZero = hasArea && Number(areaVal) === 0;

                        const hasHH = hhVal !== null && hhVal !== undefined && hhVal !== '' && !isNaN(Number(hhVal));
                        const isHHPositive = hasHH && Number(hhVal) > 0;
                        const isHHZero = hasHH && Number(hhVal) === 0;

                        return (
                          <React.Fragment key={c.name}>
                            <td className={`px-1 py-1.5 ${isAreaPositive ? 'text-right font-semibold text-emerald-600 dark:text-emerald-400' : isAreaZero ? 'text-center font-normal text-slate-400 dark:text-slate-500' : 'text-center font-normal text-slate-300 dark:text-slate-600'} align-middle border-r ${rowBorderBottom} ${rowBorderTop} ${borderCls} ${cropCellBg}`}>
                              {formattedArea}
                            </td>
                            <td className={`px-1 py-1.5 ${isHHPositive ? 'text-right font-semibold text-slate-700 dark:text-slate-200' : isHHZero ? 'text-center font-normal text-slate-400 dark:text-slate-500' : 'text-center font-normal text-slate-300 dark:text-slate-600'} align-middle border-r ${rowBorderBottom} ${rowBorderTop} ${borderCls} ${cropCellBg}`}>
                              {formattedHH}
                            </td>
                          </React.Fragment>
                        );
                      })}
                      <td className={`px-1 py-1.5 ${d.reported && d.totalArea > 0 ? 'text-right font-bold text-emerald-600 dark:text-emerald-400' : d.reported ? 'text-center font-normal text-slate-400 dark:text-slate-500' : 'text-center font-normal text-slate-300 dark:text-slate-600'} align-middle border-r ${rowBorderBottom} ${rowBorderTop} ${borderCls} ${totalCellBg} min-w-[70px]`}>
                        {d.reported ? formatArea(d.totalArea) : '-'}
                      </td>
                      <td className={`px-1 pr-2.5 py-1.5 ${d.reported && d.totalHH > 0 ? 'text-right font-bold text-slate-800 dark:text-slate-100' : d.reported ? 'text-center font-normal text-slate-400 dark:text-slate-500' : 'text-center font-normal text-slate-300 dark:text-slate-600'} align-middle ${rowBorderBottom} ${rowBorderTop} ${borderCls} ${totalCellBg} min-w-[65px]`}>
                        {d.reported ? formatHH(d.totalHH) : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="font-bold border-t-2 border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800">
                  <td className={`sticky left-0 z-10 px-2.5 py-3 font-bold border-r ${borderCls} bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 align-middle min-w-[95px] rounded-bl-2xl`}>
                    รวมทั้งจังหวัด ({filteredDistricts.length} อำเภอ)
                  </td>
                  {visibleCrops.map(c => {
                    const hh = totals.colSums[c.name]?.hh || 0;
                    const area = totals.colSums[c.name]?.area || 0;
                    return (
                      <React.Fragment key={c.name}>
                        <td className={`px-1 py-3 ${totals.hasAnyReported && area > 0 ? 'text-right text-emerald-700 dark:text-emerald-400' : 'text-center font-normal text-slate-400 dark:text-slate-500'} align-middle border-r ${borderCls} bg-slate-100 dark:bg-slate-800`}>
                          {totals.hasAnyReported ? formatArea(area) : '-'}
                        </td>
                        <td className={`px-1 py-3 ${totals.hasAnyReported && hh > 0 ? 'text-right text-slate-900 dark:text-slate-100' : 'text-center font-normal text-slate-400 dark:text-slate-500'} align-middle border-r ${borderCls} bg-slate-100 dark:bg-slate-800`}>
                          {totals.hasAnyReported ? formatHH(hh) : '-'}
                        </td>
                      </React.Fragment>
                    );
                  })}
                  <td className={`px-1 py-3 ${totals.hasAnyReported && totals.grandArea > 0 ? 'text-right text-emerald-700 dark:text-emerald-300' : 'text-center font-normal text-slate-400 dark:text-slate-500'} align-middle border-r ${borderCls} bg-slate-200/70 dark:bg-slate-700/60 min-w-[70px]`}>
                    {totals.hasAnyReported ? formatArea(totals.grandArea) : '-'}
                  </td>
                  <td className={`px-1 pr-3.5 py-3 ${totals.hasAnyReported && totals.grandHH > 0 ? 'text-right font-bold text-slate-900 dark:text-slate-100' : 'text-center font-normal text-slate-400 dark:text-slate-500'} align-middle ${borderCls} bg-slate-200/70 dark:bg-slate-700/60 min-w-[65px] rounded-br-2xl`}>
                    {totals.hasAnyReported ? formatHH(totals.grandHH) : '-'}
                  </td>
                </tr>
              </tfoot>
            </table>
        </div>
      </div>

      <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            <strong>แหล่งข้อมูล:</strong> รายงานสถานการณ์ประจำเดือน{currentMonth || 'พฤศจิกายน 2569'} (22 อำเภอ) โดย <strong>กลุ่มยุทธศาสตร์และสารสนเทศ</strong> · เชื่อมโยงข้อมูลอ้างอิงจาก <strong>กลุ่มส่งเสริมและพัฒนาการผลิต</strong>
          </span>
        </div>
        <a
          href="https://tinyurl.com/ssk-crop"
          target="_blank"
          rel="noopener noreferrer"
          className="no-print inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold hover:underline self-start sm:self-auto shrink-0 transition"
        >
          <span>แดชบอร์ดกลุ่มส่งเสริมและพัฒนาการผลิต (ssk-crop)</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
        <span className="hidden print:inline text-slate-400 font-medium shrink-0">
          © 2569 กรมส่งเสริมการเกษตร
        </span>
      </div>
  </div>
);
});

export default DataTableSection;
