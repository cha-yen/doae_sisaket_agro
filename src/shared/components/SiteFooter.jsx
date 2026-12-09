import React from 'react';
import { ExternalLink } from 'lucide-react';
import { SYSTEM_RELEASE } from '../constants/pageAttribution.js';

export default function SiteFooter({
  pageContext = 'overview',
  sourceNote = '',
  onOpenModal
}) {
  const isOverview = pageContext === 'overview';
  const isCrops = pageContext === 'crops';
  const releaseTagHref = SYSTEM_RELEASE.publicRepoUrl
    ? `${SYSTEM_RELEASE.publicRepoUrl.replace(/\/+$/, '')}/releases/tag/${SYSTEM_RELEASE.gitTag}`
    : '';

  return (
    <footer className="mt-10 w-full bg-white border-t border-slate-200/70 text-slate-600">
      <div className="max-w-[1560px] mx-auto px-4 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/doae_logo.png"
              alt="สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร"
              className="w-9 h-9 object-contain shrink-0 select-none"
            />
            <div className="min-w-0">
              <div className="font-bold text-sm text-slate-900 leading-snug">
                ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ
              </div>
              <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                กลุ่มยุทธศาสตร์และสารสนเทศ สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร
              </div>
            </div>
          </div>

          <nav
            aria-label="ลิงก์ข้อมูลและนโยบายระบบ"
            className="no-print flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600"
          >
            {onOpenModal && isOverview && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenModal('about')}
                  className="hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  เกี่ยวกับระบบ
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('licenses')}
                  className="hover:text-emerald-700 transition-colors cursor-pointer"
                >
                  ใบอนุญาตและแหล่งอ้างอิง
                </button>
              </>
            )}
            {onOpenModal && !isOverview && (
              <button
                type="button"
                onClick={() => onOpenModal('about')}
                className="hover:text-emerald-700 transition-colors cursor-pointer"
              >
                ข้อมูลและใบอนุญาต
              </button>
            )}
            {onOpenModal && isCrops && (
              <button
                type="button"
                onClick={() => onOpenModal('manual')}
                className="hover:text-emerald-700 transition-colors cursor-pointer"
              >
                คู่มือระบบ
              </button>
            )}
            {onOpenModal && (
              <button
                type="button"
                onClick={() => onOpenModal('contact')}
                className="hover:text-emerald-700 transition-colors cursor-pointer"
              >
                ติดต่อผู้ดูแลระบบ
              </button>
            )}
            <a
              href="https://sisaket.doae.go.th"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-2 transition-colors"
            >
              <span>sisaket.doae.go.th</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </nav>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400 font-medium">
          <span className="leading-relaxed">
            {sourceNote || 'เผยแพร่เฉพาะข้อมูลสถิติระดับอำเภอตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562'}
          </span>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 shrink-0 tabular-nums">
            {releaseTagHref ? (
              <a
                href={releaseTagHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-emerald-700 hover:underline underline-offset-2 transition-colors"
              >
                {SYSTEM_RELEASE.version}
              </a>
            ) : (
              <span className="text-slate-500">{SYSTEM_RELEASE.version}</span>
            )}
            <span aria-hidden="true">·</span>
            <span>© 2569 กรมส่งเสริมการเกษตร</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
