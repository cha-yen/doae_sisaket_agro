import { useCallback, useState } from 'react';
import { shouldShowWelcomeSplash } from '../utils/welcomeSplash.js';

export default function useOverviewWelcomeReadiness(initialRoute, dismissCurtain) {
  const [initialDataReady, setInitialDataReady] = useState(() => !shouldShowWelcomeSplash(initialRoute));
  const [welcomeBlocking, setWelcomeBlocking] = useState(() => shouldShowWelcomeSplash(initialRoute));

  const notifyInitialOverviewReady = useCallback(() => {
    if (initialRoute === '/') setInitialDataReady(true);
  }, [initialRoute]);

  const handleRouteError = useCallback(() => {
    dismissCurtain?.();
    notifyInitialOverviewReady();
  }, [dismissCurtain, notifyInitialOverviewReady]);

  return {
    initialDataReady,
    welcomeBlocking,
    setWelcomeBlocking,
    notifyInitialOverviewReady,
    handleRouteError
  };
}
