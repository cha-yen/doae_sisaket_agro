export const ENV_KEYS = {
  GAS_API_URL: 'GAS_API_URL',
  DEFAULT_FORM_URL: 'DEFAULT_FORM_URL',
  SPREADSHEET_ID: 'SPREADSHEET_ID',
  OPEN_METEO_WEATHER_URL: 'OPEN_METEO_WEATHER_URL',
  OPEN_METEO_AIR_QUALITY_URL: 'OPEN_METEO_AIR_QUALITY_URL',
  OPEN_METEO_API_KEY: 'OPEN_METEO_API_KEY',
  THAIWATER_DAM_API_URL: 'THAIWATER_DAM_API_URL',
  THAIWATER_WATERLEVEL_API_URL: 'THAIWATER_WATERLEVEL_API_URL',
  RID_RESERVOIR_API_URL: 'RID_RESERVOIR_API_URL',
  MOC_PRICE_API_URL: 'MOC_PRICE_API_URL',
  AIR4THAI_API_URL: 'AIR4THAI_API_URL',
  GISTDA_PM25_API_URL: 'GISTDA_PM25_API_URL'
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

export function getPublicApiRegistry(overrideEnv = null) {
  return {
    openMeteoWeatherUrl: readOptionalEnv(overrideEnv, ENV_KEYS.OPEN_METEO_WEATHER_URL),
    openMeteoAirQualityUrl: readOptionalEnv(overrideEnv, ENV_KEYS.OPEN_METEO_AIR_QUALITY_URL),
    openMeteoApiKey: readOptionalEnv(overrideEnv, ENV_KEYS.OPEN_METEO_API_KEY),
    thaiwaterDamUrl: readOptionalEnv(overrideEnv, ENV_KEYS.THAIWATER_DAM_API_URL),
    thaiwaterWaterlevelUrl: readOptionalEnv(overrideEnv, ENV_KEYS.THAIWATER_WATERLEVEL_API_URL),
    ridReservoirUrl: readOptionalEnv(overrideEnv, ENV_KEYS.RID_RESERVOIR_API_URL),
    mocPriceUrl: readOptionalEnv(overrideEnv, ENV_KEYS.MOC_PRICE_API_URL),
    air4thaiUrl: readOptionalEnv(overrideEnv, ENV_KEYS.AIR4THAI_API_URL),
    gistdaPm25Url: readOptionalEnv(overrideEnv, ENV_KEYS.GISTDA_PM25_API_URL)
  };
}
