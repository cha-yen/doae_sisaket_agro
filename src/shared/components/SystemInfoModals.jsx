import React from 'react';
import {
  Clock,
  ClipboardList,
  CloudSun,
  Droplets,
  ExternalLink,
  Info,
  PhoneCall,
  ShieldCheck,
  Sprout,
  Store,
  Wind,
  X
} from 'lucide-react';
import Tooltip from './Tooltip.jsx';
import { APP_VERSION, PAGE_ATTRIBUTION } from '../constants/pageAttribution.js';

function renderSectionIcon(iconName, className) {
  if (iconName === 'sprout') return <Sprout className={className} />;
  if (iconName === 'cloud') return <CloudSun className={className} />;
  if (iconName === 'droplets') return <Droplets className={className} />;
  if (iconName === 'store') return <Store className={className} />;
  if (iconName === 'wind') return <Wind className={className} />;
  if (iconName === 'shield') return <ShieldCheck className={className} />;
  return <Info className={className} />;
}

export default function SystemInfoModals({
  activeModal,
  modalVisible,
  onClose,
  pageContext = 'overview'
}) {
  if (!activeModal) return null;

  const attribution = PAGE_ATTRIBUTION[pageContext] || PAGE_ATTRIBUTION.overview;

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 no-print transition-opacity duration-300 ease-out ${
        modalVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden rounded-3xl bg-white shadow-2xl transition-all duration-300 ease-out ${
          modalVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-3'
        }`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 sm:px-6 pt-5 sm:pt-6 pb-3.5 shrink-0">
          <h3 className="font-bold text-lg sm:text-xl text-slate-800">
            {activeModal === 'manual'
              ? 'รอบเวลาเปิดรับข้อมูลและคู่มือระบบ'
              : activeModal === 'about'
                ? attribution.modalTitle
                : 'ติดต่อผู้ดูแลระบบ'}
          </h3>
          <Tooltip content="ปิดหน้าต่าง" position="bottom-end">
            <button
              type="button"
              onClick={onClose}
              className="group w-9 h-9 rounded-full bg-rose-50 border border-rose-200/80 text-rose-500 hover:bg-rose-600 hover:text-white hover:border-rose-600 flex items-center justify-center transition-all duration-200 hover:shadow-[0_4px_12px_rgba(244,63,94,0.35)] active:scale-95 cursor-pointer"
              aria-label="ปิดหน้าต่าง"
            >
              <X className="w-4.5 h-4.5 transition-transform duration-200 group-hover:rotate-90" />
            </button>
          </Tooltip>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar px-5 sm:px-6 pb-5 sm:pb-6 pt-0.5">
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
          <div className="space-y-3.5 text-slate-600">
            <div className="p-4 sm:p-4.5 rounded-2xl bg-violet-50/70 border border-violet-100">
              <div className="font-bold text-violet-950 text-sm sm:text-[15px] flex items-center justify-between gap-2.5 mb-2">
                <div className="flex items-center gap-2.5">
                  {renderSectionIcon(attribution.card1.icon, 'w-5 h-5 text-violet-600 shrink-0')}
                  <span>{attribution.card1.title}</span>
                </div>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-violet-100 text-violet-800 border border-violet-200/60 shrink-0">
                  {APP_VERSION}
                </span>
              </div>
              <ul className="space-y-1.5 text-slate-700 text-xs sm:text-[14px] leading-relaxed">
                {attribution.card1.items.map(item => (
                  <li key={item.label}>
                    <strong>{item.label}:</strong> {item.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 sm:p-4.5 rounded-2xl bg-emerald-50/50 border border-emerald-100/80 space-y-3 text-xs sm:text-[14px] leading-relaxed">
              <div className="font-bold text-emerald-950 text-sm sm:text-[15px] flex items-center gap-2.5">
                {renderSectionIcon(attribution.card2.icon, 'w-5 h-5 text-emerald-600 shrink-0')}
                <span>{attribution.card2.title}</span>
              </div>

              {attribution.card2.badge && (
                <a
                  href={attribution.card2.badge.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3.5 rounded-xl bg-white/90 border border-emerald-200/70 px-3.5 py-2.5 hover:border-emerald-400 hover:bg-white transition"
                >
                  <img
                    src={attribution.card2.badge.src}
                    alt={attribution.card2.badge.alt}
                    className={
                      attribution.card2.badge.kind === 'cc'
                        ? 'h-8 w-auto shrink-0 select-none'
                        : 'w-9 h-9 object-contain shrink-0 select-none'
                    }
                  />
                  <span className="min-w-0 flex-1 font-bold text-slate-800 text-xs sm:text-[14px] group-hover:text-emerald-700 transition">
                    {attribution.card2.badge.title}
                  </span>
                  <ExternalLink className="w-4 h-4 text-emerald-600/70 group-hover:text-emerald-600 shrink-0 transition" />
                </a>
              )}

              <ul className="space-y-1.5 text-slate-700">
                {attribution.card2.items.map(item => (
                  <li key={item.label}>
                    <strong>{item.label}:</strong> {item.text}
                  </li>
                ))}
              </ul>

              {attribution.card2.links?.length > 0 && (
                <div className="space-y-1.5 pt-0.5">
                  <div className="font-bold text-emerald-950 text-xs sm:text-[14px]">
                    {attribution.card2.linksHeading}
                  </div>
                  <ul className="space-y-1 text-slate-700">
                    {attribution.card2.links.map(link => (
                      <li key={link.href} className="flex flex-wrap items-baseline gap-x-1.5">
                        <strong className="text-slate-800 shrink-0">{link.topic}:</strong>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-2 transition break-all"
                        >
                          <span>{link.displayUrl}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <p className="pt-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs sm:text-[12.5px] text-slate-400 font-medium">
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
    </div>
  );
}
