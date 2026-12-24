import React, { useState, useEffect, useRef } from 'react';
import { ExternalLink, BarChart3, Sprout, Database } from 'lucide-react';
import ModalCloseButton from '../../../shared/components/ModalCloseButton.jsx';
import Tooltip from '../../../shared/components/Tooltip.jsx';
import { useBodyScrollLock } from '../../../shared/hooks/useBodyScrollLock.js';

export default function SourceAttributionModal({
  isOpen,
  onClose,
  currentMonth = 'พฤศจิกายน 2569'
}) {
  const [mounted, setMounted] = useState(isOpen);
  const [visible, setVisible] = useState(isOpen);
  const dialogRef = useRef(null);
  useBodyScrollLock(isOpen);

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
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!mounted) return null;

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-5 no-print transition-opacity duration-300 ease-out ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="source-attribution-modal-title"
        className={`outline-none max-w-2xl w-full max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-slate-100 overflow-hidden text-slate-800 transition-all duration-300 ease-out ${
          visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-3'
        }`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-3 bg-white">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <h3 id="source-attribution-modal-title" className="font-bold text-base text-slate-800">
                แหล่งข้อมูลอ้างอิง
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                สำนักงานเกษตรจังหวัดศรีสะเกษ · ช่องทางเชื่อมโยงและอ้างอิงข้อมูลสารสนเทศการเกษตร
              </p>
            </div>
          </div>
          <ModalCloseButton onClick={onClose} />
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6 pt-1 space-y-4 custom-scrollbar">
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-sky-50/50 border border-sky-100/90 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BarChart3 className="w-5 h-5 text-sky-600 shrink-0" />
                  <h4 className="font-bold text-base text-slate-800">
                    กลุ่มยุทธศาสตร์และสารสนเทศ
                  </h4>
                </div>
              </div>

              <div className="pt-2 border-t border-sky-100/80 text-xs text-slate-600 space-y-2">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-800 shrink-0 w-24">ที่มาของข้อมูล:</span>
                  <span>รวบรวมจากการรายงานและการสำรวจข้อมูลสถานการณ์การเพาะปลูกพืชเศรษฐกิจ 12 ชนิด จากสำนักงานเกษตรอำเภอทั้ง 22 อำเภอ</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-800 shrink-0 w-24">ลักษณะข้อมูล:</span>
                  <span>ข้อมูลภาพรวมพื้นที่เพาะปลูก จำนวนเกษตรกรผู้ปลูก และความคืบหน้าการส่งข้อมูลประจำเดือนในระดับอำเภอ</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-800 shrink-0 w-24">การนำไปใช้งาน:</span>
                  <span>ติดตามสถานการณ์ภาพรวมทั้งจังหวัด เพื่อการวางแผนยุทธศาสตร์ การบริหารจัดการ และรายงานผู้บริหาร</span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100/90 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Sprout className="w-5 h-5 text-emerald-600 shrink-0" />
                  <h4 className="font-bold text-base text-slate-800">
                    กลุ่มส่งเสริมและพัฒนาการผลิต
                  </h4>
                </div>
                <Tooltip content="แดชบอร์ดกลุ่มส่งเสริมและพัฒนาการผลิต" position="bottom-end">
                  <a
                    href="https://tinyurl.com/ssk-crop"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition active:scale-95 shrink-0"
                  >
                    <span>แดชบอร์ด ssk-crop</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </Tooltip>
              </div>

              <div className="pt-2 border-t border-emerald-100/80 text-xs text-slate-600 space-y-2">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-800 shrink-0 w-24">ที่มาของข้อมูล:</span>
                  <span>รายงานและการสำรวจข้อมูลสถานการณ์การผลิตเชิงลึกรายแปลงและรายอำเภอ ร่วมกับเกษตรกรและเจ้าหน้าที่ในพื้นที่</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-800 shrink-0 w-24">ลักษณะข้อมูล:</span>
                  <span>ข้อมูลสถานการณ์การผลิตเฉพาะทาง การคาดการณ์ผลผลิต และภาวะการผลิตของพืชสำคัญ (เช่น หอมแดง กระเทียม ทุเรียนภูเขาไฟ)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-slate-800 shrink-0 w-24">การนำไปใช้งาน:</span>
                  <span>เฝ้าระวังและติดตามสถานการณ์ผลผลิตในฤดูกาลเพาะปลูกจริง เพื่อการส่งเสริม พัฒนาการผลิต และเชื่อมโยงการตลาด</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
