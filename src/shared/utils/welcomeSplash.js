export const WELCOME_SPLASH_KEY = 'doae_sisaket_welcome_seen_v1';
export const WELCOME_DISPLAY_MS = 5000;
export const WELCOME_REDUCED_DISPLAY_MS = 600;
export const WELCOME_MAX_WAIT_MS = 10000;
export const WELCOME_FADE_MS = 500;

export function getWelcomeHoldMs(prefersReduced = false) {
  return prefersReduced ? WELCOME_REDUCED_DISPLAY_MS : WELCOME_DISPLAY_MS;
}

export function canDismissWelcomeSplash(animationElapsed, initialRequestsSettled, deadlineElapsed = false) {
  return animationElapsed && (initialRequestsSettled || deadlineElapsed);
}

export function normalizeLegacyPath(pathname = '/', search = '') {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  if (clean === '/') return null;
  return `/${search || ''}`;
}

function resolveSessionStorage(storage) {
  if (storage) return storage;
  if (typeof globalThis !== 'undefined' && globalThis.sessionStorage) {
    return globalThis.sessionStorage;
  }
  return null;
}

export function shouldShowWelcomeSplash(initialRoute = '/', storage = null) {
  if (initialRoute !== '/') return false;
  const store = resolveSessionStorage(storage);
  if (!store) return true;
  try {
    return store.getItem(WELCOME_SPLASH_KEY) !== '1';
  } catch {
    return true;
  }
}

export function markWelcomeSplashSeen(storage = null) {
  const store = resolveSessionStorage(storage);
  if (!store) return;
  try {
    store.setItem(WELCOME_SPLASH_KEY, '1');
  } catch {}
}
