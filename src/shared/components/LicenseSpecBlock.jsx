import React from 'react';
import { ExternalLink } from 'lucide-react';

export default function LicenseSpecBlock({ entry, compact = false }) {
  if (!entry) return null;

  return (
    <div className={compact ? 'space-y-3 text-xs sm:text-[13.5px] leading-relaxed' : 'space-y-3.5 text-xs sm:text-[13.5px] leading-relaxed'}>
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-white/90 border border-emerald-200/70 px-3.5 py-2.5">
        {entry.showDoaeEmblem && (
          <img
            src="/doae_logo.png"
            alt="กรมส่งเสริมการเกษตร"
            className="w-8 h-8 object-contain shrink-0 select-none"
          />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(entry.licenseBadges || []).map(code => (
              <span
                key={code}
                className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold tracking-wide uppercase bg-slate-800 text-white"
              >
                {code}
              </span>
            ))}
          </div>
          <div className="font-bold text-slate-800 text-xs sm:text-[14px]">
            {entry.licenseTitle}
          </div>
        </div>
      </div>

      <dl className="space-y-2 text-slate-700">
        <div>
          <dt className="inline font-bold text-slate-800">ประเภทใบอนุญาต: </dt>
          <dd className="inline">{entry.licenseMeta.licenseType}</dd>
        </div>
        <div>
          <dt className="inline font-bold text-slate-800">เจ้าของข้อมูล / ผู้ทรงสิทธิ์: </dt>
          <dd className="inline">{entry.licenseMeta.owner}</dd>
        </div>
        <div>
          <dt className="inline font-bold text-slate-800">เงื่อนไขการใช้งาน: </dt>
          <dd className="inline">{entry.licenseMeta.usageTerms}</dd>
        </div>
        <div className="pt-0.5">
          <dt className="font-bold text-slate-800 mb-1">รูปแบบการอ้างอิงแหล่งที่มา (Attribution Notice):</dt>
          <dd className="rounded-xl bg-white/85 border border-emerald-200/60 px-3 py-2 text-slate-700 text-xs">
            {entry.licenseMeta.attributionNotice}
          </dd>
        </div>
      </dl>

      {entry.links?.length > 0 && (
        <div className="space-y-1.5 pt-0.5">
          <div className="font-bold text-emerald-950 text-xs sm:text-[13.5px]">
            {entry.linksHeading || 'เอกสารและลิงก์อ้างอิง'}
          </div>
          <ul className="space-y-1 text-slate-700">
            {entry.links.map(link => (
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
  );
}
