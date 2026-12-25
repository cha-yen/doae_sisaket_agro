import { useState, useEffect, useRef } from 'react';

export function useAnimatedCounter(targetValue, duration = 900, decimals = 0, enabled = true) {
  const [displayValue, setDisplayValue] = useState(0);
  const startValueRef = useRef(0);
  const startTimeRef = useRef(null);
  const targetRef = useRef(targetValue);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      setDisplayValue(0);
      startValueRef.current = 0;
      return;
    }

    const numericTarget = Number(targetValue);
    const safeTarget = Number.isFinite(numericTarget) ? numericTarget : 0;
    targetRef.current = safeTarget;
    startValueRef.current = displayValue;
    startTimeRef.current = null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (prefersReducedMotion || startValueRef.current === targetRef.current) {
      setDisplayValue(targetRef.current);
      return;
    }

    const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

    const step = timestamp => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      const eased = easeOutCubic(progress);
      const current = startValueRef.current + (targetRef.current - startValueRef.current) * eased;

      const factor = Math.pow(10, decimals);
      setDisplayValue(Math.round(current * factor) / factor);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplayValue(targetRef.current);
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [targetValue, duration, decimals, enabled]);

  return displayValue;
}
