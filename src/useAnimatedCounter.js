import { useState, useEffect, useRef } from 'react';

export function useAnimatedCounter(targetValue, duration = 650, decimals = 0) {
  const [displayValue, setDisplayValue] = useState(targetValue || 0);
  const startValueRef = useRef(targetValue || 0);
  const startTimeRef = useRef(null);
  const targetRef = useRef(targetValue);
  const rafRef = useRef(null);

  useEffect(() => {
    targetRef.current = targetValue || 0;
    startValueRef.current = displayValue;
    startTimeRef.current = null;

    if (startValueRef.current === targetRef.current) {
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
  }, [targetValue, duration, decimals]);

  return displayValue;
}
