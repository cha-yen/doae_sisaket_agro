import assert from 'node:assert/strict';
import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { createTrendXAxis } from '../src/modules/crops/utils/trendChartAxis.js';

echarts.use([LineChart, GridComponent, SVGRenderer]);

function renderTrendAxis(labels, positions = labels.map((_, index) => index), textColor = '#1e293b', width = 527) {
  const xAxis = createTrendXAxis(labels, positions, textColor);
  const chart = echarts.init(null, null, { renderer: 'svg', ssr: true, width, height: 420 });
  chart.setOption({
    animation: false,
    grid: { left: 98.48, right: 88.4, top: 40, bottom: 40, containLabel: true },
    xAxis,
    yAxis: { type: 'value', min: 0, max: labels.length },
    series: [
      { type: 'line', xAxisIndex: 0, data: positions.map((position, index) => [position, index]) },
      { type: 'line', xAxisIndex: 1, data: positions.map((position, index) => [position, index]) }
    ]
  });
  return chart;
}

const twoMonths = ['พฤศจิกายน 2569', 'ธันวาคม 2569'];
const twoMonthChart = renderTrendAxis(twoMonths);
const twoMonthAxes = twoMonthChart.getOption().xAxis;
assert.equal(twoMonthChart.getHeight(), 420);
assert.equal(twoMonthChart.getOption().grid[0].top, 40);
assert.equal(twoMonthChart.getOption().grid[0].bottom, 40);
assert.equal(twoMonthAxes[0].type, 'value');
assert.equal(twoMonthAxes[0].axisLabel.color, '#1e293b');
assert.equal(twoMonthAxes[0].axisLabel.hideOverlap, true);
assert.equal(twoMonthAxes[0].axisLabel.rotate, 0);
assert.equal(twoMonthAxes[0].axisLabel.margin, 18);
assert.equal(twoMonthAxes[0].axisLabel.formatter(0), 'พ.ย. 69');
assert.equal(twoMonthAxes[0].axisLabel.formatter(1), 'ธ.ค. 69');
assert.equal(twoMonthAxes[0].axisLabel.formatter(0.125), '');
assert.equal(twoMonthAxes[0].interval, 0.125);
assert.equal(twoMonthAxes[0].min, -0.125);
assert.equal(twoMonthAxes[0].max, 1.125);
assert.equal(twoMonthAxes[1].type, 'value');
assert.equal(twoMonthAxes[1].min, twoMonthAxes[0].min);
assert.equal(twoMonthAxes[1].max, twoMonthAxes[0].max);

for (let index = 0; index < twoMonths.length; index += 1) {
  const categoryPixel = twoMonthChart.convertToPixel({ xAxisIndex: 0 }, index);
  const curvePixel = twoMonthChart.convertToPixel({ xAxisIndex: 1 }, index);
  const pointPixel = twoMonthChart.convertToPixel({ seriesIndex: 0 }, [index, index]);
  assert.ok(Math.abs(categoryPixel - pointPixel[0]) < 0.01, `Month ${twoMonths[index]} must align with its plotted point`);
  assert.ok(Math.abs(curvePixel - pointPixel[0]) < 0.01, `Month ${twoMonths[index]} must align with its curve point`);
}

const twoMonthPlotStart = twoMonthChart.convertToPixel({ xAxisIndex: 0 }, twoMonthAxes[0].min);
const twoMonthPlotEnd = twoMonthChart.convertToPixel({ xAxisIndex: 0 }, twoMonthAxes[0].max);
const twoMonthFirstPixel = twoMonthChart.convertToPixel({ xAxisIndex: 0 }, 0);
const twoMonthLastPixel = twoMonthChart.convertToPixel({ xAxisIndex: 0 }, 1);
const twoMonthLeftInset = twoMonthFirstPixel - twoMonthPlotStart;
const twoMonthRightInset = twoMonthPlotEnd - twoMonthLastPixel;
assert.ok(Math.abs(twoMonthLeftInset - twoMonthRightInset) < 0.01, 'Two month endpoints must have balanced insets');
assert.ok(Math.abs(twoMonthLeftInset / (twoMonthPlotEnd - twoMonthPlotStart) - 0.1) < 0.001, 'Two month endpoints must use 10% inset per side');
const twoMonthSvg = twoMonthChart.renderToSVGString();
assert.ok(twoMonthSvg.includes('พ.ย. 69'), 'SVG must render the first abbreviated month label');
assert.ok(twoMonthSvg.includes('ธ.ค. 69'), 'SVG must render the last abbreviated month label');
twoMonthChart.dispose();

