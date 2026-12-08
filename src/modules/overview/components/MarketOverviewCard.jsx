import React from 'react';
import { ArrowUpRight, Database, Sprout, Store, TrendingUp } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';
import Tooltip from '../../../shared/components/Tooltip.jsx';

function formatPrice(val) {
  const n = Number(val) || 0;
  return n >= 100
    ? n.toLocaleString('th-TH', { maximumFractionDigits: 0 })
    : n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function MarketOverviewCard({
  marketData,
  marketLoading,
  marketError,
  onOpenMarket,
  onRetryMarket
}) {
  const summary = marketData?.summary || null;
  const topLive = Array.isArray(marketData?.livePrices) ? marketData.livePrices.slice(0, 3) : [];
  const heroItem = topLive[0] || null;

  return (
    <article className="exec-card-light rounded-3xl p-6 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <Store className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <h2 className="font-bold text-base text-slate-800 leading-snug">
              ราคาสินค้าเกษตร (สศก. / NABC)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ราคาตลาดกลางและเกษตรกรขายได้จริง · คลังข้อมูลเปิด สศก.
            </p>
          </div>
        </div>

        <Tooltip content="เปิดหน้าราคาสินค้าเกษตรและฐานข้อมูล สศก." position="bottom-end">
          <button
            type="button"
            onClick={onOpenMarket}
            className="group inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-600 transition cursor-pointer shrink-0 pt-0.5 whitespace-nowrap no-print"
          >
            <span>เพิ่มเติม</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </Tooltip>
      </div>

      {marketError && !summary ? (
        <div className="rounded-2xl bg-amber-50/70 border border-amber-200/70 p-4 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-amber-900">
            ยังไม่ได้ตั้งค่า OAE_CATALOG_API_URL ใน .env หรือโหลดไม่สำเร็จ
          </span>
          <button
            type="button"
            onClick={onRetryMarket}
            className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-amber-800 border border-amber-200 hover:bg-amber-50 cursor-pointer shrink-0"
          >
            ลองใหม่
          </button>
        </div>
      ) : marketLoading && !summary ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-18 rounded-2xl bg-slate-100" />
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
            <div className="h-14 rounded-2xl bg-slate-100" />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <KpiStatCard
            title={heroItem ? heroItem.cropName : 'ราคาสินค้าเกษตรอ้างอิงล่าสุด'}
            tone="amber"
            size="compact"
            icon={TrendingUp}
          >
            {heroItem ? (
              <>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tabular-nums tracking-tight">
                    {formatPrice(heroItem.avgPrice)}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-amber-600">{heroItem.unit}</span>
                </div>
                <div className="text-[11.5px] text-slate-400 font-medium mt-1 truncate tabular-nums">
                  ช่วง {formatPrice(heroItem.minPrice)}–{formatPrice(heroItem.maxPrice)} · อัปเดต ณ {heroItem.dataDateThai} ({heroItem.frequency})
                </div>
              </>
            ) : (
              <div className="text-sm font-bold text-slate-700">
                คลังข้อมูลราคา สศก. {summary?.totalCatalogDatasets ?? 0} ชุดข้อมูล
              </div>
            )}
          </KpiStatCard>

          <div className="grid grid-cols-3 gap-2.5">
            <KpiStatCard title="สินค้ามีราคาล่าสุด" tone="amber" size="mini" icon={TrendingUp}>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {summary?.liveCropCount ?? 0}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">ชนิด</span>
              </div>
            </KpiStatCard>

            <KpiStatCard title="ตรงพืชศรีสะเกษ" tone="emerald" size="mini" icon={Sprout}>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {summary?.sisaketMatchedCount ?? 0}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">ชุด</span>
              </div>
            </KpiStatCard>

            <KpiStatCard title="บัญชีข้อมูล สศก." tone="sky" size="mini" icon={Database}>
              <div className="flex items-baseline gap-1">
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {summary?.totalCatalogDatasets ?? 0}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">ชุด</span>
              </div>
            </KpiStatCard>
          </div>
        </div>
      )}
    </article>
  );
}
