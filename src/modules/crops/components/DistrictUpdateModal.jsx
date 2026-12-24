import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  CheckCircle2, AlertCircle, Save, User, Phone, Sprout,
  Clock, ShieldCheck, History, ChevronRight, ChevronDown, Check, MapPin, Info,
  AlertTriangle
} from 'lucide-react';
import { CROP_META } from '../../../shared/constants/crops';
import ModalCloseButton from '../../../shared/components/ModalCloseButton.jsx';
import { useBodyScrollLock } from '../../../shared/hooks/useBodyScrollLock.js';

const REPORTERS_STORAGE_KEY = 'doae_saved_reporters_local_device_v1';

export function getNowThaiDateTimeString() {
  const now = new Date();
  const day = now.getDate();
  const thaiMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  const month = thaiMonths[now.getMonth()];
  const year = now.getFullYear() + 543;
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} เวลา ${hours}:${minutes} น.`;
}

export function getCurrentThaiMonthString() {
  const now = new Date();
  const fullMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  return `${fullMonths[now.getMonth()]} ${now.getFullYear() + 543}`;
}

export function formatThaiMobile(digits) {
  if (!digits) return '';
  const clean = digits.replace(/\D/g, '').slice(0, 10);
  if (clean.length <= 3) {
    return clean;
  }
  if (clean.length <= 6) {
    return `${clean.slice(0, 3)}-${clean.slice(3)}`;
  }
  return `${clean.slice(0, 3)}-${clean.slice(3, 6)}-${clean.slice(6, 10)}`;
}

export default function DistrictUpdateModal({
  isOpen,
  onClose,
  districts = [],
  initialDistrict = '',
  currentMonth = '',
  onSave,
  onToast
}) {
  const effectiveMonth = currentMonth || getCurrentThaiMonthString();
  const [selectedDistrictName, setSelectedDistrictName] = useState('');
  const [cropInputs, setCropInputs] = useState({});
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [savedProfiles, setSavedProfiles] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDistrictDropdownOpen, setIsDistrictDropdownOpen] = useState(false);
  const [isNameDropdownOpen, setIsNameDropdownOpen] = useState(false);
  const [isPhoneDropdownOpen, setIsPhoneDropdownOpen] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  useBodyScrollLock(isOpen);
  const districtDropdownRef = useRef(null);
  const nameDropdownRef = useRef(null);
  const phoneDropdownRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(REPORTERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedProfiles(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (districtDropdownRef.current && !districtDropdownRef.current.contains(event.target)) {
        setIsDistrictDropdownOpen(false);
      }
      if (nameDropdownRef.current && !nameDropdownRef.current.contains(event.target)) {
        setIsNameDropdownOpen(false);
      }
      if (phoneDropdownRef.current && !phoneDropdownRef.current.contains(event.target)) {
        setIsPhoneDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setSelectedDistrictName('');
      setIsDistrictDropdownOpen(false);
      setIsNameDropdownOpen(false);
      setIsPhoneDropdownOpen(false);
      setFieldErrors({});
      setSubmitError('');
      setIsSaving(false);
      setCropInputs({});
      setShowExitConfirm(false);
      setReporterName('');
      setReporterPhone('');
    }
  }, [isOpen]);

  const currentDistrictObj = useMemo(() => {
    if (!selectedDistrictName) return null;
    return districts.find(d => d.name === selectedDistrictName) || null;
  }, [districts, selectedDistrictName]);

  useEffect(() => {
    if (currentDistrictObj) {
      const isReported = Boolean(currentDistrictObj.reported);
      const initialMap = {};
      CROP_META.forEach(c => {
        const existing = currentDistrictObj.crops?.[c.name];
        const hasHH = existing && existing.hh !== undefined && existing.hh !== null && existing.hh !== '';
        const hasArea = existing && existing.area !== undefined && existing.area !== null && existing.area !== '';
        initialMap[c.name] = {
          hh: (isReported && hasHH) ? String(existing.hh) : '',
          area: (isReported && hasArea) ? String(existing.area) : ''
        };
      });
      setCropInputs(initialMap);
    } else {
      setCropInputs({});
    }
  }, [currentDistrictObj]);

  const handleSelectProfile = (profile) => {
    let cleanName = (profile.name || '').replace(/[^a-zA-Z\u0E01-\u0E3A\u0E40-\u0E4E\s]/g, '').trim();
    setReporterName(cleanName);
    let cleanPhone = profile.phone || '';
    const digits = cleanPhone.replace(/\D/g, '');
    if (digits[0] === '0') {
      cleanPhone = formatThaiMobile(digits);
    } else {
      cleanPhone = '';
    }
    setReporterPhone(cleanPhone);
    setIsNameDropdownOpen(false);
    setIsPhoneDropdownOpen(false);
    setFieldErrors(prev => ({ ...prev, name: '', phone: '' }));
  };

  const handleNameChange = (e) => {
    const raw = e.target.value;

    let cleaned = raw.replace(/[^a-zA-Z\u0E01-\u0E3A\u0E40-\u0E4E\s]/g, '');

    if (cleaned.startsWith(' ')) {
      cleaned = cleaned.trimStart();
    }

    cleaned = cleaned.replace(/\s{2,}/g, ' ');
    setReporterName(cleaned);
    setIsNameDropdownOpen(true);
    if (fieldErrors.name) {
      setFieldErrors(prev => ({ ...prev, name: '' }));
    }
  };

  const handlePhoneChange = (e) => {
    const raw = e.target.value;

    let digits = raw.replace(/\D/g, '');

    if (digits.length > 0 && digits[0] !== '0') {
      return;
    }

    if (digits.length > 10) {
      digits = digits.slice(0, 10);
    }

    setReporterPhone(formatThaiMobile(digits));
    setIsPhoneDropdownOpen(true);

    if (fieldErrors.phone) {
      setFieldErrors(prev => ({ ...prev, phone: '' }));
    }
  };

  const handlePhoneKeyDown = (e) => {
    if (e.key === 'Backspace') {
      const { selectionStart, selectionEnd, value } = e.target;
      if (selectionStart === selectionEnd && selectionStart > 0 && value[selectionStart - 1] === '-') {
        e.preventDefault();
        const digits = value.replace(/\D/g, '');
        const newDigits = digits.slice(0, -1);
        setReporterPhone(formatThaiMobile(newDigits));
        if (fieldErrors.phone) {
          setFieldErrors(prev => ({ ...prev, phone: '' }));
        }
      }
    }
  };

  const matchingProfiles = useMemo(() => {
    const query = reporterName.trim().toLowerCase();
    if (!query || savedProfiles.length === 0) return [];
    return savedProfiles
      .filter(p => {
        if (!p || !p.name) return false;
        const nameLower = p.name.trim().toLowerCase();

        if (nameLower === query) return false;

        return nameLower.includes(query);
      })
      .sort((a, b) => {
        const aStarts = a.name.trim().toLowerCase().startsWith(query);
        const bStarts = b.name.trim().toLowerCase().startsWith(query);
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        return a.name.localeCompare(b.name, 'th');
      });
  }, [reporterName, savedProfiles]);

  const matchingPhoneProfiles = useMemo(() => {
    const digits = reporterPhone.replace(/\D/g, '');

    if (!digits || digits.length < 6 || savedProfiles.length === 0) return [];
    return savedProfiles
      .filter(p => {
        if (!p || !p.phone) return false;
        const pDigits = p.phone.replace(/\D/g, '');

        if (pDigits === digits) return false;
        return pDigits.startsWith(digits);
      })
      .sort((a, b) => {
        const aDigits = a.phone.replace(/\D/g, '');
        const bDigits = b.phone.replace(/\D/g, '');
        return aDigits.localeCompare(bDigits);
      });
  }, [reporterPhone, savedProfiles]);

  const handleDeleteSavedProfile = (e, nameToDelete) => {
    e.stopPropagation();
    const updated = savedProfiles.filter(p => p.name !== nameToDelete);
    setSavedProfiles(updated);
    try {
      localStorage.setItem(REPORTERS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleCropChange = (cropName, field, value) => {
    let sanitized = '';
    if (field === 'hh') {

      sanitized = value.replace(/[^0-9]/g, '');
    } else if (field === 'area') {

      sanitized = value.replace(/[^0-9.]/g, '');
      const parts = sanitized.split('.');
      if (parts.length > 2) {
        sanitized = parts[0] + '.' + parts.slice(1).join('');
      }
      if (parts.length === 2 && parts[1].length > 2) {
        sanitized = parts[0] + '.' + parts[1].slice(0, 2);
      }
    }
    setCropInputs(prev => ({
      ...prev,
      [cropName]: {
        ...(prev[cropName] || { hh: '', area: '' }),
        [field]: sanitized
      }
    }));
  };

  const dynamicTotals = useMemo(() => {
    let totalArea = 0;
    let totalHH = 0;
    let activeCrops = 0;

    CROP_META.forEach(c => {
      const vals = cropInputs[c.name] || { hh: '', area: '' };
      const hh = (vals.hh !== '' && vals.hh !== null && vals.hh !== undefined) ? Number(vals.hh) : 0;
      const area = (vals.area !== '' && vals.area !== null && vals.area !== undefined) ? Number(vals.area) : 0;
      totalHH += hh;
      totalArea += area;

      if ((vals.hh !== '' && Number(vals.hh) > 0) || (vals.area !== '' && Number(vals.area) > 0)) {
        activeCrops++;
      }
    });

    return { totalArea, totalHH, activeCrops };
  }, [cropInputs]);

  const groupedCrops = useMemo(() => {
    const groups = {};
    CROP_META.forEach(c => {
      if (!groups[c.group]) groups[c.group] = [];
      groups[c.group].push(c);
    });
    return groups;
  }, []);

  const hasUnsavedChanges = useMemo(() => {

    if (reporterName.trim() !== '') return true;
    if (reporterPhone.replace(/\D/g, '') !== '') return true;

    if (selectedDistrictName) {
      const isReported = Boolean(currentDistrictObj?.reported);
      for (const c of CROP_META) {
        const current = cropInputs[c.name] || { hh: '', area: '' };
        const initialHH = currentDistrictObj?.crops?.[c.name]?.hh;
        const initialArea = currentDistrictObj?.crops?.[c.name]?.area;
        const origHHStr = (isReported && initialHH !== undefined && initialHH !== null && initialHH !== '') ? String(initialHH) : '';
        const origAreaStr = (isReported && initialArea !== undefined && initialArea !== null && initialArea !== '') ? String(initialArea) : '';

        if (current.hh !== origHHStr) return true;
        if (current.area !== origAreaStr) return true;
      }
    }
    return false;
  }, [reporterName, reporterPhone, selectedDistrictName, currentDistrictObj, cropInputs]);

  const handleRequestClose = () => {
    if (isSaving) return;
    if (hasUnsavedChanges) {
      setShowExitConfirm(true);
    } else {
      onClose();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    const cleanedReporterName = reporterName.trim().replace(/\s+/g, ' ');

    if (!selectedDistrictName) {
      errs.district = 'กรุณาเลือกอำเภอที่ส่งข้อมูลก่อนทำการบันทึก';
    }
    if (!cleanedReporterName) {
      errs.name = 'กรุณาระบุชื่อ-นามสกุลผู้บันทึกข้อมูล';
    } else if (!/^[a-zA-Z\u0E01-\u0E3A\u0E40-\u0E4E\s]+$/.test(cleanedReporterName)) {
      errs.name = 'ชื่อ-นามสกุลต้องเป็นตัวอักษรภาษาไทยหรืออังกฤษเท่านั้น (ห้ามใส่ตัวเลขหรืออักขระพิเศษ)';
    }
    const phoneDigits = reporterPhone.replace(/\D/g, '');
    if (!phoneDigits) {
      errs.phone = 'กรุณาระบุเบอร์โทรศัพท์มือถือ 10 หลัก';
    } else if (phoneDigits[0] !== '0') {
      errs.phone = 'เบอร์โทรศัพท์มือถือต้องขึ้นต้นด้วย 0 เท่านั้น';
    } else if (phoneDigits.length !== 10) {
      errs.phone = `เบอร์โทรศัพท์มือถือต้องมีครบ 10 หลัก (ปัจจุบันมี ${phoneDigits.length} หลัก)`;
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      if (!selectedDistrictName) {
        setIsDistrictDropdownOpen(true);
      }
      return;
    }

    setIsSaving(true);
    setFieldErrors({});
    setSubmitError('');

    const formattedCrops = {};
    CROP_META.forEach(c => {
      const vals = cropInputs[c.name] || { hh: '', area: '' };
      const rawHH = vals.hh !== undefined ? String(vals.hh).trim() : '';
      const rawArea = vals.area !== undefined ? String(vals.area).trim() : '';

      const hh = rawHH !== '' ? Number(rawHH) : 0;
      const area = rawArea !== '' ? Number(Number(rawArea).toFixed(2)) : 0;

      formattedCrops[c.name] = { hh, area };
    });

    const nowThai = getNowThaiDateTimeString();

    const payload = {
      district: selectedDistrictName,
      month: effectiveMonth,
      reporterName: cleanedReporterName,
      reporterPhone: reporterPhone.trim(),
      submittedAt: nowThai,
      totalArea: dynamicTotals.totalArea,
      totalHH: dynamicTotals.totalHH,
      crops: formattedCrops
    };

    try {
      if (onSave) {
        await onSave(payload);
      }

      try {
        const newProfile = { name: cleanedReporterName, phone: reporterPhone.trim() };
        const filtered = savedProfiles.filter(p => p.name !== newProfile.name);
        const updatedProfiles = [newProfile, ...filtered].slice(0, 5);
        setSavedProfiles(updatedProfiles);
        localStorage.setItem(REPORTERS_STORAGE_KEY, JSON.stringify(updatedProfiles));
      } catch {}

      if (onToast) onToast(`อัปเดตข้อมูล อำเภอ${selectedDistrictName} เรียบร้อย (ณ ${nowThai})`);
      onClose();
    } catch (err) {
      setSubmitError(err?.message || 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSaving(false);
    }
  };

  const [mounted, setMounted] = useState(isOpen);
  const [visible, setVisible] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    } else {
      setVisible(false);
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = e => {
      if (e.key === 'Escape' && !isSaving) {
        if (showExitConfirm) {
          setShowExitConfirm(false);
          return;
        }
        handleRequestClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, showExitConfirm, hasUnsavedChanges, onClose]);

  useEffect(() => {
    if (!isOpen || !mounted) return undefined;
    const prevFocused = document.activeElement;
    dialogRef.current?.focus({ preventScroll: true });
    return () => {
      if (prevFocused && typeof prevFocused.focus === 'function' && document.contains(prevFocused)) {
        prevFocused.focus({ preventScroll: true });
      }
    };
  }, [isOpen, mounted]);

  if (!mounted) return null;

  return (
    <div
      onClick={handleRequestClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 no-print overflow-y-auto transition-opacity duration-300 ease-out ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="district-update-modal-title"
        className={`outline-none relative max-w-4xl w-full bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh] my-auto transition-all duration-300 ease-out ${
          visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-3'
        }`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-2 bg-white">
          <div className="flex items-center gap-3">
            <Sprout className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <h3 id="district-update-modal-title" className="font-heading font-bold text-base text-slate-800 flex items-center gap-2">
                <span>บันทึกและอัปเดตข้อมูลพืชเศรษฐกิจรายอำเภอ</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  {effectiveMonth}
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                <Info className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  ระบบเปิดรับข้อมูลวันที่ 1 เวลา 00:00 น. ถึง วันที่ 25 เวลา 23:59 น. ของทุกเดือน (หลังวันที่ 25 ปิดรับเพื่อประมวลผลประจำเดือน)
                </span>
              </p>
            </div>
          </div>
          <ModalCloseButton onClick={handleRequestClose} />
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          <div className="p-4.5 rounded-2xl bg-emerald-50/40 border border-emerald-100/80 flex flex-wrap items-center justify-between gap-4">
            <div className="relative w-full sm:w-60 shrink-0" ref={districtDropdownRef}>
              <div className="flex items-center gap-2 mb-1.5">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                <label className="text-xs font-bold text-slate-700">
                  เลือกอำเภอ <span className="text-rose-500">*</span>
                </label>
              </div>

              <button
                type="button"
                id="districtDropdownTrigger"
                onClick={() => setIsDistrictDropdownOpen(prev => !prev)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-white border text-left flex items-center justify-between transition-all duration-200 cursor-pointer shadow-xs ${
                  fieldErrors.district
                    ? 'border-rose-400 ring-2 ring-rose-400/20 bg-rose-50/20 text-rose-800'
                    : isDistrictDropdownOpen
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20 text-slate-800'
                    : 'border-slate-200 hover:border-emerald-400 text-slate-800'
                }`}
              >
                <span className={selectedDistrictName ? 'font-bold text-slate-800 text-sm' : 'text-slate-400 font-normal text-sm'}>
                  {selectedDistrictName ? `อำเภอ${selectedDistrictName}` : 'กรุณาเลือกอำเภอ...'}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                    isDistrictDropdownOpen ? 'rotate-180 text-emerald-600' : ''
                  }`}
                />
              </button>

              {isDistrictDropdownOpen && (
                <div className="absolute left-0 top-full mt-1.5 w-full bg-white rounded-2xl border border-slate-100 shadow-[0_20px_50px_-10px_rgba(15,23,42,0.16)] z-40 p-1.5 animate-fadeIn">
                  <div className="max-h-60 overflow-y-auto custom-scrollbar p-0.5 pr-1.5 space-y-1">
                    {districts.map(d => {
                      const isSelected = selectedDistrictName === d.name;
                      return (
                        <button
                          key={d.name}
                          type="button"
                          onClick={() => {
                            setSelectedDistrictName(d.name);
                            setIsDistrictDropdownOpen(false);
                            if (fieldErrors.district) {
                              setFieldErrors(prev => ({ ...prev, district: '' }));
                            }
                          }}
                          className={`w-full text-left px-4 py-2.5 rounded-xl text-sm outline-none focus:outline-none transition cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-500 text-white font-bold shadow-xs'
                              : 'text-slate-700 font-semibold hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          อำเภอ{d.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {fieldErrors.district && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-500 mt-1.5 animate-fadeIn">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                  <span>{fieldErrors.district}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 self-center sm:self-auto pt-1 sm:pt-0">
              <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>อัปเดตล่าสุด:</span>
              <span className="font-semibold text-emerald-800">
                {selectedDistrictName ? (
                  currentDistrictObj?.submittedAt ? (
                    currentDistrictObj.submittedAt
                  ) : (
                    <span className="text-slate-400 font-normal">ยังไม่มีประวัติการบันทึก</span>
                  )
                ) : (
                  <span className="text-slate-400 font-normal italic">-</span>
                )}
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>ข้อมูลเจ้าหน้าที่ผู้บันทึก (สำหรับติดต่อและตรวจสอบย้อนหลัง):</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  ชื่อ-นามสกุล <span className="text-rose-500">*</span>
                </label>
                <div className="relative" ref={nameDropdownRef}>
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={reporterName}
                    onChange={handleNameChange}
                    onFocus={() => {
                      if (matchingProfiles.length > 0) setIsNameDropdownOpen(true);
                    }}
                    onBlur={() => setReporterName(prev => prev.trim().replace(/\s+/g, ' '))}
                    placeholder="ระบุชื่อ-นามสกุลผู้รายงาน"
                    className={`w-full pl-9.5 pr-3.5 py-2.5 rounded-xl text-sm bg-white text-slate-800 placeholder-slate-400 focus:outline-none transition-all ${
                      fieldErrors.name
                        ? 'border-2 border-rose-400 ring-2 ring-rose-400/20 bg-rose-50/20'
                        : 'border border-slate-200 focus:ring-2 focus:ring-emerald-500/30'
                    }`}
                  />

                  {isNameDropdownOpen && matchingProfiles.length > 0 && (
                    <div
                      onMouseDown={e => e.preventDefault()}
                      className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-xl border border-slate-200/90 z-40 overflow-hidden p-1.5 animate-fadeIn"
                    >
                      {matchingProfiles.map((p, idx) => (
                        <React.Fragment key={idx}>
                          {idx > 0 && (
                            <div className="px-3 py-1">
                              <div className="h-px bg-slate-100" />
                            </div>
                          )}
                          <div
                            onClick={() => handleSelectProfile(p)}
                            className="px-4 py-3 rounded-xl hover:bg-emerald-50/70 transition cursor-pointer group"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5 text-base font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                                <User className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                                <span className="truncate">{p.name}</span>
                              </div>
                              <div className="flex items-center gap-2.5 text-sm text-slate-500 font-medium">
                                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                                <span>{p.phone || '-'}</span>
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>

                {fieldErrors.name && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-500 mt-1.5 animate-fadeIn">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                    <span>{fieldErrors.name}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  เบอร์โทรศัพท์มือถือ <span className="text-rose-500">*</span>
                </label>
                <div className="relative" ref={phoneDropdownRef}>
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={12}
                    value={reporterPhone}
                    onChange={handlePhoneChange}
                    onKeyDown={handlePhoneKeyDown}
                    onFocus={() => {
                      if (matchingPhoneProfiles.length > 0) setIsPhoneDropdownOpen(true);
                    }}
                    placeholder="เช่น 08x-xxx-xxxx"
                    className={`w-full pl-9.5 pr-3.5 py-2.5 rounded-xl text-sm bg-white text-slate-800 placeholder-slate-400 focus:outline-none transition-all ${
                      fieldErrors.phone
                        ? 'border-2 border-rose-400 ring-2 ring-rose-400/20 bg-rose-50/20'
                        : 'border border-slate-200 focus:ring-2 focus:ring-emerald-500/30'
                    }`}
                  />

                  {isPhoneDropdownOpen && matchingPhoneProfiles.length > 0 && (
                    <div
                      onMouseDown={e => e.preventDefault()}
                      className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-xl border border-slate-200/90 z-40 overflow-hidden p-1.5 animate-fadeIn"
                    >
                      {matchingPhoneProfiles.map((p, idx) => (
                        <React.Fragment key={idx}>
                          {idx > 0 && (
                            <div className="px-3 py-1">
                              <div className="h-px bg-slate-100" />
                            </div>
                          )}
                          <div
                            onClick={() => handleSelectProfile(p)}
                            className="px-4 py-3 rounded-xl hover:bg-emerald-50/70 transition cursor-pointer group"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5 text-base font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                                <User className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                                <span className="truncate">{p.name}</span>
                              </div>
                              <div className="flex items-center gap-2.5 text-sm text-slate-500 font-medium">
                                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                                <span>{p.phone || '-'}</span>
                              </div>
                            </div>
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>
                {fieldErrors.phone && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-500 mt-1.5 animate-fadeIn">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                    <span>{fieldErrors.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {!selectedDistrictName ? (
            <div className="py-10 px-6 rounded-2xl border-2 border-dashed border-emerald-200/70 bg-emerald-50/20 flex flex-col items-center justify-center text-center space-y-2.5 animate-fadeIn">
              <MapPin className="w-8 h-8 text-emerald-600 shrink-0" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-800">
                  กรุณาเลือกอำเภอที่ส่งข้อมูลจากเมนูด้านบนก่อน
                </h4>
                <p className="text-xs text-slate-500 max-w-md">
                  โปรดเลือกอำเภอจากเมนู Dropdown ด้านบน เพื่อเริ่มตรวจสอบและบันทึกข้อมูลพืชเศรษฐกิจ
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-700">
                  ระบุพื้นที่เพาะปลูก (ไร่) และจำนวนเกษตรกร (ครัวเรือน)
                </span>
                <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500 font-medium">
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
                    * พืชที่ไม่ได้ปลูกปล่อยว่างได้ (ระบบจะบันทึกเป็น 0 ให้อัตโนมัติ)
                  </span>
                  <span>* ทศนิยมได้สูงสุด 2 ตำแหน่ง</span>
                </div>
              </div>

              {Object.entries(groupedCrops).map(([groupName, crops]) => (
                <div key={groupName} className="space-y-3">
                  <div className="flex items-center gap-3 pt-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-800 shrink-0">
                      <ChevronRight className="w-4 h-4 text-emerald-600" />
                      <span>{groupName}</span>
                    </div>
                    <div className="h-[1.5px] flex-1 bg-emerald-300" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {crops.map(crop => {
                      const vals = cropInputs[crop.name] || { hh: '', area: '' };
                      return (
                        <div
                          key={crop.name}
                          className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 transition shadow-2xs flex items-center gap-3.5"
                        >
                          <img
                            src={crop.image}
                            alt={crop.name}
                            width={96}
                            height={96}
                            className="w-22 h-22 sm:w-24 sm:h-24 rounded-2xl object-cover border border-slate-200/80 shadow-2xs shrink-0 bg-slate-50"
                            loading="lazy"
                            decoding="async"
                          />

                          <div className="min-w-0 flex-1 space-y-2">
                            <h5 className="text-sm sm:text-[15px] font-bold text-slate-800 truncate" title={crop.name}>
                              {crop.name}
                            </h5>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-xs font-bold text-slate-600 mb-1">
                                  พื้นที่ปลูก (ไร่)
                                </label>
                                <input
                                  type="text"
                                  value={vals.area}
                                  placeholder="0.00"
                                  onChange={e => handleCropChange(crop.name, 'area', e.target.value)}
                                  className="w-full px-3 py-2 rounded-xl text-sm font-bold bg-slate-50 border border-slate-200 text-slate-800 placeholder:font-normal placeholder:text-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-2xs"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-slate-600 mb-1">
                                  เกษตรกร (ครัวเรือน)
                                </label>
                                <input
                                  type="text"
                                  value={vals.hh}
                                  placeholder="0"
                                  onChange={e => handleCropChange(crop.name, 'hh', e.target.value)}
                                  className="w-full px-3 py-2 rounded-xl text-sm font-bold bg-slate-50 border border-slate-200 text-slate-800 placeholder:font-normal placeholder:text-slate-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-2xs"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </form>

        {submitError && (
          <div
            role="alert"
            className="mx-6 mb-2 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2 animate-fadeIn"
          >
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="px-6 py-4 bg-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5 text-xs">
            <div>
              <span className="text-slate-400 font-medium">รวมพื้นที่ทั้งหมด: </span>
              <strong className="text-emerald-700 font-bold text-sm">
                {dynamicTotals.totalArea.toLocaleString('th-TH', { maximumFractionDigits: 2 })}
              </strong>{' '}
              <span className="text-slate-500">ไร่</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium">รวมเกษตรกร: </span>
              <strong className="text-slate-800 font-bold text-sm">
                {dynamicTotals.totalHH.toLocaleString('th-TH')}
              </strong>{' '}
              <span className="text-slate-500">ครัวเรือน</span>
            </div>
            <div className="hidden sm:inline">
              <span className="text-slate-400 font-medium">พืชที่มีการปลูก: </span>
              <strong className="text-emerald-600 font-bold">
                {dynamicTotals.activeCrops} / 12 ชนิด
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRequestClose}
              disabled={isSaving}
              className="px-4 py-2.5 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-200 transition cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_8px_25px_-6px_rgba(16,185,129,0.4)] transition cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>กำลังบันทึกข้อมูล...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>บันทึกข้อมูล</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {showExitConfirm && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-fadeIn"
          onClick={e => e.stopPropagation()}
        >
          <div
            className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-4 animate-fadeIn"
            onClick={e => e.stopPropagation()}
          >
            <div className="text-center space-y-4">
              <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
              <div className="space-y-1.5">
                <h4 className="font-heading font-bold text-base sm:text-lg text-slate-800">
                  ยังไม่ได้บันทึกข้อมูล ต้องการออกหรือไม่?
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
                  คุณมีการกรอกหรือแก้ไขข้อมูลค้างอยู่ หากออกจากหน้าต่างนี้ การเปลี่ยนแปลงทั้งหมดที่ยังไม่ได้กดบันทึกจะสูญหาย
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                >
                  แก้ไขต่อ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowExitConfirm(false);
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 transition shadow-xs cursor-pointer"
                >
                  ออกโดยไม่บันทึก
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
