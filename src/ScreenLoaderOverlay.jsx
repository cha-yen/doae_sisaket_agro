import React from 'react';

export default function ScreenLoaderOverlay({
  show,
  message = 'กำลังโหลดข้อมูลพืชเศรษฐกิจจังหวัดศรีสะเกษ...',
  subMessage = 'สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร',
  children
}) {
  if (!show) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-md transition-all duration-300 animate-fadeIn select-none"
    >
      <div className="relative flex flex-col items-center justify-center p-8 sm:p-10 rounded-3xl bg-white/95 dark:bg-slate-900/95 border border-emerald-500/20 shadow-[0_25px_60px_-15px_rgba(6,95,70,0.35)] max-w-sm mx-4 text-center">
        {/* Custom Loader Animation Slot */}
        <div className="relative mb-6 flex items-center justify-center">
          {children ? (
            children
          ) : (
            <div className="relative flex items-center justify-center w-20 h-20">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
              <div className="absolute inset-2 rounded-full border-2 border-emerald-400/30 border-b-emerald-400 animate-spin [animation-duration:1.5s] [animation-direction:reverse]" />
              <img
                src="/doae_logo.png"
                alt="DOAE Emblem"
                className="w-10 h-10 object-contain drop-shadow-sm animate-pulse [animation-duration:2s]"
              />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            {message}
          </h3>
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {subMessage}
          </p>
        </div>

        <div className="w-36 h-1 bg-slate-100 dark:bg-slate-800 rounded-full mt-5 overflow-hidden">
          <div className="w-full h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full animate-[shimmer_1.4s_infinite_linear]"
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
