import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import OverviewModule from './modules/overview/OverviewModule';
import RouteErrorBoundary, { retryDynamicImport } from './shared/components/RouteErrorBoundary';
import ScreenLoaderOverlay from './shared/components/ScreenLoaderOverlay';
import WelcomeSplashScreen from './shared/components/WelcomeSplashScreen';
import { ROUTE_TITLES, resolveRoutePath, useRouteTransition } from './shared/hooks/useRouteTransition';
import useOverviewWelcomeReadiness from './shared/hooks/useOverviewWelcomeReadiness';

const ROUTE_MODULES = {
  '/crops': lazy(() => retryDynamicImport(() => import('./modules/crops/CropsModule'))),
  '/weather': lazy(() => retryDynamicImport(() => import('./modules/weather/WeatherModule'))),
  '/environment': lazy(() => retryDynamicImport(() => import('./modules/environment/EnvironmentModule'))),
  '/water': lazy(() => retryDynamicImport(() => import('./modules/water/WaterModule'))),
  '/market': lazy(() => retryDynamicImport(() => import('./modules/market/MarketModule')))
};

function BlankStage() {
  return <div className="min-h-screen bg-[#F4F6FA]" />;
}

export default function App() {
  const [initialRoute] = useState(() => (
    typeof window !== 'undefined' ? resolveRoutePath(window.location.pathname) : '/'
  ));
  const {
    route, displayedRoute, isLeaving, curtain,
    transitionTo, notifyRouteReady, dismissCurtain
  } = useRouteTransition(initialRoute);
  const {
    initialDataReady, welcomeBlocking, setWelcomeBlocking,
    notifyInitialOverviewReady, handleRouteError
  } = useOverviewWelcomeReadiness(initialRoute, dismissCurtain);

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

  const ActiveSubModule = ROUTE_MODULES[displayedRoute] || null;
  const pageNode = ActiveSubModule ? (
    <Suspense fallback={<BlankStage />}>
      <ActiveSubModule
        onBackHome={() => navigate('/')}
        curtainManaged
        curtainActive={curtain.active}
        onInitialReady={notifyRouteReady}
      />
    </Suspense>
  ) : (
    <OverviewModule onNavigate={navigate} onInitialDataReady={notifyInitialOverviewReady} />
  );

  return (
    <>
      <WelcomeSplashScreen
        initialRoute={initialRoute}
        initialDataReady={initialDataReady}
        onBlockingChange={setWelcomeBlocking}
      />
      <ScreenLoaderOverlay show={curtain.active} immediate={curtain.immediate} type="main" message={curtain.message} />
      <div
        key={displayedRoute}
        inert={welcomeBlocking ? '' : undefined}
        className={`page-enter transition-opacity duration-150 ease-out ${isLeaving ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        <RouteErrorBoundary resetKey={displayedRoute} onError={handleRouteError} onBackHome={() => navigate('/')}>
          {pageNode}
        </RouteErrorBoundary>
      </div>
    </>
  );
}
