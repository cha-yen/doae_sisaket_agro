import React, { useEffect, useState } from 'react';
import DiamondLoader from './DiamondLoader';
import WelcomeCloudsCanvas from './WelcomeCloudsCanvas';
import {
  WELCOME_DISPLAY_MS,
  WELCOME_MAX_WAIT_MS,
  WELCOME_FADE_MS,
  canDismissWelcomeSplash,
  markWelcomeSplashSeen,
  shouldShowWelcomeSplash
} from '../utils/welcomeSplash';

export default function WelcomeSplashScreen({ initialRoute = '/', initialDataReady = true }) {
  const [phase, setPhase] = useState(() =>
    shouldShowWelcomeSplash(initialRoute) ? 'visible' : 'gone'
  );
  const [animationElapsed, setAnimationElapsed] = useState(false);
  const [deadlineElapsed, setDeadlineElapsed] = useState(false);
  const canLeave = canDismissWelcomeSplash(animationElapsed, initialDataReady, deadlineElapsed);

  useEffect(() => {
    if (phase !== 'visible') return undefined;
    markWelcomeSplashSeen();

    const fadeTimer = setTimeout(() => {
      setAnimationElapsed(true);
    }, WELCOME_DISPLAY_MS);
    const deadlineTimer = setTimeout(() => {
      setDeadlineElapsed(true);
    }, WELCOME_MAX_WAIT_MS);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(deadlineTimer);
    };
  }, [phase]);

  useEffect(() => {
    if (phase === 'visible' && canLeave) setPhase('leaving');
  }, [phase, canLeave]);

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
      className={`no-print fixed inset-0 z-[10000] flex items-center justify-center bg-[#EAF5F4] select-none overflow-hidden px-6 transition-all duration-500 ease-out ${
        isLeaving ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100 pointer-events-auto'
      }`}
    >
      <WelcomeCloudsCanvas />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 46%, rgba(255, 255, 255, 0.34) 0%, rgba(248, 252, 255, 0.14) 26%, transparent 52%)'
        }}
      />

      <div className="relative flex flex-col items-center text-center max-w-3xl mx-auto -translate-y-2 sm:-translate-y-4">
        <img
          src="/doae_logo.png"
          alt="กรมส่งเสริมการเกษตร"
          width={144}
          height={144}
          decoding="async"
          className="w-28 h-28 sm:w-36 sm:h-36 object-contain drop-shadow-[0_12px_28px_rgba(5,150,105,0.16)] welcome-logo"
        />

        <h1 className="mt-6 text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-slate-900 tracking-tight leading-tight welcome-title">
          ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ
        </h1>

        <p className="mt-2.5 text-lg sm:text-xl lg:text-[22px] font-semibold text-slate-700 leading-relaxed welcome-subtitle">
          สำนักงานเกษตรจังหวัดศรีสะเกษ กรมส่งเสริมการเกษตร
        </p>

        <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-500 welcome-unit">
          กลุ่มยุทธศาสตร์และสารสนเทศ
        </p>

        <div className="mt-8 sm:mt-10 welcome-unit">
          <DiamondLoader />
        </div>
      </div>
    </div>
  );
}
