import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Clock,
  ClipboardList,
  CloudSun,
  Code2,
  Droplets,
  ExternalLink,
  Info,
  PhoneCall,
  ShieldCheck,
  Sprout,
  Store,
  Tag,
  Wind,
  X
} from 'lucide-react';
import Tooltip from './Tooltip.jsx';
import LicenseSpecBlock from './LicenseSpecBlock.jsx';
import {
  LICENSE_ACCORDION_ORDER,
  MODULE_LICENSES,
  SYSTEM_OVERVIEW,
  SYSTEM_RELEASE
} from '../constants/pageAttribution.js';

function renderSectionIcon(iconName, className) {
  if (iconName === 'sprout') return <Sprout className={className} />;
  if (iconName === 'cloud') return <CloudSun className={className} />;
  if (iconName === 'droplets') return <Droplets className={className} />;
  if (iconName === 'store') return <Store className={className} />;
  if (iconName === 'wind') return <Wind className={className} />;
  if (iconName === 'code') return <Code2 className={className} />;
  if (iconName === 'shield') return <ShieldCheck className={className} />;
  return <Info className={className} />;
}

export default function SystemInfoModals({
  activeModal,
  modalVisible,
  onClose,
  pageContext = 'overview'
}) {
  const [openLicenseKey, setOpenLicenseKey] = useState(null);

  useEffect(() => {
    if (!activeModal) {
      setOpenLicenseKey(null);
    }
  }, [activeModal]);

  if (!activeModal) return null;

  const isOverview = pageContext === 'overview' || !MODULE_LICENSES[pageContext];
  const moduleLicense = MODULE_LICENSES[pageContext] || MODULE_LICENSES.crops;
  const releaseTagHref = SYSTEM_RELEASE.publicRepoUrl
    ? `${SYSTEM_RELEASE.publicRepoUrl.replace(/\/+$/, '')}/releases/tag/${SYSTEM_RELEASE.gitTag}`
    : '';

  const modalHeading =
    activeModal === 'manual'
      ? 'รอบเวลาเปิดรับข้อมูลและคู่มือระบบ'
      : activeModal === 'licenses'
        ? 'ใบอนุญาตและแหล่งอ้างอิง'
        : activeModal === 'about'
          ? (isOverview ? SYSTEM_OVERVIEW.modalTitle : moduleLicense.modalTitle)
          : 'ติดต่อผู้ดูแลระบบ';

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
            {modalHeading}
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
            isOverview ? (
              <div className="space-y-4 text-slate-600">
                <div className="p-4 sm:p-5 rounded-2xl bg-violet-50/70 border border-violet-100 space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src="/doae_logo.png"
                      alt="สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร"
                      className="w-10 h-10 object-contain shrink-0 select-none"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-violet-950 text-sm sm:text-[15px] leading-snug">
                        {SYSTEM_OVERVIEW.agencyTitle}
                      </div>
                      <div className="text-xs text-slate-500">
                        {SYSTEM_OVERVIEW.agencySubtitle}
                      </div>
                    </div>
                  </div>
                  <ul className="space-y-1.5 text-slate-700 text-xs sm:text-[13.5px] leading-relaxed">
                    {SYSTEM_OVERVIEW.items.map(item => (
                      <li key={item.label}>
                        <strong>{item.label}:</strong> {item.text}
                      </li>
                    ))}
                  </ul>
                  <div className="space-y-1 text-xs sm:text-[13.5px] pt-0.5">
                    {SYSTEM_OVERVIEW.links.map(link => (
                      <div key={link.href} className="flex flex-wrap items-baseline gap-x-1.5">
                        <strong className="text-slate-800 shrink-0">{link.topic}:</strong>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-2 transition"
                        >
                          <span>{link.displayUrl}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100/80 space-y-3 text-xs sm:text-[13.5px] leading-relaxed">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-emerald-950 text-sm sm:text-[15px] flex items-center gap-2.5">
                      <Tag className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>ข้อมูลรุ่นเวอร์ชันและการเผยแพร่</span>
                    </div>
                    {releaseTagHref ? (
                      <a
                        href={releaseTagHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-800 text-white hover:bg-emerald-700 transition"
                      >
                        <span>Tag: {SYSTEM_RELEASE.gitTag}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-800 text-white">
                        Tag: {SYSTEM_RELEASE.gitTag}
                      </span>
                    )}
                  </div>

                  <dl className="space-y-1.5 text-slate-700">
                    <div>
                      <dt className="inline font-bold text-slate-800">รุ่นระบบเว็บ (Frontend): </dt>
                      <dd className="inline font-semibold text-emerald-800 tabular-nums">{SYSTEM_RELEASE.version}</dd>
                    </div>
                    <div>
                      <dt className="inline font-bold text-slate-800">รุ่นฐานข้อมูล (GAS Backend): </dt>
                      <dd className="inline tabular-nums">{SYSTEM_RELEASE.gasVersion} (แยกเวอร์ชันอิสระ)</dd>
                    </div>
                    <div>
                      <dt className="inline font-bold text-slate-800">วันที่เผยแพร่รุ่นล่าสุด: </dt>
                      <dd className="inline">{SYSTEM_RELEASE.releasedThai} ({SYSTEM_RELEASE.environmentLabel})</dd>
                    </div>
                  </dl>

                  <div className="space-y-1.5 pt-0.5">
                    <div className="font-bold text-emerald-950">สาระสำคัญของรุ่นล่าสุด</div>
                    <ul className="space-y-1 text-slate-700">
                      {SYSTEM_RELEASE.highlights.map((note, idx) => (
                        <li key={idx}>{note}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="pt-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs sm:text-[12.5px] text-slate-400 font-medium">
                  <span>กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</span>
                  <span>© 2569 กรมส่งเสริมการเกษตร</span>
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-slate-600">
                <div className="p-4 sm:p-5 rounded-2xl bg-violet-50/70 border border-violet-100">
                  <div className="font-bold text-violet-950 text-sm sm:text-[15px] flex items-center gap-2.5 mb-2.5">
                    {renderSectionIcon(moduleLicense.icon, 'w-5 h-5 text-violet-600 shrink-0')}
                    <span>{moduleLicense.scopeTitle}</span>
                  </div>
                  <ul className="space-y-1.5 text-slate-700 text-xs sm:text-[13.5px] leading-relaxed">
                    {moduleLicense.scopeItems.map(item => (
                      <li key={item.label}>
                        <strong>{item.label}:</strong> {item.text}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100/80 space-y-3">
                  <div className="font-bold text-emerald-950 text-sm sm:text-[15px] flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>เอกสารใบอนุญาตและเงื่อนไขการใช้ข้อมูล</span>
                  </div>
                  <LicenseSpecBlock entry={moduleLicense} />
                </div>

                <p className="pt-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs sm:text-[12.5px] text-slate-400 font-medium">
                  <span>กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</span>
                  <span>© 2569 กรมส่งเสริมการเกษตร</span>
                </p>
              </div>
            )
          ) : activeModal === 'licenses' ? (
            <div className="space-y-3 text-slate-600">
              <p className="text-xs sm:text-[13.5px] text-slate-500 leading-relaxed">
                รวบรวมเอกสารใบอนุญาตข้อมูลเปิด ข้อมูลราชการ และซอฟต์แวร์โอเพนซอร์สของทุกโมดูลในระบบ คลิกที่แต่ละหัวข้อเพื่อเปิดดูรายละเอียดและลิงก์ตรวจสอบต้นทาง
              </p>

              <div className="space-y-2.5">
                {LICENSE_ACCORDION_ORDER.map(key => {
                  const entry = MODULE_LICENSES[key];
                  if (!entry) return null;
                  const expanded = openLicenseKey === key;
                  return (
                    <div
                      key={key}
                      className={`rounded-2xl border transition-colors overflow-hidden ${
                        expanded
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-slate-200/80 bg-slate-50/60 hover:bg-slate-50'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setOpenLicenseKey(expanded ? null : key)}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {renderSectionIcon(
                            entry.icon,
                            `w-5 h-5 shrink-0 ${expanded ? 'text-emerald-600' : 'text-slate-500'}`
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-slate-800 text-xs sm:text-[14px] truncate">
                              {entry.moduleName}
                            </div>
                            <div className="text-[11px] text-slate-400 font-medium">
                              {entry.routeLabel}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide uppercase bg-slate-800 text-white">
                            {entry.licenseBadges?.[0]}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                              expanded ? 'rotate-180 text-emerald-600' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {expanded && (
                        <div className="px-4 pb-4 pt-1">
                          <LicenseSpecBlock entry={entry} compact />
                        </div>
                      )}
                    </div>
                  );
                })}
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
    </div>
  );
}
