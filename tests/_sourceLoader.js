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
    path.join(ROOT, 'src', 'shared', 'constants', 'crops.js'),
    path.join(ROOT, 'src', 'shared', 'components', 'EChartBox.jsx'),
    path.join(ROOT, 'src', 'modules', 'crops', 'components', 'ChartsSection.jsx'),
    path.join(ROOT, 'src', 'modules', 'crops', 'components', 'TrendChartCard.jsx'),
    path.join(ROOT, 'src', 'modules', 'crops', 'components', 'OverviewChartsGrid.jsx'),
    path.join(ROOT, 'src', 'modules', 'crops', 'components', 'DeepDiveChartCard.jsx'),
    path.join(ROOT, 'src', 'modules', 'crops', 'components', 'ComparisonChartCard.jsx')
  ];
  return paths.map(p => fs.readFileSync(p, 'utf-8')).join('\n');
}

export function readAppBundle() {
  const paths = [
    path.join(ROOT, 'src', 'App.jsx'),
    path.join(ROOT, 'src', 'modules', 'crops', 'CropsModule.jsx'),
    path.join(ROOT, 'src', 'modules', 'crops', 'utils', 'dataset.js'),
    path.join(ROOT, 'src', 'shared', 'utils', 'cropsCache.js'),
    path.join(ROOT, 'src', 'modules', 'crops', 'components', 'HeaderBar.jsx'),
    path.join(ROOT, 'src', 'modules', 'crops', 'components', 'KpiAndTimelineSection.jsx'),
    path.join(ROOT, 'src', 'shared', 'constants', 'pageAttribution.js'),
    path.join(ROOT, 'src', 'shared', 'components', 'LicenseSpecBlock.jsx'),
    path.join(ROOT, 'src', 'shared', 'components', 'SystemInfoModals.jsx')
  ];
  return paths.map(p => fs.readFileSync(p, 'utf-8')).join('\n');
}
