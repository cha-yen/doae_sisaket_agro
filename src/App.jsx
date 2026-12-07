import React, { Suspense, lazy, useCallback, useEffect } from 'react';
import OverviewModule from './modules/overview/OverviewModule';
import ScreenLoaderOverlay from './shared/components/ScreenLoaderOverlay';
import WelcomeSplashScreen from './shared/components/WelcomeSplashScreen';
import {
  ROUTE_TITLES,
  resolveRoutePath,
  useRouteTransition
} from './shared/hooks/useRouteTransition';

const CropsModule = lazy(() => import('./modules/crops/CropsModule'));
const WeatherModule = lazy(() => import('./modules/weather/WeatherModule'));
const EnvironmentModule = lazy(() => import('./modules/environment/EnvironmentModule'));

function BlankStage() {
  return <div className="min-h-screen bg-[#F4F6FA]" />;
}

export default function App() {
  const initialRoute = typeof window !== 'undefined' ? resolveRoutePath(window.location.pathname) : '/';
  const {
    route,
    displayedRoute,
    isLeaving,
    curtain,
    transitionTo,
    notifyRouteReady
  } = useRouteTransition(initialRoute);

  const navigate = useCallback(targetPath => {
    const nextRoute = resolveRoutePath(targetPath);
    if (typeof window !== 'undefined' && resolveRoutePath(window.location.pathname) !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    transitionTo(nextRoute);
  }, [transitionTo]);

  useEffect(() => {
    const handlePopState = () => transitionTo(resolveRoutePath(window.location.pathname));
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [transitionTo]);

  useEffect(() => {
    document.title = ROUTE_TITLES[route] || ROUTE_TITLES['/'];
  }, [route]);

  const subProps = {
    onBackHome: () => navigate('/'),
    curtainManaged: true,
    curtainActive: curtain.active,
    onInitialReady: notifyRouteReady
  };

  const pageNode =
    displayedRoute === '/crops' ? (
      <Suspense fallback={<BlankStage />}>
        <CropsModule {...subProps} />
      </Suspense>
    ) : displayedRoute === '/weather' ? (
      <Suspense fallback={<BlankStage />}>
        <WeatherModule {...subProps} />
      </Suspense>
    ) : displayedRoute === '/environment' ? (
      <Suspense fallback={<BlankStage />}>
        <EnvironmentModule {...subProps} />
      </Suspense>
    ) : (
      <OverviewModule onNavigate={navigate} />
    );

  return (
    <>
      <WelcomeSplashScreen initialRoute={initialRoute} />
      <ScreenLoaderOverlay
        show={curtain.active}
        immediate={curtain.immediate}
        type="main"
        message={curtain.message}
      />
      <div
        key={displayedRoute}
        className={`page-enter transition-opacity duration-150 ease-out ${isLeaving ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        {pageNode}
      </div>
    </>
  );
}
