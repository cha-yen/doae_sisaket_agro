import React, { useState, useEffect } from 'react';
import SpeederLoader from './SpeederLoader';
import { FileSpreadsheet, Printer } from 'lucide-react';

export default function ScreenLoaderOverlay({
  show,
  type = 'main',
  message = 'กำลังโหลดข้อมูลพืชเศรษฐกิจจังหวัดศรีสะเกษ...',
  children
}) {
  const [dots, setDots] = useState(1);
  const [mounted, setMounted] = useState(show);
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    if (show) {
      setMounted(true);
      const raf = requestAnimationFrame(() => {
        setVisible(true);
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setVisible(false);
      const timer = setTimeout(() => {
        setMounted(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [show]);

  useEffect(() => {
    if (!mounted) return;
    const timer = setInterval(() => {
      setDots(prev => (prev % 3) + 1);
    }, 400);
    return () => clearInterval(timer);
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mounted]);

  if (!mounted) return null;

  const cleanMessage = (message || '').replace(/\.{1,3}$/, '').trim();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-slate-900/45 backdrop-blur-2xl select-none p-4 transition-all duration-400 ease-out ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className={`flex flex-col items-center justify-center max-w-md mx-auto text-center -translate-y-6 sm:-translate-y-8 transition-all duration-400 ease-out ${
        visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}>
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

        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight drop-shadow-sm flex items-center justify-center">
          <span>{cleanMessage}</span>
          <span className="inline-block w-8 text-left font-mono text-emerald-400 font-extrabold text-lg sm:text-xl ml-1">
            {'.'.repeat(dots)}
          </span>
        </h3>
      </div>
    </div>
  );
}
