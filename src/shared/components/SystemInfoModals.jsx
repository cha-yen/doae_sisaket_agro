import React, { useEffect, useState } from 'react';
import { ChevronDown, ClipboardList, Clock, ExternalLink, Info, PhoneCall, ShieldCheck } from 'lucide-react';
import ModalCloseButton from './ModalCloseButton.jsx';
import LicenseSpecBlock, { renderOfficialSeal } from './LicenseSpecBlock.jsx';
import {
  LICENSE_ACCORDION_ORDER,
  MODULE_LICENSES,
  SYSTEM_OVERVIEW,
  SYSTEM_RELEASE
} from '../constants/pageAttribution.js';

const ADMIN_CONTACT_NAME = (import.meta.env.ADMIN_CONTACT_NAME || '').trim();
const ADMIN_CONTACT_PHONE = (import.meta.env.ADMIN_CONTACT_PHONE || '').trim();
const ADMIN_CONTACT_TEL = ADMIN_CONTACT_PHONE.replace(/[^0-9+]/g, '');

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

  const modalHeading =
    activeModal === 'manual'
      ? 'รอบเวลาเปิดรับข้อมูลและคู่มือระบบ'
      : activeModal === 'licenses'
        ? 'ใบอนุญาตและแหล่งอ้างอิง'
        : activeModal === 'about'
          ? (isOverview ? SYSTEM_OVERVIEW.modalTitle : moduleLicense.modalTitle)
          : 'ติดต่อผู้ดูแลระบบ';

  const ModalHeadingIcon =
    activeModal === 'manual'
      ? Clock
      : activeModal === 'licenses'
        ? ShieldCheck
        : activeModal === 'about'
          ? (isOverview ? Info : ShieldCheck)
          : PhoneCall;

  const modalIconColor =
    activeModal === 'manual'
      ? 'text-violet-600'
      : activeModal === 'licenses'
        ? 'text-teal-600'
        : activeModal === 'about'
          ? (isOverview ? 'text-sky-600' : 'text-emerald-600')
          : 'text-emerald-600';

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 no-print transition-opacity duration-300 ease-out ${
        modalVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200/80 shadow-2xl transition-all duration-300 ease-out ${
          modalVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-3'
        }`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 sm:px-7 pt-6 pb-2.5 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <ModalHeadingIcon className={`w-6 h-6 ${modalIconColor} shrink-0`} />
            <h3 className="font-bold text-lg sm:text-[19px] text-slate-900 tracking-tight truncate">
              {modalHeading}
            </h3>
          </div>
          <ModalCloseButton onClick={onClose} />
        </div>

        <div className="relative flex-1 min-h-0 flex flex-col">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-white to-transparent z-10" />
          <div className="flex-1 overflow-y-auto custom-scrollbar px-6 sm:px-7 py-4">
          {activeModal === 'manual' ? (
            <div className="divide-y divide-slate-200/80 text-xs sm:text-[14px] leading-relaxed text-slate-700">
              <section className="pb-5 space-y-3">
                <h4 className="font-bold text-slate-900 text-sm sm:text-[15px]">
                  รอบเวลาเปิด-ปิดรับข้อมูลประจำเดือน
                </h4>
                <dl className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                    <dt className="font-semibold text-slate-500">เปิดรับข้อมูล</dt>
                    <dd className="text-slate-800">ทุกวันที่ 1 เวลา 00:00 น. ของทุกเดือน</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                    <dt className="font-semibold text-slate-500">ปิดรับข้อมูล (ตัดยอด)</dt>
                    <dd className="text-slate-800">ทุกวันที่ 25 เวลา 23:59 น. ของทุกเดือน</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                    <dt className="font-semibold text-slate-500">ช่วงพักระบบและสรุปผล</dt>
                    <dd className="text-slate-800">วันที่ 26 จนถึงสิ้นเดือนของทุกเดือน (เพื่อให้ระบบประมวลผลสรุปยอด)</dd>
                  </div>
                </dl>
              </section>

              <section className="pt-5 space-y-3">
                <h4 className="font-bold text-slate-900 text-sm sm:text-[15px] flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>แนวปฏิบัติและระเบียบการบันทึกข้อมูล</span>
                </h4>
                <dl className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                    <dt className="font-semibold text-slate-500">พืชที่ไม่ได้ปลูก</dt>
                    <dd className="text-slate-800">สามารถเว้นว่างไว้ได้ ระบบจะเติมเลข 0 ให้อัตโนมัติเมื่อกดบันทึกข้อมูล (หรือจะกรอกเลข 0 ก็ได้เช่นกัน)</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                    <dt className="font-semibold text-slate-500">ทศนิยม</dt>
                    <dd className="text-slate-800">ช่องพื้นที่ปลูก (ไร่) รองรับทศนิยมได้สูงสุด 2 ตำแหน่ง</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                    <dt className="font-semibold text-slate-500">สิทธิ์เจ้าหน้าที่จังหวัด</dt>
                    <dd className="text-slate-800">ในช่วงปิดระบบสรุปผล เจ้าหน้าที่ระดับจังหวัดยังสามารถปรับปรุงแก้ไขฐานข้อมูลได้ตลอดเวลา</dd>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                    <dt className="font-semibold text-slate-500">หน่วยงานรับผิดชอบ</dt>
                    <dd className="text-slate-800">กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</dd>
                  </div>
                </dl>
              </section>
            </div>
          ) : activeModal === 'about' ? (
            isOverview ? (
              <div className="divide-y divide-slate-200/80 text-xs sm:text-[13.5px] leading-relaxed text-slate-700">
                <section className="pb-5 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <img
                      src="/doae_logo.png"
                      alt="สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร"
                      className="w-11 h-11 object-contain shrink-0 select-none"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm sm:text-[16px] leading-snug">
                        {SYSTEM_OVERVIEW.agencyTitle}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {SYSTEM_OVERVIEW.agencySubtitle}
                      </p>
                    </div>
                  </div>

                  <dl className="space-y-2.5">
                    {SYSTEM_OVERVIEW.items.map(item => (
                      <div key={item.label} className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                        <dt className="font-semibold text-slate-500">{item.label}</dt>
                        <dd className="text-slate-800">{item.text}</dd>
                      </div>
                    ))}
                    {SYSTEM_OVERVIEW.links.map(link => (
                      <div key={link.href} className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                        <dt className="font-semibold text-slate-500">{link.topic}</dt>
                        <dd>
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-2 transition"
                          >
                            <span>{link.displayUrl}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section className="pt-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-slate-900 text-sm sm:text-[15px]">
                      ข้อมูลรุ่นเวอร์ชันและการเผยแพร่
                    </h4>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      Tag {SYSTEM_RELEASE.gitTag}
                    </span>
                  </div>

                  <dl className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                      <dt className="font-semibold text-slate-500">รุ่นระบบเว็บ (Frontend)</dt>
                      <dd className="font-semibold text-slate-900 tabular-nums">{SYSTEM_RELEASE.version}</dd>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                      <dt className="font-semibold text-slate-500">รุ่นฐานข้อมูล (GAS Backend)</dt>
                      <dd className="text-slate-800 tabular-nums">{SYSTEM_RELEASE.gasVersion} (แยกเวอร์ชันอิสระ)</dd>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                      <dt className="font-semibold text-slate-500">วันที่เผยแพร่รุ่นล่าสุด</dt>
                      <dd className="text-slate-800">{SYSTEM_RELEASE.releasedThai} ({SYSTEM_RELEASE.environmentLabel})</dd>
                    </div>
                    {SYSTEM_RELEASE.publicRepoUrl && (
                      <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                        <dt className="font-semibold text-slate-500">GitHub</dt>
                        <dd>
                          <a
                            href={SYSTEM_RELEASE.publicRepoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-medium text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-2 transition"
                          >
                            <img
                              src="/icons/github.svg"
                              alt=""
                              aria-hidden="true"
                              className="w-4 h-4 object-contain shrink-0 select-none"
                            />
                            <span>{SYSTEM_RELEASE.publicRepoDisplay}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        </dd>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                      <dt className="font-semibold text-slate-500">ลิขสิทธิ์ซอร์สโค้ด</dt>
                      <dd className="space-y-1">
                        <div className="font-semibold text-slate-900">{SYSTEM_RELEASE.sourceCodeLicense}</div>
                        <p className="text-xs text-slate-500 leading-relaxed">{SYSTEM_RELEASE.sourceCodeNotice}</p>
                      </dd>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-1 sm:gap-x-5">
                      <dt className="font-semibold text-slate-500">สาระสำคัญของรุ่นล่าสุด</dt>
                      <dd>
                        <ul className="space-y-1.5 text-slate-700">
                          {SYSTEM_RELEASE.highlights.map((note, idx) => (
                            <li key={idx}>{note}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>
            ) : (
              <div className="divide-y divide-slate-200/80 text-xs sm:text-[13.5px] leading-relaxed text-slate-700">
                <section className="pb-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-bold text-slate-900 text-sm sm:text-[15px]">
                      {moduleLicense.scopeTitle}
                    </h4>
                    {renderOfficialSeal(moduleLicense.seal, 'md')}
                  </div>
                  <dl className="space-y-2.5">
                    {moduleLicense.scopeItems.map(item => (
                      <div key={item.label} className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
                        <dt className="font-semibold text-slate-500">{item.label}</dt>
                        <dd className="text-slate-800">{item.text}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section className="pt-5 space-y-3.5">
                  <h4 className="font-bold text-slate-900 text-sm sm:text-[15px]">
                    เอกสารใบอนุญาตและเงื่อนไขการใช้ข้อมูล
                  </h4>
                  <LicenseSpecBlock entry={moduleLicense} showTitleRow={false} />
                </section>
              </div>
            )
          ) : activeModal === 'licenses' ? (
            <div className="space-y-3 text-slate-700">
              <p className="text-xs sm:text-[13.5px] text-slate-500 leading-relaxed pb-1">
                เอกสารใบอนุญาตข้อมูลราชการ ข้อมูลเปิดภาครัฐ และซอฟต์แวร์โอเพนซอร์สของทุกโมดูลในระบบ คลิกที่แต่ละรายการเพื่อเปิดดูรายละเอียดและแหล่งตรวจสอบต้นทาง
              </p>

              <div className="divide-y divide-slate-200/80">
                {LICENSE_ACCORDION_ORDER.map(key => {
                  const entry = MODULE_LICENSES[key];
                  if (!entry) return null;
                  const expanded = openLicenseKey === key;
                  return (
                    <div key={key}>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setOpenLicenseKey(expanded ? null : key)}
                        className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:text-slate-950 transition-colors cursor-pointer"
                      >
                        <span className="font-bold text-slate-900 text-xs sm:text-[14.5px]">
                          {entry.moduleName}
                        </span>
                        <div className="flex items-center gap-3 shrink-0">
                          {!expanded && (
                            entry.seal ? (
                              renderOfficialSeal(entry.seal, 'sm')
                            ) : (
                              <span className="hidden sm:inline text-xs font-medium text-slate-500">
                                {entry.shortLicenseLabel}
                              </span>
                            )
                          )}
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                              expanded ? 'rotate-180 text-slate-800' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {expanded && (
                        <div className="pb-5 pt-1">
                          <LicenseSpecBlock entry={entry} showTitleRow />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center py-2">
              <img
                src="/admin_avatar.png?v=2"
                alt={ADMIN_CONTACT_NAME || 'ผู้ดูแลระบบสารสนเทศ'}
                className="h-32 sm:h-36 w-auto object-contain select-none mb-3"
              />
              <div className="space-y-1">
                <div className="font-bold text-lg sm:text-xl text-slate-800">
                  {ADMIN_CONTACT_NAME || 'ผู้ดูแลระบบสารสนเทศ'}
                </div>
                <div className="text-xs sm:text-sm text-slate-500">กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</div>
              </div>
              {ADMIN_CONTACT_PHONE && ADMIN_CONTACT_TEL ? (
                <a
                  href={`tel:${ADMIN_CONTACT_TEL}`}
                  className="mt-5 inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base shadow-[0_8px_20px_-6px_rgba(16,185,129,0.5)] hover:shadow-[0_12px_24px_-6px_rgba(16,185,129,0.55)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" />
                  <span>โทร. {ADMIN_CONTACT_PHONE}</span>
                </a>
              ) : (
                <a
                  href="https://sisaket.doae.go.th"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base shadow-[0_8px_20px_-6px_rgba(16,185,129,0.5)] hover:shadow-[0_12px_24px_-6px_rgba(16,185,129,0.55)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" />
                  <span>ติดต่อสำนักงานเกษตรจังหวัดศรีสะเกษ</span>
                </a>
              )}
            </div>
          )}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-white to-transparent z-10" />
        </div>

        {activeModal !== 'contact' && (
          <div className="px-6 sm:px-7 pt-2.5 pb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-xs text-slate-400 font-medium shrink-0">
            <span>กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ</span>
            <span>© 2569 กรมส่งเสริมการเกษตร · สงวนสิทธิ์ทุกประการ</span>
          </div>
        )}
      </div>
    </div>
  );
}
