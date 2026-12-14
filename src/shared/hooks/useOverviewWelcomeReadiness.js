import { useCallback, useState } from 'react';
import { shouldShowWelcomeSplash } from '../utils/welcomeSplash.js';

export default function useOverviewWelcomeReadiness(initialRoute) {
  const [initialDataReady, setInitialDataReady] = useState(() => !shouldShowWelcomeSplash(initialRoute));
  const notifyInitialOverviewReady = useCallback(() => {
    if (initialRoute === '/') setInitialDataReady(true);
  }, [initialRoute]);

  return { initialDataReady, notifyInitialOverviewReady };
}
