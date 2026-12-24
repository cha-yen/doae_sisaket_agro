import { useEffect } from 'react';

export function lockBodyScroll(body) {
  if (!body || !body.dataset || !body.style) return;
  const prevCount = Number(body.dataset.scrollLockCount || 0);
  if (prevCount === 0) {
    body.dataset.scrollLockPrevOverflow = body.style.overflow;
  }
  body.dataset.scrollLockCount = String(prevCount + 1);
  body.style.overflow = 'hidden';
}

export function unlockBodyScroll(body) {
  if (!body || !body.dataset || !body.style) return;
  const nextCount = Math.max(0, Number(body.dataset.scrollLockCount || 1) - 1);
  if (nextCount === 0) {
    const prevOverflow = body.dataset.scrollLockPrevOverflow ?? '';
    delete body.dataset.scrollLockCount;
    delete body.dataset.scrollLockPrevOverflow;
    if (body.style.overflow === 'hidden') {
      body.style.overflow = prevOverflow;
    }
  } else {
    body.dataset.scrollLockCount = String(nextCount);
  }
}

export function useBodyScrollLock(locked) {
  useEffect(() => {
    if (!locked || typeof document === 'undefined' || !document.body) return undefined;
    lockBodyScroll(document.body);
    return () => {
      unlockBodyScroll(document.body);
    };
  }, [locked]);
}
