import React, { useCallback, useEffect, useState } from 'react';
import CropsModule from './modules/crops/CropsModule';
import RouteErrorBoundary from './shared/components/RouteErrorBoundary';
import WelcomeSplashScreen from './shared/components/WelcomeSplashScreen';
import { normalizeLegacyPath, shouldShowWelcomeSplash } from './shared/utils/welcomeSplash';

const PAGE_TITLE = 'ระบบติดตามสถานการณ์พืชเศรษฐกิจ 12 ชนิด | สำนักงานเกษตรจังหวัดศรีสะเกษ';

export default function App() {
  const [splashManaged] = useState(() => shouldShowWelcomeSplash('/'));
  const [initialDataReady, setInitialDataReady] = useState(() => !splashManaged);
  const [welcomeBlocking, setWelcomeBlocking] = useState(() => splashManaged);

  useEffect(() => {
    document.title = PAGE_TITLE;
    if (typeof window !== 'undefined') {
      const targetUrl = normalizeLegacyPath(window.location.pathname, window.location.search);
      if (targetUrl) {
        window.history.replaceState({}, '', targetUrl);
      }
    }
  }, []);

  const handleInitialReady = useCallback(() => {
    setInitialDataReady(true);
  }, []);

  const handleBoundaryError = useCallback(() => {
    setInitialDataReady(true);
    setWelcomeBlocking(false);
  }, []);

  return (
    <>
      <WelcomeSplashScreen
        initialRoute="/"
        initialDataReady={initialDataReady}
        onBlockingChange={setWelcomeBlocking}
      />
      <div
        inert={welcomeBlocking ? '' : undefined}
        className="page-enter"
      >
        <RouteErrorBoundary onError={handleBoundaryError}>
          <CropsModule
            splashManaged={splashManaged}
            splashActive={welcomeBlocking}
            onInitialReady={handleInitialReady}
          />
        </RouteErrorBoundary>
      </div>
    </>
  );
}