const darkChart = renderTrendAxis(twoMonths, [0, 1], '#e2e8f0');
assert.equal(darkChart.getOption().xAxis[0].axisLabel.color, '#e2e8f0');
darkChart.dispose();

const sixMonths = [
  'มกราคม 2569',
  'กุมภาพันธ์ 2569',
  'มีนาคม 2569',
  'เมษายน 2569',
  'พฤษภาคม 2569',
  'มิถุนายน 2569'
];
const sixMonthPositions = [0, 1, 3, 4, 5, 6];
const sixMonthChart = renderTrendAxis(sixMonths, sixMonthPositions, '#1e293b', 720);
const sixMonthAxis = sixMonthChart.getOption().xAxis[0];
assert.equal(sixMonthAxis.axisLabel.hideOverlap, true);
assert.equal(sixMonthAxis.axisLabel.rotate, 0);
assert.equal(sixMonthAxis.axisLabel.formatter(0), 'ม.ค. 69');
assert.equal(sixMonthAxis.axisLabel.formatter(1), 'ก.พ. 69');
assert.equal(sixMonthAxis.axisLabel.formatter(2), '');
assert.equal(sixMonthAxis.axisLabel.formatter(3), 'มี.ค. 69');
assert.equal(sixMonths.map((_, index) => sixMonthAxis.axisLabel.formatter(sixMonthPositions[index])).filter(Boolean).length, 6);
assert.equal(sixMonthChart.getModel().getSeriesByIndex(0).getData().count(), sixMonths.length);
for (let index = 0; index < sixMonths.length; index += 1) {
  const plottedPoint = sixMonthChart.convertToPixel({ seriesIndex: 0 }, [sixMonthPositions[index], index]);
  const curvePoint = sixMonthChart.convertToPixel({ xAxisIndex: 1 }, sixMonthPositions[index]);
  assert.ok(Math.abs(plottedPoint[0] - curvePoint) < 0.01, `Month ${sixMonths[index]} must preserve its calendar position`);
}
const sixMonthSvg = sixMonthChart.renderToSVGString();
for (let index = 0; index < sixMonths.length; index += 1) {
  assert.ok(sixMonthSvg.includes(sixMonthAxis.axisLabel.formatter(sixMonthPositions[index])), `SVG must render observed month ${index + 1} at desktop width`);
}
sixMonthChart.dispose();

const narrowSixMonthChart = renderTrendAxis(sixMonths, sixMonthPositions, '#1e293b', 527);
const narrowSixMonthSvg = narrowSixMonthChart.renderToSVGString();
const narrowRenderedMonths = sixMonths
  .map((_, index) => sixMonthAxis.axisLabel.formatter(sixMonthPositions[index]))
  .filter(label => narrowSixMonthSvg.includes(label));
assert.ok(
  narrowRenderedMonths.length > 0 && narrowRenderedMonths.length < sixMonths.length,
  'hideOverlap must suppress colliding month labels on narrow viewports'
);
narrowSixMonthChart.dispose();

const sevenMonthLabels = [...sixMonths, 'กรกฎาคม 2569'];
const sevenMonthChart = renderTrendAxis(sevenMonthLabels);
const visibleMonthLabels = sevenMonthLabels
  .map((_, index) => sevenMonthChart.getOption().xAxis[0].axisLabel.formatter(index))
  .filter(Boolean);
assert.equal(visibleMonthLabels.length, 6);
assert.equal(sevenMonthChart.getModel().getSeriesByIndex(0).getData().count(), sevenMonthLabels.length);
sevenMonthChart.dispose();

console.log('PASS trend chart month axis retains dark labels, balanced endpoint insets, calendar gaps, and up to six readable labels in a 420px chart');
