export const CROP_META = [
  { name: 'ข้าวขาวดอกมะลิ 105', short: 'ข้าวหอมมะลิ', group: 'สินค้าข้าว', icon: '/icon_plant/sm/ข้าวหอมมะลิ.webp', iconSm: '/icon_plant/sm/ข้าวหอมมะลิ.webp', image: '/crops/sm/jasmine-rice.webp' },
  { name: 'หอมแดง', short: 'หอมแดง', group: 'พืชผัก', icon: '/icon_plant/sm/หอมแดง.webp', iconSm: '/icon_plant/sm/หอมแดง.webp', image: '/crops/sm/shallot.webp' },
  { name: 'กระเทียม', short: 'กระเทียม', group: 'พืชผัก', icon: '/icon_plant/sm/กระเทียม.webp', iconSm: '/icon_plant/sm/กระเทียม.webp', image: '/crops/sm/garlic.webp' },
  { name: 'พริก', short: 'พริก', group: 'พืชผัก', icon: '/icon_plant/sm/พริก.webp', iconSm: '/icon_plant/sm/พริก.webp', image: '/crops/sm/chili.webp' },
  { name: 'ข้าวโพดเลี้ยงสัตว์', short: 'ข้าวโพด', group: 'พืชไร่', icon: '/icon_plant/sm/ข้าวโพด.webp', iconSm: '/icon_plant/sm/ข้าวโพด.webp', image: '/crops/sm/maize.webp' },
  { name: 'มันสำปะหลังโรงงาน', short: 'มันสำปะหลัง', group: 'พืชไร่', icon: '/icon_plant/sm/มันสำปะหลัง.webp', iconSm: '/icon_plant/sm/มันสำปะหลัง.webp', image: '/crops/sm/cassava.webp' },
  { name: 'อ้อยโรงงาน', short: 'อ้อยโรงงาน', group: 'พืชไร่', icon: '/icon_plant/sm/อ้อยโรงงาน.webp', iconSm: '/icon_plant/sm/อ้อยโรงงาน.webp', image: '/crops/sm/sugarcane.webp' },
  { name: 'ทุเรียน', short: 'ทุเรียน', group: 'ไม้ผล', icon: '/icon_plant/sm/ทุเรียน.webp', iconSm: '/icon_plant/sm/ทุเรียน.webp', image: '/crops/sm/durian.webp' },
  { name: 'ส้มโอ', short: 'ส้มโอ', group: 'ไม้ผล', icon: '/icon_plant/sm/ส้มโอ.webp', iconSm: '/icon_plant/sm/ส้มโอ.webp', image: '/crops/sm/pomelo.webp' },
  { name: 'มะพร้าว', short: 'มะพร้าว', group: 'ไม้ยืนต้น', icon: '/icon_plant/sm/มะพร้าว.webp', iconSm: '/icon_plant/sm/มะพร้าว.webp', image: '/crops/sm/coconut.webp' },
  { name: 'ยางพารา', short: 'ยางพารา', group: 'ไม้ยืนต้น', icon: '/icon_plant/sm/ยางพารา.webp', iconSm: '/icon_plant/sm/ยางพารา.webp', image: '/crops/sm/rubber.webp' },
  { name: 'ปาล์มน้ำมัน', short: 'ปาล์มน้ำมัน', group: 'ไม้ยืนต้น', icon: '/icon_plant/sm/ปาล์มน้ำมัน.webp', iconSm: '/icon_plant/sm/ปาล์มน้ำมัน.webp', image: '/crops/sm/oil-palm.webp' }
];

export const GROUP_COLORS = {
  'สินค้าข้าว': { main: '#f59e0b', grad: ['#fbbf24', '#d97706'] },
  'พืชผัก': { main: '#10b981', grad: ['#34d399', '#059669'] },
  'พืชไร่': { main: '#f43f5e', grad: ['#fb7185', '#e11d48'] },
  'ไม้ผล': { main: '#8b5cf6', grad: ['#a78bfa', '#7c3aed'] },
  'ไม้ยืนต้น': { main: '#0284c7', grad: ['#38bdf8', '#0369a1'] }
};

export const GROUP_ICONS = {
  'สินค้าข้าว': '/icon_plant/sm/กลุ่มสินค้าข้าว.webp',
  'พืชผัก': '/icon_plant/sm/กลุ่มพืชผัก.webp',
  'พืชไร่': '/icon_plant/sm/กลุ่มพืชไร่.webp',
  'ไม้ผล': '/icon_plant/sm/กลุ่มไม้ผล.webp',
  'ไม้ยืนต้น': '/icon_plant/sm/กลุ่มไม้ยืนต้น.webp'
};

export const TREND_UP_SVG_WHITE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><polyline points='22 7 13.5 15.5 8.5 10.5 2 17'/><polyline points='16 7 22 7 22 13'/></svg>";
export const TREND_DOWN_SVG_WHITE = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'><polyline points='22 17 13.5 8.5 8.5 13.5 2 7'/><polyline points='16 17 22 17 22 11'/></svg>";

export const CALENDAR_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;
export const SPROUT_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><path d="M7 20h10"></path><path d="M10 20c5.5-2.5.8-6.4 3-10"></path><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"></path><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"></path></svg>`;
export const USERS_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`;
export const MAPPIN_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle></svg>`;
export const SURVEY_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:6px;flex-shrink:0;"><path d="M3 3v18h18"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>`;

export const WHITE_TOOLTIP_BASE = {
  confine: true,
  backgroundColor: 'rgba(255, 255, 255, 0.97)',
  borderColor: 'rgba(226, 232, 240, 0.95)',
  borderWidth: 1,
  borderRadius: 18,
  padding: [12, 16],
  textStyle: { color: '#0f172a', fontFamily: "'Noto Sans Thai', sans-serif" },
  extraCssText: 'box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.12), 0 4px 10px -2px rgba(15, 23, 42, 0.05); backdrop-filter: blur(8px);'
};

export function formatPct(val, total) {
  if (!total || total <= 0 || !val || val <= 0) return '0.00%';
  const pct = (val / total) * 100;
  if (pct < 0.01) return '<0.01%';
  return `${pct.toFixed(2)}%`;
}
