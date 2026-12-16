import React from 'react';
import { ExternalLink } from 'lucide-react';

export function renderOfficialSeal(seal, size = 'md') {
  if (!seal) return null;
  if (seal.kind === 'doae') {
    const cls = size === 'sm' ? 'w-6 h-6 object-contain shrink-0 select-none' : 'w-9 h-9 object-contain shrink-0 select-none';
    return <img src={seal.src} alt={seal.alt} className={cls} />;
  }
  return null;
}

export default function LicenseSpecBlock({ entry, showTitleRow = true }) {
  if (!entry) return null;

  return (
    <div className="space-y-4 text-xs sm:text-[13.5px] leading-relaxed text-slate-700">
      {showTitleRow && (
        <div className="flex items-center justify-between gap-4">
          <div className="font-semibold text-slate-900 text-xs sm:text-[14px]">
            {entry.licenseTitle}
          </div>
          {renderOfficialSeal(entry.seal, 'md')}
        </div>
      )}

      {entry.scopeItems?.length > 0 && (
        <dl className="space-y-2.5 pb-3 border-b border-slate-200/70">
          {entry.scopeItems.map(item => (
            <div key={item.label} className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
              <dt className="font-semibold text-slate-500">{item.label}</dt>
              <dd className="text-slate-800">{item.text}</dd>
            </div>
          ))}
        </dl>
      )}

      <dl className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
          <dt className="font-semibold text-slate-500">ประเภทใบอนุญาต</dt>
          <dd className="text-slate-800">{entry.licenseMeta.licenseType}</dd>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
          <dt className="font-semibold text-slate-500">เจ้าของข้อมูล / ผู้ทรงสิทธิ์</dt>
          <dd className="text-slate-800">{entry.licenseMeta.owner}</dd>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-0.5 sm:gap-x-5">
          <dt className="font-semibold text-slate-500">เงื่อนไขการใช้งาน</dt>
          <dd className="text-slate-800">{entry.licenseMeta.usageTerms}</dd>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-1 sm:gap-x-5">
          <dt className="font-semibold text-slate-500">รูปแบบการอ้างอิง</dt>
          <dd className="border-l-2 border-slate-300 pl-3 text-slate-600">
            {entry.licenseMeta.attributionNotice}
          </dd>
        </div>

        {entry.links?.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-[175px_1fr] gap-y-1 sm:gap-x-5">
            <dt className="font-semibold text-slate-500">เอกสารและลิงก์อ้างอิง</dt>
            <dd>
              <ul className="space-y-1.5">
                {entry.links.map(link => (
                  <li key={link.href} className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="font-medium text-slate-700">{link.topic}:</span>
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
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
