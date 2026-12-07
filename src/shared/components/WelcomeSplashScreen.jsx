import React, { useEffect, useState } from 'react';
import {
  WELCOME_DISPLAY_MS,
  WELCOME_FADE_MS,
  markWelcomeSplashSeen,
  shouldShowWelcomeSplash
} from '../utils/welcomeSplash';

export default function WelcomeSplashScreen({ initialRoute = '/' }) {
  const [phase, setPhase] = useState(() =>
    shouldShowWelcomeSplash(initialRoute) ? 'visible' : 'gone'
  );

  useEffect(() => {
    if (phase !== 'visible') return undefined;
    markWelcomeSplashSeen();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const holdMs = prefersReduced ? 400 : WELCOME_DISPLAY_MS;

    const fadeTimer = setTimeout(() => {
      setPhase('leaving');
    }, holdMs);

    return () => clearTimeout(fadeTimer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'leaving') return undefined;
    const unmountTimer = setTimeout(() => {
      setPhase('gone');
    }, WELCOME_FADE_MS);
    return () => clearTimeout(unmountTimer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'visible') return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [phase]);

  if (phase === 'gone') return null;

  const isLeaving = phase === 'leaving';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ"
      className={`no-print fixed inset-0 z-[10000] flex items-center justify-center bg-[#F8FAFC] select-none overflow-hidden px-6 transition-all duration-500 ease-out ${
        isLeaving ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100 pointer-events-auto'
      }`}
    >
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-[460px] h-[460px]"
        style={{
          background:
            'radial-gradient(circle at top right, rgba(16, 185, 129, 0.14) 0%, rgba(16, 185, 129, 0.03) 45%, transparent 72%)'
        }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 w-[460px] h-[460px]"
        style={{
          background:
            'radial-gradient(circle at bottom left, rgba(14, 165, 233, 0.12) 0%, rgba(14, 165, 233, 0.02) 45%, transparent 72%)'
        }}
      />

      <div className="relative flex flex-col items-center text-center max-w-lg mx-auto -translate-y-4 sm:-translate-y-6">
        <img
          src="/doae_logo.png"
          alt="กรมส่งเสริมการเกษตร"
          width={88}
          height={88}
          decoding="async"
          className="w-20 h-20 sm:w-[88px] sm:h-[88px] object-contain welcome-logo"
        />

        <h1 className="mt-5 text-xl sm:text-2xl lg:text-[26px] font-extrabold text-slate-900 tracking-tight leading-snug welcome-title">
          ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ
        </h1>

        <p className="mt-1.5 text-sm sm:text-[15px] font-semibold text-slate-600 leading-relaxed welcome-subtitle">
          สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร
        </p>

        <p className="mt-1 text-xs sm:text-[13px] font-medium text-slate-400 welcome-unit">
          กลุ่มยุทธศาสตร์และสารสนเทศ
        </p>

        <div className="mt-6 w-36 sm:w-44 h-[2px] rounded-full bg-slate-200/80 overflow-hidden">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-500 origin-left welcome-bar" />
        </div>
      </div>
    </div>
  );
}
