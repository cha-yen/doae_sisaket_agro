import React from 'react';
import { ExternalLink, Store, Tag } from 'lucide-react';
import KpiStatCard from '../../../shared/components/KpiStatCard.jsx';

function formatPrice(val) {
  const n = Number(val) || 0;
  return n >= 100
    ? n.toLocaleString('th-TH', { maximumFractionDigits: 0 })
    : n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function MarketLivePricesGrid({ livePrices }) {
  const items = Array.isArray(livePrices) ? livePrices : [];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Store className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-bold text-base sm:text-lg text-slate-800">
              ราคาสินค้าเกษตรอ้างอิงล่าสุด (ตรงกลุ่มพืชเศรษฐกิจศรีสะเกษ)
            </h2>
            <p className="text-xs text-slate-500">
              ราคาตลาดกลางและราคาที่เกษตรกรขายได้จริงจากฐานข้อมูลศูนย์ข้อมูลเกษตรแห่งชาติ (NABC)
            </p>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="exec-card-light rounded-3xl p-8 text-center text-sm text-slate-400">
          ยังไม่มีรายการราคาล่าสุดจากปลายทาง JSON ของ สศก. ในขณะนี้
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map(item => (
            <KpiStatCard
              key={item.cropKey}
              title={item.cropName}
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
                  <div className="text-xs text-slate-500 mt-1 truncate" title={item.productName}>
                    {item.productName}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50/90 rounded-xl px-3 py-2 border border-slate-200/50 tabular-nums">
                  <span>
                    ช่วงราคา: <strong className="text-slate-700">{formatPrice(item.minPrice)} – {formatPrice(item.maxPrice)}</strong>
                  </span>
                  <span>ณ {item.dataDateThai}</span>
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

                {item.sourceUrl && (
                  <div className="pt-1 flex justify-end">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline underline-offset-2"
                    >
                      <span>ดูข้อมูลต้นทาง JSON (NABC)</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                )}
              </div>
            </KpiStatCard>
          ))}
        </div>
      )}
    </section>
  );
}
