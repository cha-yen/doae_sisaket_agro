import React from 'react';
import {
  Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Sun
} from 'lucide-react';

export default function WeatherConditionIcon({ category, className = 'w-6 h-6' }) {
  if (category === 'clear') return <Sun className={`${className} text-amber-500`} />;
  if (category === 'partly-cloudy') return <CloudSun className={`${className} text-amber-500`} />;
  if (category === 'fog') return <CloudFog className={`${className} text-slate-400`} />;
  if (category === 'drizzle') return <CloudDrizzle className={`${className} text-sky-500`} />;
  if (category === 'rain') return <CloudRain className={`${className} text-sky-600`} />;
  if (category === 'storm') return <CloudLightning className={`${className} text-amber-600`} />;
  return <Cloud className={`${className} text-slate-500`} />;
}
