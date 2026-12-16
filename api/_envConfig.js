export const ENV_KEYS = {
  GAS_API_URL: 'GAS_API_URL',
  DEFAULT_FORM_URL: 'DEFAULT_FORM_URL',
  SPREADSHEET_ID: 'SPREADSHEET_ID',
  ADMIN_CONTACT_NAME: 'ADMIN_CONTACT_NAME',
  ADMIN_CONTACT_PHONE: 'ADMIN_CONTACT_PHONE'
};

export function resolveServerEnv(overrideEnv = null) {
  if (overrideEnv && typeof overrideEnv === 'object') return overrideEnv;
  if (typeof process !== 'undefined' && process.env) return process.env;
  return {};
}

export function readOptionalEnv(overrideEnv, key) {
  const source = resolveServerEnv(overrideEnv);
  const raw = source[key];
  return typeof raw === 'string' ? raw.trim() : '';
}

export function requireEnv(overrideEnv, key) {
  const value = readOptionalEnv(overrideEnv, key);
  if (!value) {
    const err = new Error(`${key} is not configured in .env`);
    err.code = 'ENV_MISSING';
    throw err;
  }
  return value;
}
