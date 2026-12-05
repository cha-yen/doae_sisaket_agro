import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import OverviewModule from './modules/overview/OverviewModule';
import ScreenLoaderOverlay from './shared/components/ScreenLoaderOverlay';

const CropsModule = lazy(() => import('./modules/crops/CropsModule'));
const WeatherModule = lazy(() => import('./modules/weather/WeatherModule'));
const EnvironmentModule = lazy(() => import('./modules/environment/EnvironmentModule'));

const VALID_ROUTES = new Set(['/', '/crops', '/weather', '/environment']);

const ROUTE_TITLES = {
  '/': 'ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ | สำนักงานเกษตรจังหวัดศรีสะเกษ',
  '/crops': 'ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด | ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ',
  '/weather': 'สภาพอากาศและพยากรณ์ 22 อำเภอ | ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ',
  '/environment': 'คุณภาพอากาศและฝุ่น PM2.5 | ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ'
};

function resolveRoutePath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  return VALID_ROUTES.has(clean) ? clean : '/';
}

function LazyFallback({ message }) {
  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      <ScreenLoaderOverlay show={true} type="main" message={message} />
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState(() =>
    typeof window !== 'undefined' ? resolveRoutePath(window.location.pathname) : '/'
  );

  const navigate = useCallback(targetPath => {
    const nextRoute = resolveRoutePath(targetPath);
    if (typeof window !== 'undefined' && resolveRoutePath(window.location.pathname) !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(resolveRoutePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[route] || ROUTE_TITLES['/'];
  }, [route]);

  if (route === '/crops') {
    return (
      <Suspense fallback={<LazyFallback message="กำลังเปิดระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด..." />}>
        <CropsModule onBackHome={() => navigate('/')} />
      </Suspense>
    );
  }

  if (route === '/weather') {
    return (
      <Suspense fallback={<LazyFallback message="กำลังเปิดข้อมูลสภาพอากาศ 22 อำเภอจังหวัดศรีสะเกษ..." />}>
        <WeatherModule onBackHome={() => navigate('/')} />
      </Suspense>
    );
  }

  if (route === '/environment') {
    return (
      <Suspense fallback={<LazyFallback message="กำลังเปิดข้อมูลคุณภาพอากาศและฝุ่น PM2.5..." />}>
        <EnvironmentModule onBackHome={() => navigate('/')} />
      </Suspense>
    );
  }

  return <OverviewModule onNavigate={navigate} />;
}
