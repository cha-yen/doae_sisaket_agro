import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing Feature-Sliced Architecture, <= 1,000 Line Hard Limit, Zero Comments, Domain URLs & IP Guard (v2.44.4) ---');

function walkFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some(ext => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

const sourceDirs = [
  { dir: path.join(ROOT, 'src'), exts: ['.js', '.jsx', '.css'] },
  { dir: path.join(ROOT, 'gas'), exts: ['.gs'] },
  { dir: path.join(ROOT, 'api'), exts: ['.js'] }
];

const hardCeiling = 1000;
const checkedFiles = [];

for (const { dir, exts } of sourceDirs) {
  for (const filePath of walkFiles(dir, exts)) {
    const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf-8');
    const lineCount = content.split(/\r?\n/).length;
    checkedFiles.push({ rel, lineCount });

    assert(
      lineCount <= hardCeiling,
      `Hard ceiling violated: ${rel} has ${lineCount} lines (must be <= ${hardCeiling})`
    );

    if (!filePath.endsWith('.css')) {
      assert(
        !/^\s*\/\/|^\s*\/\*|\*\//m.test(content),
        `Zero comments rule violated in ${rel}`
      );
    }

    assert(
      !content.includes('doae-sisaket-crops.vercel.app'),
      `Legacy domain doae-sisaket-crops.vercel.app must NOT exist in ${rel}`
    );
  }
}

assert(checkedFiles.length >= 20, `Expected modular codebase (>= 20 source files), found ${checkedFiles.length}`);
const maxFile = checkedFiles.reduce((a, b) => (b.lineCount > a.lineCount ? b : a), checkedFiles[0]);
console.log(`✓ Audited ${checkedFiles.length} source files (max: ${maxFile.rel} = ${maxFile.lineCount} lines <= ${hardCeiling}, 0 comments, 0 legacy domains)`);

const requiredFeatureSlicedPaths = [
  'src/App.jsx',
  'src/shared/components/EChartBox.jsx',
  'src/shared/components/KpiStatCard.jsx',
  'src/shared/components/Tooltip.jsx',
  'src/shared/components/ScreenLoaderOverlay.jsx',
  'src/shared/components/DiamondLoader.jsx',
  'src/shared/components/WelcomeCloudsCanvas.jsx',
  'src/shared/components/WelcomeSplashScreen.jsx',
  'src/shared/components/LicenseSpecBlock.jsx',
  'src/shared/components/ModalCloseButton.jsx',
  'src/shared/components/RouteErrorBoundary.jsx',
  'src/shared/components/SiteFooter.jsx',
  'src/shared/components/SystemInfoModals.jsx',
  'src/shared/constants/districts22.js',
  'src/shared/constants/crops.js',
  'src/shared/constants/pageAttribution.js',
  'src/shared/hooks/useAnimatedCounter.js',
  'src/shared/hooks/useRouteTransition.js',
  'src/shared/hooks/useOverviewWelcomeReadiness.js',
  'src/shared/components/WeatherConditionIcon.jsx',
  'src/shared/utils/weatherFormat.js',
  'src/shared/utils/airQualityFormat.js',
  'src/shared/utils/waterFormat.js',
  'src/shared/utils/marketFormat.js',
  'src/shared/utils/cropsCache.js',
  'src/shared/utils/welcomeSplash.js',
  'src/shared/styles/index.css',
  'src/shared/styles/DiamondLoader.css',
  'src/modules/overview/OverviewModule.jsx',
  'src/modules/overview/components/OverviewHeader.jsx',
  'src/modules/overview/components/CropsOverviewCard.jsx',
  'src/modules/overview/components/WeatherOverviewCard.jsx',
  'src/modules/overview/components/EnvironmentOverviewCard.jsx',
  'src/modules/overview/components/WaterOverviewCard.jsx',
  'src/modules/overview/components/MarketOverviewCard.jsx',
  'src/modules/crops/CropsModule.jsx',
  'src/modules/weather/WeatherModule.jsx',
  'src/modules/environment/EnvironmentModule.jsx',
  'src/modules/water/WaterModule.jsx',
  'src/modules/market/MarketModule.jsx',
  'api/_envConfig.js',
  'api/_agroWater.js',
  'api/_agroMarket.js',
  'api/agro.js',
  'src/modules/crops/components/HeaderBar.jsx',
  'src/modules/crops/components/KpiAndTimelineSection.jsx',
  'src/modules/crops/components/ChartsSection.jsx',
  'src/modules/crops/components/DataTableSection.jsx',
  'src/modules/crops/components/DistrictUpdateModal.jsx',
  'src/modules/crops/utils/dataset.js',
  'src/modules/crops/utils/plantingSurvey.js',
  'src/modules/crops/utils/exportExcel.js'
];
for (const relPath of requiredFeatureSlicedPaths) {
  assert(fs.existsSync(path.join(ROOT, relPath)), `Feature-Sliced path missing: ${relPath}`);
}
const removedLegacyDirs = ['src/components', 'src/constants', 'src/hooks', 'src/styles', 'src/utils'];
for (const legacyDir of removedLegacyDirs) {
  assert(!fs.existsSync(path.join(ROOT, legacyDir)), `Legacy directory must be removed: ${legacyDir}`);
}
const appShellLines = fs.readFileSync(path.join(ROOT, 'src', 'App.jsx'), 'utf-8').trim().split(/\r?\n/).length;
assert(appShellLines <= 90, `src/App.jsx must remain a lightweight Root Router Shell (<= 90 lines, got ${appShellLines})`);
const { SISAKET_DISTRICTS_22, DISTRICT_NAMES } = await import('../src/shared/constants/districts22.js');
assert.strictEqual(SISAKET_DISTRICTS_22.length, 22, 'SISAKET_DISTRICTS_22 must contain exactly 22 districts');
assert.strictEqual(DISTRICT_NAMES.length, 22, 'DISTRICT_NAMES must contain exactly 22 districts');
SISAKET_DISTRICTS_22.forEach(d => {
  assert(d.name && typeof d.lat === 'number' && typeof d.lon === 'number', `Invalid district GPS record: ${JSON.stringify(d)}`);
});
console.log('✓ Feature-Sliced architecture (src/shared + src/modules/crops), Thin App.jsx shell, and 22-district GPS constants verified');

assert(!fs.existsSync(path.join(ROOT, 'Code.gs')), 'Legacy root monolithic Code.gs must be removed in favor of gas/*.gs');
const gasFiles = fs.readdirSync(path.join(ROOT, 'gas')).filter(f => f.endsWith('.gs'));
assert(gasFiles.length >= 5, 'gas/ must contain modular .gs source files');

execSync('node scripts/build-gas.mjs', { cwd: ROOT, stdio: 'pipe' });
const builtGasPath = path.join(ROOT, 'dist-gas', 'Code.gs');
assert(fs.existsSync(builtGasPath), 'build-gas.mjs must output dist-gas/Code.gs');
const builtGas = fs.readFileSync(builtGasPath, 'utf-8');
assert(/SCRIPT_VERSION:\s*'v\d+\.\d+\.\d+'/.test(builtGas), 'Built dist-gas/Code.gs must carry a valid SemVer SCRIPT_VERSION');
assert(builtGas.includes('https://doae-sisaket-agro.vercel.app/'), 'Built dist-gas/Code.gs must use new domain https://doae-sisaket-agro.vercel.app/');
assert(!builtGas.includes('doae-sisaket-crops.vercel.app'), 'Built dist-gas/Code.gs must NOT contain legacy doae-sisaket-crops.vercel.app URL');
console.log(`✓ Modular gas/ (${gasFiles.length} files) compiles cleanly to dist-gas/Code.gs (decoupled GAS SemVer + new domain)`);

const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf-8');
assert(gitignore.includes('GEMINI.md'), '.gitignore must protect private GEMINI.md');
assert(gitignore.includes('.GEMINI.md'), '.gitignore must protect .GEMINI.md');
assert(gitignore.includes('dist-gas/'), '.gitignore must ignore generated dist-gas/ bundle');

const trackedGemini = execSync('git ls-files .env .env.local .env.production GEMINI.md .GEMINI.md AGENTS.md dist-gas', { cwd: ROOT, encoding: 'utf-8' }).trim();
assert.strictEqual(trackedGemini, '', `Private rulebook, .env secrets, or dist-gas must NEVER be tracked by Git (found: ${trackedGemini})`);
console.log('✓ IP & Secret Protection verified: .env*, GEMINI.md, and dist-gas/ are gitignored and untracked');

console.log('\n--- ALL v2.44.4 ARCHITECTURE & LINE-LIMIT GUARD TESTS PASSED ---');
