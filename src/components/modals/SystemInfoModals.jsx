import React from 'react';
import { Clock, ClipboardList, Info, Sprout, PhoneCall, X } from 'lucide-react';
import Tooltip from '../common/Tooltip.jsx';

export default function SystemInfoModals({ activeModal, modalVisible, onClose }) {
  if (!activeModal) return null;

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 no-print transition-opacity duration-300 ease-out ${
        modalVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`max-w-xl w-full rounded-3xl p-6 sm:p-7 bg-white shadow-2xl transition-all duration-300 ease-out ${
          modalVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-3'
        }`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-lg sm:text-xl text-slate-800">
            {activeModal === 'manual'
              ? 'รอบเวลาเปิดรับข้อมูลและคู่มือระบบ'
              : activeModal === 'about'
                ? 'เกี่ยวกับระบบ'
                : 'ติดต่อผู้ดูแลระบบ'}
          </h3>
          <Tooltip content="ปิดหน้าต่าง" position="bottom-end">
            <button
              onClick={onClose}
              className="group w-9 h-9 rounded-full bg-rose-50 border border-rose-200/80 text-rose-500 hover:bg-rose-600 hover:text-white hover:border-rose-600 flex items-center justify-center transition-all duration-200 hover:shadow-[0_4px_12px_rgba(244,63,94,0.35)] active:scale-95 cursor-pointer"
              aria-label="ปิดหน้าต่าง"
            >
              <X className="w-4.5 h-4.5 transition-transform duration-200 group-hover:rotate-90" />
            </button>
          </Tooltip>
        </div>
        {activeModal === 'manual' ? (
          <div className="space-y-4 text-slate-600">
            <div className="p-4 sm:p-5 rounded-2xl bg-violet-50/70 border border-violet-100">
              <div className="font-bold text-violet-950 text-sm sm:text-[15px] flex items-center gap-2.5 mb-2.5">
                <Clock className="w-5 h-5 text-violet-600 shrink-0" />
                <span>รอบเวลาเปิด-ปิดรับข้อมูลประจำเดือน</span>
              </div>
              <ul className="space-y-2 text-slate-700 text-xs sm:text-[14px] leading-relaxed">
                <li><strong>เปิดรับข้อมูล:</strong> ทุกวันที่ 1 เวลา 00:00 น. ของทุกเดือน</li>
                <li><strong>ปิดรับข้อมูล (ตัดยอด):</strong> ทุกวันที่ 25 เวลา 23:59 น. ของทุกเดือน</li>
                <li><strong>ช่วงพักระบบและสรุปผล:</strong> วันที่ 26 จนถึงสิ้นเดือนของทุกเดือน (เพื่อให้ระบบประมวลผลสรุปยอด)</li>
              </ul>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100/80 space-y-2.5 text-xs sm:text-[14px] leading-relaxed">
              <div className="font-bold text-emerald-950 text-sm sm:text-[15px] flex items-center gap-2.5 mb-1.5">
                <ClipboardList className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>แนวปฏิบัติและระเบียบการบันทึกข้อมูล:</span>
              </div>
              <p className="text-slate-700"><strong>พืชที่ไม่ได้ปลูก:</strong> สามารถเว้นว่างไว้ได้ ระบบจะเติมเลข 0 ให้อัตโนมัติเมื่อกดบันทึกข้อมูล (หรือจะกรอกเลข 0 ก็ได้เช่นกัน)</p>
              <p className="text-slate-700"><strong>ทศนิยม:</strong> ช่องพื้นที่ปลูก (ไร่) รองรับทศนิยมได้สูงสุด 2 ตำแหน่ง</p>
              <p className="text-slate-700"><strong>สิทธิ์เจ้าหน้าที่จังหวัด:</strong> ในช่วงปิดระบบสรุปผล เจ้าหน้าที่ระดับจังหวัดยังสามารถปรับปรุงแก้ไขฐานข้อมูลได้ตลอดเวลา</p>
            </div>
            <p className="pt-2 text-xs sm:text-[12.5px] text-slate-400 font-medium">กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</p>
          </div>
        ) : activeModal === 'about' ? (
          <div className="space-y-4 text-slate-600">
            <div className="p-4 sm:p-5 rounded-2xl bg-violet-50/70 border border-violet-100">
              <div className="font-bold text-violet-950 text-sm sm:text-[15px] flex items-center justify-between gap-2.5 mb-2.5">
                <div className="flex items-center gap-2.5">
                  <Info className="w-5 h-5 text-violet-600 shrink-0" />
                  <span>ข้อมูลระบบและวัตถุประสงค์</span>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-violet-100 text-violet-800 border border-violet-200/60">
                  v2.23.0
                </span>
              </div>
              <ul className="space-y-2 text-slate-700 text-xs sm:text-[14px] leading-relaxed">
                <li><strong>ชื่อระบบ:</strong> ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด จังหวัดศรีสะเกษ</li>
                <li><strong>วัตถุประสงค์:</strong> เพื่อติดตาม รวบรวม และประมวลผลข้อมูลทะเบียนเกษตรกรและพื้นที่เพาะปลูกประจำเดือนจากทั้ง 22 อำเภอ สนับสนุนการวางแผนยุทธศาสตร์และการตัดสินใจเชิงนโยบาย</li>
                <li><strong>รอบข้อมูล:</strong> เปิดรับข้อมูลทุกวันที่ 1 – 25 ของทุกเดือน (ตัดยอดทุกวันที่ 25 เวลา 23:59 น.)</li>
              </ul>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100/80 space-y-2 text-xs sm:text-[14px] leading-relaxed">
              <div className="font-bold text-emerald-950 text-sm sm:text-[15px] flex items-center gap-2.5 mb-2">
                <Sprout className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>ขอบเขตพืชเศรษฐกิจ 12 ชนิด (5 กลุ่มสินค้า):</span>
              </div>
              <ul className="space-y-1.5 text-slate-700">
                <li><strong>สินค้าข้าว:</strong> ข้าวขาวดอกมะลิ 105</li>
                <li><strong>พืชผัก:</strong> หอมแดง, กระเทียม, พริก</li>
                <li><strong>พืชไร่:</strong> ข้าวโพดเลี้ยงสัตว์, มันสำปะหลังโรงงาน, อ้อยโรงงาน</li>
                <li><strong>ไม้ผล:</strong> ทุเรียน, ส้มโอ</li>
                <li><strong>ไม้ยืนต้น:</strong> มะพร้าว, ยางพารา, ปาล์มน้ำมัน</li>
              </ul>
            </div>
            <p className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs sm:text-[12.5px] text-slate-400 font-medium">
              <span>กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</span>
              <span>© 2569 กรมส่งเสริมการเกษตร</span>
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center pt-1 pb-2">
            <img
              src="/admin_avatar.png?v=2"
              alt="นายอนุชิต แสงดี"
              className="h-32 sm:h-36 w-auto object-contain select-none mb-3"
            />
            <div className="space-y-1">
              <div className="font-bold text-lg sm:text-xl text-slate-800">นายอนุชิต แสงดี</div>
              <div className="text-xs sm:text-sm text-slate-500">กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</div>
            </div>
            <a
              href="tel:[REDACTED_PHONE]"
              className="mt-5 inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base shadow-[0_8px_20px_-6px_rgba(16,185,129,0.5)] hover:shadow-[0_12px_24px_-6px_rgba(16,185,129,0.55)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>โทร. [REDACTED_PHONE]</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
