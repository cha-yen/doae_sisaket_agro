import React from 'react';

const TONE_MAP = {
  emerald: {
    glow: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.25) 0%, rgba(16, 185, 129, 0.06) 45%, transparent 72%)',
    iconCls: 'text-emerald-500'
  },
  amber: {
    glow: 'radial-gradient(circle at top right, rgba(245, 158, 11, 0.25) 0%, rgba(245, 158, 11, 0.06) 45%, transparent 72%)',
    iconCls: 'text-amber-500'
  },
  sky: {
    glow: 'radial-gradient(circle at top right, rgba(14, 165, 233, 0.24) 0%, rgba(14, 165, 233, 0.06) 45%, transparent 72%)',
    iconCls: 'text-sky-500'
  },
  violet: {
    glow: 'radial-gradient(circle at top right, rgba(139, 92, 246, 0.24) 0%, rgba(139, 92, 246, 0.06) 45%, transparent 72%)',
    iconCls: 'text-violet-500'
  },
  teal: {
    glow: 'radial-gradient(circle at top right, rgba(20, 184, 166, 0.24) 0%, rgba(20, 184, 166, 0.06) 45%, transparent 72%)',
    iconCls: 'text-teal-500'
  },
  orange: {
    glow: 'radial-gradient(circle at top right, rgba(249, 115, 22, 0.24) 0%, rgba(249, 115, 22, 0.06) 45%, transparent 72%)',
    iconCls: 'text-orange-500'
  }
};

const SIZE_MAP = {
  default: {
    card: 'rounded-3xl p-6 exec-card-light card-lift',
    glow: '-top-6 -right-6 w-36 h-36',
    title: 'text-base lg:text-[17px] font-bold text-slate-700 leading-snug',
    icon: 'w-6 h-6 shrink-0',
    body: 'mt-4'
  },
  compact: {
    card: 'rounded-2xl px-4 py-3.5 bg-white shadow-2xs',
    glow: '-top-5 -right-5 w-28 h-28',
    title: 'text-[13.5px] sm:text-sm font-bold text-slate-700 leading-snug',
    icon: 'w-5 h-5 shrink-0',
    body: 'mt-2.5'
  },
  mini: {
    card: 'rounded-2xl px-3 py-2.5 bg-white shadow-2xs',
    glow: '-top-4 -right-4 w-20 h-20',
    title: 'text-[11.5px] font-bold text-slate-600 leading-tight',
    icon: 'w-4 h-4 shrink-0',
    body: 'mt-1.5'
  }
};

export default function KpiStatCard({
  title,
  tone = 'emerald',
  size = 'default',
  icon: Icon,
  iconNode = null,
  className = '',
  children
}) {
  const toneCfg = TONE_MAP[tone] || TONE_MAP.emerald;
  const sizeCfg = SIZE_MAP[size] || SIZE_MAP.default;

  return (
    <div
      className={`relative overflow-hidden border border-slate-200/60 flex flex-col justify-between ${sizeCfg.card} ${className}`}
    >
      <div
        className={`pointer-events-none absolute ${sizeCfg.glow}`}
        style={{ background: toneCfg.glow }}
      />
      <div className="relative flex items-start justify-between gap-2">
        <span className={sizeCfg.title}>{title}</span>
        {iconNode || (Icon ? <Icon className={`${sizeCfg.icon} ${toneCfg.iconCls}`} /> : null)}
      </div>
      <div className={`relative ${sizeCfg.body}`}>{children}</div>
    </div>
  );
}
