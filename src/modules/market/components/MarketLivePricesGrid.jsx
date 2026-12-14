import React from 'react';
import { ExternalLink, Store, Tag } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';
import {
  getMarketFreshness,
  MARKET_FREQUENCIES,
  MARKET_FREQUENCY_LABELS
} from '../../../shared/utils/marketFormat.js';

function formatPrice(val) {
  const n = Number(val) || 0;
  return n >= 100
    ? n.toLocaleString('th-TH', { maximumFractionDigits: 0 })
    : n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function MarketLivePricesGrid({
  livePrices,
  dateIssues = [],
  frequency = 'daily',
  onFrequencyChange
}) {
  const items = Array.isArray(livePrices) ? livePrices : [];
  const issues = Array.isArray(dateIssues) ? dateIssues : [];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Store className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              ราคาอ้างอิงสินค้าเกษตรจากชุดข้อมูล สศก. / NABC
            </h2>
            <p className="text-xs text-slate-500">
              รายวัน รายสัปดาห์ และรายเดือนเป็นคนละชุดข้อมูล · พื้นที่แสดงตามที่ระบุในข้อมูลต้นทาง
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="รอบข้อมูลราคา">
        {MARKET_FREQUENCIES.map(key => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={frequency === key}
            onClick={() => onFrequencyChange?.(key)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
              frequency === key
                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:border-amber-300 hover:text-amber-700'
            }`}
          >
            {MARKET_FREQUENCY_LABELS[key]}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-900">
        ราคาในส่วนนี้ไม่ใช่ราคาจำเพาะจังหวัดศรีสะเกษ เว้นแต่พื้นที่ดังกล่าวจะระบุไว้ในข้อมูลต้นทาง
      </div>

      {issues.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 space-y-1">
          {issues.map(issue => (
            <div key={`${issue.feedId}-${issue.state}`}>
              {issue.datasetTitle}: {issue.state === 'invalid'
                ? 'วันที่ต้นทางไม่ถูกต้อง'
                : issue.state === 'unverifiable'
                  ? 'มีเวลาแต่ไม่ระบุเขตเวลา จึงตรวจสอบอายุข้อมูลไม่ได้'
                  : 'ไม่พบวันที่หรือรอบข้อมูลต้นทาง'}
            </div>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="exec-card-light rounded-3xl p-8 text-center text-sm text-slate-400">
          {frequency === 'daily'
            ? 'ไม่มีข้อมูลรายวันที่มีวันที่ต้นทางที่ตรวจสอบได้ในชุดข้อมูลรายวัน'
            : `ไม่มีข้อมูล${MARKET_FREQUENCY_LABELS[frequency]}ที่มีวันที่หรือรอบข้อมูลต้นทางในชุดข้อมูลรอบนี้`}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map(item => {
            const freshness = getMarketFreshness(item, item.frequencyKey);
            return (
              <KpiStatCard
                key={item.cropKey}
                title={item.productName}
                tone={item.tone || 'amber'}
                size="default"
                icon={Tag}
              >
              <div className="space-y-3">
                <div>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-extrabold text-3xl text-slate-900 tabular-nums tracking-tight">
                      {formatPrice(item.avgPrice)}
                    </span>
                    <span className="text-sm font-semibold text-slate-400">{item.unit}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70">
                      {item.frequency}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 truncate" title={item.datasetTitle}>
                    {item.datasetTitle}
                  </div>
                </div>

                <div className="text-xs text-slate-600 bg-slate-50/90 rounded-xl px-3 py-2 border border-slate-200/50 space-y-1">
                  <div>ข้อมูลต้นทาง: <strong className="text-slate-800">{item.sourceDateDisplay}</strong></div>
                  <div>อายุข้อมูล: <strong className="text-slate-800">{freshness.ageLabel}</strong></div>
                  <div>สถานะรอบรายงาน: <strong className="text-slate-800">{freshness.statusLabel}</strong></div>
                  <div>
                    ช่วงราคา: <strong className="text-slate-800">{formatPrice(item.minPrice)} – {formatPrice(item.maxPrice)}</strong>
                  </div>
                </div>

                <div className="text-xs text-slate-600">
                  พื้นที่ในข้อมูลต้นทาง: <strong className="text-slate-800">{item.geographicScope}</strong>
                </div>

                {item.sampleMarkets?.length > 0 && (
                  <div className="space-y-1 text-xs">
                    {item.sampleMarkets.map((m, i) => (
                      <div key={`${item.cropKey}_${i}`} className="flex items-center justify-between gap-2 text-slate-600">
                        <span className="truncate">
                          {m.market}{m.province && !m.market.includes(m.province) ? ` (${m.province})` : ''}
                        </span>
                        <span className="font-bold text-slate-800 tabular-nums shrink-0">
                          {formatPrice(m.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="text-[11px] text-slate-500">
                  แหล่งข้อมูล: {item.sourceName}
                </div>

                {item.sourceUrl && (
                  <div className="pt-1 flex justify-end">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-2"
                    >
                      <span>เปิดข้อมูลต้นทาง JSON</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                )}
              </div>
              </KpiStatCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
