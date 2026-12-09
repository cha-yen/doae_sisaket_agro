import { useCallback, useEffect, useRef, useState } from 'react';

export const MIN_CURTAIN_MS = 1000;
export const CURTAIN_COVER_MS = 220;
export const BACK_FADE_MS = 150;
export const MAX_CURTAIN_MS = 10000;

export const VALID_ROUTES = new Set(['/', '/crops', '/weather', '/environment', '/water', '/market']);

export const ROUTE_TITLES = {
  '/': 'ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ | สำนักงานเกษตรจังหวัดศรีสะเกษ',
  '/crops': 'ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด | ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ',
  '/weather': 'สภาพอากาศและพยากรณ์ 22 อำเภอ | ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ',
  '/environment': 'คุณภาพอากาศและฝุ่น PM2.5 | ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ',
  '/water': 'สถานการณ์น้ำ อ่างเก็บน้ำ และฝนสะสม | ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ',
  '/market': 'ราคาสินค้าเกษตรและฐานข้อมูล สศก. | ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ'
};

export const ROUTE_LOADING_MESSAGES = {
  '/crops': 'กำลังโหลดข้อมูลพืชเศรษฐกิจจังหวัดศรีสะเกษ...',
  '/weather': 'กำลังโหลดข้อมูลสภาพอากาศ 22 อำเภอจังหวัดศรีสะเกษ...',
  '/environment': 'กำลังโหลดข้อมูลคุณภาพอากาศและฝุ่น PM2.5 ทั้ง 22 อำเภอ...',
  '/water': 'กำลังโหลดข้อมูลสถานการณ์น้ำ อ่างเก็บน้ำ และฝนสะสม จ.ศรีสะเกษ...',
  '/market': 'กำลังโหลดข้อมูลราคาสินค้าเกษตรและบัญชีข้อมูล สศก....'
};

export function resolveRoutePath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  return VALID_ROUTES.has(clean) ? clean : '/';
}

export function useRouteTransition(initialRoute) {
  const [route, setRoute] = useState(initialRoute);
  const [displayedRoute, setDisplayedRoute] = useState(initialRoute);
  const [isLeaving, setIsLeaving] = useState(false);
  const [curtain, setCurtain] = useState(() =>
    initialRoute !== '/'
      ? { active: true, immediate: true, message: ROUTE_LOADING_MESSAGES[initialRoute] || '' }
      : { active: false, immediate: false, message: '' }
  );

  const navIdRef = useRef(0);
  const initialRouteRef = useRef(initialRoute);
  const curtainStartRef = useRef(Date.now());
  const swapTimerRef = useRef(null);
  const liftTimerRef = useRef(null);
  const safetyTimerRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (swapTimerRef.current) {
      clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (liftTimerRef.current) {
      clearTimeout(liftTimerRef.current);
      liftTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const dismissCurtain = useCallback(() => {
    clearTimers();
    setIsLeaving(false);
    setCurtain(prev => (prev.active ? { ...prev, active: false, immediate: false } : prev));
  }, [clearTimers]);

  useEffect(() => {
    if (initialRouteRef.current !== '/') {
      safetyTimerRef.current = setTimeout(() => {
        setCurtain(prev => (prev.active ? { ...prev, active: false, immediate: false } : prev));
      }, MAX_CURTAIN_MS);
    }
    return clearTimers;
  }, [clearTimers]);

  const transitionTo = useCallback(nextRoute => {
    setRoute(nextRoute);
    if (nextRoute === displayedRoute) {
      clearTimers();
      setIsLeaving(false);
      setCurtain(prev => (prev.active ? { ...prev, active: false, immediate: false } : prev));
      return;
    }

    clearTimers();
    navIdRef.current += 1;
    const currentNavId = navIdRef.current;

    if (nextRoute === '/') {
      setCurtain(prev => (prev.active ? { ...prev, active: false, immediate: false } : prev));
      setIsLeaving(true);
      swapTimerRef.current = setTimeout(() => {
        if (navIdRef.current !== currentNavId) return;
        setDisplayedRoute('/');
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
        setIsLeaving(false);
      }, BACK_FADE_MS);
      return;
    }

    setIsLeaving(false);
    curtainStartRef.current = Date.now();
    setCurtain({
      active: true,
      immediate: false,
      message: ROUTE_LOADING_MESSAGES[nextRoute] || 'กำลังโหลดข้อมูล...'
    });

    swapTimerRef.current = setTimeout(() => {
      if (navIdRef.current !== currentNavId) return;
      setDisplayedRoute(nextRoute);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
    }, CURTAIN_COVER_MS);

    safetyTimerRef.current = setTimeout(() => {
      if (navIdRef.current !== currentNavId) return;
      setCurtain(prev => (prev.active ? { ...prev, active: false, immediate: false } : prev));
    }, MAX_CURTAIN_MS);
  }, [clearTimers, displayedRoute]);

  const notifyRouteReady = useCallback(() => {
    const currentNavId = navIdRef.current;
    const elapsed = Date.now() - curtainStartRef.current;
    const remaining = Math.max(0, MIN_CURTAIN_MS - elapsed);

    if (liftTimerRef.current) clearTimeout(liftTimerRef.current);
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    liftTimerRef.current = setTimeout(() => {
      if (navIdRef.current !== currentNavId) return;
      setCurtain(prev => ({ ...prev, active: false, immediate: false }));
    }, remaining);
  }, []);

  return {
    route,
    displayedRoute,
    isLeaving,
    curtain,
    transitionTo,
    notifyRouteReady,
    dismissCurtain
  };
}
