import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { selectTrendHistory } from '../src/modules/crops/utils/trendChartHistory.js';
const { readGasBundle } = await import('./_sourceLoader.js');

function summary(reportedDistricts, totalArea = 0, totalHH = 0) {
  return {
    reportedDistricts,
    totalArea,
    totalHH,
    districts: [],
    cropTotals: [],
    groupTotals: {},
    activeCropsCount: 0
  };
}

function getDashboardHistory(availableMonths, summaries) {
  const context = {};
  const code = readGasBundle();
  vm.runInNewContext(code, context);

  const sheets = new Map(availableMonths.map(month => [month, { getName: () => month }]));
  context.getCurrentMonthSheetName = () => availableMonths[0];
  context.getSpreadsheet_ = () => ({ getSheetByName: month => sheets.get(month) || null });
  context.getAvailableMonths = () => availableMonths;
  context.ensureSheetDimensions_ = () => {};
  context.parseMonthlySheetData_ = sheet => summaries.get(sheet.getName());
  context.getPlantingSurveyForMonth_ = () => ({});
  context.getFormPublishedUrl = () => '';
  context.CacheService = {
    getScriptCache: () => ({ get: () => null, put: () => {} })
  };

  return context.getDashboardData(availableMonths[0], true).history;
}

const emptySingleMonth = getDashboardHistory(
  ['ธันวาคม 2569'],
  new Map([['ธันวาคม 2569', summary(0)]])
);
assert.equal(emptySingleMonth.length, 1);
assert.equal(emptySingleMonth[0].reportedDistricts, 0);
assert.deepEqual(selectTrendHistory(emptySingleMonth), []);

const mixedDashboardHistory = getDashboardHistory(
  ['ธันวาคม 2569', 'พฤศจิกายน 2569', 'ตุลาคม 2569', 'กุมภาพันธ์ 2569'],
  new Map([
    ['ธันวาคม 2569', summary(0)],
    ['พฤศจิกายน 2569', summary(1)],
    ['ตุลาคม 2569', summary(0)],
    ['กุมภาพันธ์ 2569', summary(1)]
  ])
);
assert.deepEqual(
  Array.from(mixedDashboardHistory, entry => [entry.month, entry.reportedDistricts]),
  [['กุมภาพันธ์ 2569', 1], ['พฤศจิกายน 2569', 1]]
);

const selected = selectTrendHistory([
  { month: 'กันยายน 2569', reportedDistricts: 1, area: 90, hh: 9 },
  { month: 'ธันวาคม 2568', reportedDistricts: 1, area: 10, hh: 1 },
  { month: 'กรกฎาคม 2569', reportedDistricts: 1, area: 70, hh: 7 },
  { month: 'กุมภาพันธ์ 2569', reportedDistricts: 0, area: 0, hh: 0 },
  { month: 'มิถุนายน 2569', reportedDistricts: 1, area: 60, hh: 6 },
  { month: 'มีนาคม 2569', reportedDistricts: 1, area: 0, hh: 0 },
  { month: 'พฤษภาคม 2569', reportedDistricts: 1, area: 50, hh: 5 },
  { month: 'มกราคม 2569', reportedDistricts: 1, area: 20, hh: 2 },
  { month: 'สิงหาคม 2569', reportedDistricts: 1, area: 80, hh: 8 }
]);
assert.deepEqual(
  selected.map(entry => [entry.month, entry.xPosition]),
  [
    ['มีนาคม 2569', 0],
    ['พฤษภาคม 2569', 2],
    ['มิถุนายน 2569', 3],
    ['กรกฎาคม 2569', 4],
    ['สิงหาคม 2569', 5],
    ['กันยายน 2569', 6]
  ]
);
assert.equal(selected[0].area, 0);
assert.equal(selected[0].reportedDistricts, 1);

const singleDistrictHistory = selectTrendHistory([
  {
    month: 'มกราคม 2569',
    reportedDistricts: 5,
    area: 1000,
    hh: 100,
    districts: {
      'เมืองศรีสะเกษ': { reported: true, area: 200, hh: 20 }
    }
  },
  {
    month: 'กุมภาพันธ์ 2569',
    reportedDistricts: 5,
    area: 1100,
    hh: 110,
    districts: {
      'เมืองศรีสะเกษ': { reported: false, area: 0, hh: 0 }
    }
  },
  {
    month: 'มีนาคม 2569',
    reportedDistricts: 5,
    area: 1200,
    hh: 120,
    districts: {
      'เมืองศรีสะเกษ': { reported: true, area: 0, hh: 0 }
    }
  },
  {
    month: 'เมษายน 2569',
    reportedDistricts: 5,
    area: 1300,
    hh: 130,
    districts: {
      'เมืองศรีสะเกษ': { area: 250, hh: 25 }
    }
  }
], 'เมืองศรีสะเกษ');

assert.deepEqual(
  singleDistrictHistory.map(entry => [entry.month, entry.xPosition]),
  [
    ['มกราคม 2569', 0],
    ['มีนาคม 2569', 2],
    ['เมษายน 2569', 3]
  ]
);

const allUnreportedForDistrict = selectTrendHistory([
  {
    month: 'พฤศจิกายน 2569',
    reportedDistricts: 3,
    area: 500,
    hh: 50,
    districts: {
      'กันทรลักษ์': { reported: false, area: 0, hh: 0 }
    }
  }
], 'กันทรลักษ์');
assert.deepEqual(allUnreportedForDistrict, []);

const trendChartCard = fs.readFileSync(
  new URL('../src/modules/crops/components/TrendChartCard.jsx', import.meta.url),
  'utf8'
);
assert.match(trendChartCard, /height="420px"/);
assert.match(trendChartCard, /top: 40, bottom: 40/);
assert.match(trendChartCard, /selectTrendHistory\(data\?\.history,\s*selectedDistrict\)/);
assert.ok(trendChartCard.includes('ยังไม่มีข้อมูลการรายงานสำหรับแสดงแนวโน้ม'));

console.log('PASS trend chart history excludes empty months, skips unreported single-district months, keeps real zero reports, preserves gaps, limits to six months, and uses balanced 420px layout');
