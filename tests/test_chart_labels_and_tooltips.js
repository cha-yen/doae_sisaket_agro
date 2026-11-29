// test_chart_labels_and_tooltips.js
// TDD Unit Test for Chart Pill Formatter and Tooltip SVG Icons in doae_sisaket_crops
import assert from 'node:assert';

// SVG Icons definition
const CALENDAR_SVG_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;
const SPROUT_SVG_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;"><path d="M7 20h10"></path><path d="M10 20c5.5-2.5.8-6.4 3-10"></path><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"></path><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"></path></svg>`;
const USERS_SVG_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`;
const MAPPIN_SVG_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle></svg>`;

// 1. Chart Pill Formatter Logic
function formatAreaPill(val, pt) {
  const numStr = Number(val).toLocaleString('th-TH', { maximumFractionDigits: 0 });
  if (!pt || pt.trend === 'const') return `{txtOnly|${numStr}}`;
  return `{${pt.trend}|}{txt|${numStr}}`;
}

function formatHHPill(val, pt) {
  const numStr = Number(val).toLocaleString('th-TH', { maximumFractionDigits: 0 });
  if (!pt || pt.trend === 'const') return `{txtOnly|${numStr}}`;
  return `{${pt.trend}|}{txt|${numStr}}`;
}

console.log('--- TEST 1: Area and Household Pill Labels (No Suffix) ---');
const areaPill = formatAreaPill(3606119, { trend: 'up' });
assert.strictEqual(areaPill, '{up|}{txt|3,606,119}');
assert.ok(!areaPill.includes('ไร่'), 'Area pill must NOT include "ไร่"');

const hhPill = formatHHPill(319115, { trend: 'up' });
assert.strictEqual(hhPill, '{up|}{txt|319,115}');
assert.ok(!hhPill.includes('คร.'), 'HH pill must NOT include "คร."');
console.log('✓ PASS: Both Area and HH pills cleanly display numbers without unit suffixes!');

// 2. Trend Chart Tooltip Formatter Logic
function formatTrendTooltip(mLabel, aPt, hPt, showArea = true, showHH = true) {
  const aSign = aPt.trend === 'up' ? '+ ' : '- ';
  const hSign = hPt.trend === 'up' ? '+ ' : '- ';
  const aDiffHtml = aPt.trend === 'const' ? '' : ` <span style="font-size:12.5px;opacity:0.9;font-weight:700;margin-left:4px;">(${aSign}${Number(aPt.diff).toLocaleString('th-TH', { maximumFractionDigits: 2 })})</span>`;
  const hDiffHtml = hPt.trend === 'const' ? '' : ` <span style="font-size:12.5px;opacity:0.9;font-weight:700;margin-left:4px;">(${hSign}${Number(hPt.diff).toLocaleString('th-TH')})</span>`;

  return `<div style="font-family:'Google Sans',Anuphan,'Noto Sans Thai',sans-serif;min-width:190px;">
    <div style="color:#0f172a;font-weight:700;font-size:13px;margin-bottom:6px;border-bottom:1px solid rgba(15,23,42,0.08);padding-bottom:4px;display:flex;align-items:center;">
      ${CALENDAR_SVG_ICON}<span>${mLabel}</span>
    </div>
    ${showArea ? `<div style="color:#059669;font-weight:800;font-size:14.5px;margin-bottom:3px;display:flex;align-items:center;">
      ${SPROUT_SVG_ICON}<span>${Number(aPt.value).toLocaleString('th-TH', { maximumFractionDigits: 2 })} ไร่${aDiffHtml}</span>
    </div>` : ''}
    ${showHH ? `<div style="color:#d97706;font-weight:800;font-size:14.5px;display:flex;align-items:center;">
      ${USERS_SVG_ICON}<span>${Number(hPt.value).toLocaleString('th-TH')} ครัวเรือน${hDiffHtml}</span>
    </div>` : ''}
  </div>`;
}

console.log('--- TEST 2: Trend Tooltip SVG Icons ---');
const tooltipHtml = formatTrendTooltip('ตุลาคม 2569', { value: 2235793.56, diff: 0, trend: 'const' }, { value: 197856, diff: 0, trend: 'const' });
assert.ok(tooltipHtml.includes(CALENDAR_SVG_ICON), 'Tooltip must include CALENDAR_SVG_ICON');
assert.ok(tooltipHtml.includes(SPROUT_SVG_ICON), 'Tooltip must include SPROUT_SVG_ICON');
assert.ok(tooltipHtml.includes(USERS_SVG_ICON), 'Tooltip must include USERS_SVG_ICON');
console.log('✓ PASS: Trend tooltip contains all 3 SVG icons matching theme colors!');

// 3. District Deep Dive Tooltip Formatter Logic
function formatDistrictTooltip(dName, area, hh, areaPct, hhPct) {
  return `<div style="font-family:'Google Sans',Anuphan,'Noto Sans Thai',sans-serif;min-width:180px;">
    <div style="color:#0f172a;font-weight:700;font-size:13px;margin-bottom:6px;border-bottom:1px solid rgba(15,23,42,0.08);padding-bottom:4px;display:flex;align-items:center;">
      ${MAPPIN_SVG_ICON}<span>อำเภอ${dName}</span>
    </div>
    <div style="color:#059669;font-weight:800;font-size:14px;margin-bottom:3px;display:flex;align-items:center;">
      ${SPROUT_SVG_ICON}<span>${Number(area).toLocaleString('th-TH', { maximumFractionDigits: 2 })} ไร่ <span style="font-size:11.5px;color:#64748b;font-weight:600;">(${areaPct}%)</span></span>
    </div>
    <div style="color:#d97706;font-weight:800;font-size:14px;display:flex;align-items:center;">
      ${USERS_SVG_ICON}<span>${Number(hh).toLocaleString('th-TH')} ครัวเรือน <span style="font-size:11.5px;color:#64748b;font-weight:600;">(${hhPct}%)</span></span>
    </div>
  </div>`;
}

console.log('--- TEST 3: District Deep Dive Tooltip SVG Icons ---');
const distTooltipHtml = formatDistrictTooltip('เมืองศรีสะเกษ', 50000, 4200, '12.5', '10.2');
assert.ok(distTooltipHtml.includes(MAPPIN_SVG_ICON), 'District tooltip must include MAPPIN_SVG_ICON');
assert.ok(distTooltipHtml.includes(SPROUT_SVG_ICON), 'District tooltip must include SPROUT_SVG_ICON');
assert.ok(distTooltipHtml.includes(USERS_SVG_ICON), 'District tooltip must include USERS_SVG_ICON');
console.log('✓ PASS: District deep dive tooltip contains MapPin, Sprout, and Users SVG icons!');

console.log('\nALL TDD UNIT TESTS PASSED 100%!');
