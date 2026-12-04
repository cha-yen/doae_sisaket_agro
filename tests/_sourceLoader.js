import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT = path.join(__dirname, '..');

export function readGasBundle() {
  const gasDir = path.join(ROOT, 'gas');
  const files = fs.readdirSync(gasDir).filter(f => f.endsWith('.gs')).sort((a, b) => a.localeCompare(b));
  return files.map(f => fs.readFileSync(path.join(gasDir, f), 'utf-8').replace(/\r\n/g, '\n').trim()).join('\n\n') + '\n';
}

export function readChartsBundle() {
  const paths = [
    path.join(ROOT, 'src', 'constants', 'crops.js'),
    path.join(ROOT, 'src', 'components', 'charts', 'EChartBox.jsx'),
    path.join(ROOT, 'src', 'components', 'charts', 'ChartsSection.jsx'),
    path.join(ROOT, 'src', 'components', 'charts', 'TrendChartCard.jsx'),
    path.join(ROOT, 'src', 'components', 'charts', 'OverviewChartsGrid.jsx'),
    path.join(ROOT, 'src', 'components', 'charts', 'DeepDiveChartCard.jsx'),
    path.join(ROOT, 'src', 'components', 'charts', 'ComparisonChartCard.jsx')
  ];
  return paths.map(p => fs.readFileSync(p, 'utf-8')).join('\n');
}

export function readAppBundle() {
  const paths = [
    path.join(ROOT, 'src', 'App.jsx'),
    path.join(ROOT, 'src', 'utils', 'dataset.js'),
    path.join(ROOT, 'src', 'components', 'layout', 'HeaderBar.jsx'),
    path.join(ROOT, 'src', 'components', 'layout', 'KpiAndTimelineSection.jsx'),
    path.join(ROOT, 'src', 'components', 'modals', 'SystemInfoModals.jsx')
  ];
  return paths.map(p => fs.readFileSync(p, 'utf-8')).join('\n');
}
