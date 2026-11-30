import React from 'react';
import SpeederLoader from './SpeederLoader';
import { FileSpreadsheet, Printer } from 'lucide-react';

export default function ScreenLoaderOverlay({
  show,
  type = 'main',
  message = 'กำลังโหลดข้อมูลพืชเศรษฐกิจจังหวัดศรีสะเกษ...',
  subMessage = 'สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร',
  children
}) {
  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-md transition-all duration-300 animate-fadeIn select-none p-4"
    >
      <div className="flex flex-col items-center justify-center max-w-md mx-auto text-center">
        <div className="relative mb-5 flex items-center justify-center">
          {children ? (
            children
          ) : type === 'excel' ? (
            <div className="relative flex items-center justify-center w-24 h-24">
              <div className="absolute inset-0 rounded-2xl border-2 border-emerald-500/30 animate-ping [animation-duration:2s]" />
              <div className="w-16 h-16 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.35)]">
                <FileSpreadsheet className="w-8 h-8 text-emerald-400 animate-pulse" />
              </div>
            </div>
          ) : type === 'pdf' ? (
            <div className="relative flex items-center justify-center w-24 h-24">
              <div className="absolute inset-0 rounded-2xl border-2 border-rose-500/30 animate-ping [animation-duration:2s]" />
              <div className="w-16 h-16 rounded-2xl bg-rose-950/80 border border-rose-500/40 flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.35)]">
                <Printer className="w-8 h-8 text-rose-400 animate-pulse" />
              </div>
            </div>
          ) : (
            <SpeederLoader color="#34d399" />
          )}
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight drop-shadow-sm">
            {message}
          </h3>
          <p className="text-xs sm:text-sm font-medium text-emerald-400 tracking-wide">
            {subMessage}
          </p>
        </div>

        <div className="w-36 h-1 bg-slate-800/80 rounded-full mt-5 overflow-hidden">
          <div
            className="w-full h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full animate-[shimmer_1.4s_infinite_linear]"
            style={{
              backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.7) 50%, transparent 100%)',
              backgroundSize: '200% 100%'
            }}
          />
        </div>
      </div>
    </div>
  );
}
