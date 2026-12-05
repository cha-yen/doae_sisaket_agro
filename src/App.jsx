import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import OverviewModule from './modules/overview/OverviewModule';
import ScreenLoaderOverlay from './shared/components/ScreenLoaderOverlay';

const CropsModule = lazy(() => import('./modules/crops/CropsModule'));

function resolveRoutePath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  return clean === '/crops' ? '/crops' : '/';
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
    document.title = route === '/crops'
      ? 'ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด | ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ'
      : 'ศูนย์ข้อมูลการเกษตรจังหวัดศรีสะเกษ | สำนักงานเกษตรจังหวัดศรีสะเกษ';
  }, [route]);

  if (route === '/crops') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#F4F6FA]">
            <ScreenLoaderOverlay show={true} type="main" message="กำลังเปิดระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด..." />
          </div>
        }
      >
        <CropsModule onBackHome={() => navigate('/')} />
      </Suspense>
    );
  }

  return <OverviewModule onOpenCrops={() => navigate('/crops')} />;
}
