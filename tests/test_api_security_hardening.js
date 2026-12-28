import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');

console.log('--- Testing API Input Validation, Sanitization & Proxy Hardening ---');

const sec = await import('../api/_security.js');
assert.strictEqual(sec.OFFICIAL_CROPS.length, 12, 'OFFICIAL_CROPS must list all 12 economic crops');

assert.strictEqual(sec.isValidThaiMonthParam(''), true);
assert.strictEqual(sec.isValidThaiMonthParam('ธันวาคม 2569'), true);
assert.strictEqual(sec.isValidThaiMonthParam('กุมภาพันธ์ 2570'), true);
assert.strictEqual(sec.isValidThaiMonthParam('<script>alert(1)</script>'), false);
assert.strictEqual(sec.isValidThaiMonthParam('ธันวาคม 2569&action=delete'), false);
assert.strictEqual(sec.isValidThaiMonthParam('ก'.repeat(50)), false);

assert.strictEqual(sec.sanitizeExternalHttpsUrl('https://docs.google.com/forms/d/e/test/viewform'), 'https://docs.google.com/forms/d/e/test/viewform');
assert.strictEqual(sec.sanitizeExternalHttpsUrl('https://forms.gle/abc123'), 'https://forms.gle/abc123');
assert.strictEqual(sec.sanitizeExternalHttpsUrl('javascript:alert(1)'), '');
assert.strictEqual(sec.sanitizeExternalHttpsUrl('data:text/html,<script>alert(1)</script>'), '');
assert.strictEqual(sec.sanitizeExternalHttpsUrl('http://insecure.example.com'), '');
assert.strictEqual(sec.sanitizeExternalHttpsUrl('not-a-url'), '');

assert.strictEqual(sec.neutralizeSheetFormulaText('นายสมชาย ใจดี', 120), 'นายสมชาย ใจดี');
assert.strictEqual(sec.neutralizeSheetFormulaText('=IMPORTXML("http://evil")', 120), "'=IMPORTXML(\"http://evil\")");
assert.strictEqual(sec.neutralizeSheetFormulaText('+cmd|calc', 120), "'+cmd|calc");
assert.strictEqual(sec.neutralizeSheetFormulaText('-2+3', 120), "'-2+3");
assert.strictEqual(sec.neutralizeSheetFormulaText('@SUM(A1:A2)', 120), "'@SUM(A1:A2)");
assert.strictEqual(sec.neutralizeSheetFormulaText('A\u0000B\r\nC', 120), 'AB C');

const emptyCrops = sec.sanitizeCropsPayload({});
assert.strictEqual(emptyCrops.valid, true);
assert.deepStrictEqual(emptyCrops.crops, {});

const validCrops = sec.sanitizeCropsPayload({
  'ทุเรียน': { area: 123.456, hh: 45 },
  'หอมแดง': { area: '0', hh: '0' }
});
assert.strictEqual(validCrops.valid, true);
assert.strictEqual(validCrops.crops['ทุเรียน'].area, 123.46);
assert.strictEqual(validCrops.crops['ทุเรียน'].hh, 45);
assert.strictEqual(validCrops.crops['หอมแดง'].area, 0);
assert.strictEqual(validCrops.crops['หอมแดง'].hh, 0);

const unknownCrop = sec.sanitizeCropsPayload({ 'พืชปลอม': { area: 10, hh: 1 } });
assert.strictEqual(unknownCrop.valid, false);

const protoPollution = sec.sanitizeCropsPayload(JSON.parse('{"__proto__":{"polluted":true}}'));
assert.strictEqual(protoPollution.valid, false);
assert.strictEqual(({}).polluted, undefined);

const negativeArea = sec.sanitizeCropsPayload({ 'ทุเรียน': { area: -5, hh: 1 } });
assert.strictEqual(negativeArea.valid, false);

const nonFiniteHH = sec.sanitizeCropsPayload({ 'ทุเรียน': { area: 10, hh: 'NaN' } });
assert.strictEqual(nonFiniteHH.valid, false);

const stripped = sec.stripPdpaFields({
  formUrl: 'javascript:alert(1)',
  districts: [
    { name: 'เมืองศรีสะเกษ', reporterName: 'ลับ', reporterPhone: '081-111-2222', channel: 'Dashboard', note: 'internal' }
  ]
});
assert.strictEqual(stripped.formUrl, '');
assert.strictEqual(stripped.districts[0].reporterName, undefined);
assert.strictEqual(stripped.districts[0].reporterPhone, undefined);
assert.strictEqual(stripped.districts[0].channel, undefined);
assert.strictEqual(stripped.districts[0].note, undefined);

const dashboardMod = await import('../api/dashboard.js');
const updateMod = await import('../api/update.js');
const dashboardHandler = dashboardMod.default;
const updateHandler = updateMod.default;

function createMockRes() {
  return {
    statusCode: null,
    headers: {},
    payload: null,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.payload = data; return this; }
  };
}

const prevGasUrl = process.env.GAS_API_URL;
const prevFetch = globalThis.fetch;
try {
  process.env.GAS_API_URL = 'https://example.test/gas';

  const badMonthRes = createMockRes();
  await dashboardHandler({ method: 'GET', query: { month: '<script>1</script>' } }, badMonthRes);
  assert.strictEqual(badMonthRes.statusCode, 400, 'dashboard must reject invalid month query param');

  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    headers: { get: () => 'text/html; charset=utf-8' },
    text: async () => '<!doctype html><html><body>Google Login</body></html>'
  });
  const htmlUpstreamRes = createMockRes();
  await dashboardHandler({ method: 'GET', query: { month: 'ธันวาคม 2569' } }, htmlUpstreamRes);
  assert.strictEqual(htmlUpstreamRes.statusCode, 502);
  assert(!htmlUpstreamRes.payload.error.includes('Google Apps Script'), '502 error must NOT leak GAS internals');
  assert(!htmlUpstreamRes.payload.error.includes('Who has access'), '502 error must NOT leak GAS deployment hints');

  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    headers: { get: () => 'application/json; charset=utf-8' },
    text: async () => JSON.stringify({ currentMonth: 'ธันวาคม 2569', districts: [] })
  });
  const normalDashRes = createMockRes();
  await dashboardHandler({ method: 'GET', query: { month: 'ธันวาคม 2569' } }, normalDashRes);
  assert.strictEqual(normalDashRes.statusCode, 200);
  assert.strictEqual(normalDashRes.headers['cache-control'], 's-maxage=60, stale-while-revalidate=300', 'normal dashboard GET must keep CDN SWR caching');

  const forcedDashRes = createMockRes();
  await dashboardHandler({ method: 'GET', query: { month: 'ธันวาคม 2569', force: 'true' } }, forcedDashRes);
  assert.strictEqual(forcedDashRes.statusCode, 200);
  assert.strictEqual(forcedDashRes.headers['cache-control'], 'no-store', 'force=true dashboard refresh must bypass CDN cache with no-store');

  globalThis.fetch = async () => {
    const err = new Error('The operation was aborted due to timeout');
    err.name = 'TimeoutError';
    throw err;
  };
  const timeoutDashRes = createMockRes();
  await dashboardHandler({ method: 'GET', query: { month: 'ธันวาคม 2569' } }, timeoutDashRes);
  assert.strictEqual(timeoutDashRes.statusCode, 504, 'dashboard must return 504 on upstream timeout');

  const todayGuard = updateMod.evaluateUpdateCycleGuard('', new Date());
  if (todayGuard.allowed) {
    let forwardedBody = null;
    globalThis.fetch = async (_url, opts) => {
      forwardedBody = JSON.parse(opts.body);
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ status: 'success', district: 'เมืองศรีสะเกษ' })
      };
    };

    const badCropRes = createMockRes();
    await updateHandler({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { district: 'เมืองศรีสะเกษ', month: todayGuard.currentMonth, crops: { 'ทุเรียน': { area: -10, hh: 1 } } }
    }, badCropRes);
    assert.strictEqual(badCropRes.statusCode, 400, 'update must reject negative crop area');

    const badCtRes = createMockRes();
    await updateHandler({
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: { district: 'เมืองศรีสะเกษ', month: todayGuard.currentMonth, crops: {} }
    }, badCtRes);
    assert.strictEqual(badCtRes.statusCode, 415, 'update must reject non-JSON Content-Type when header is provided');

    const formulaRes = createMockRes();
    await updateHandler({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: {
        district: 'เมืองศรีสะเกษ',
        month: todayGuard.currentMonth,
        reporterName: '=IMPORTXML("https://evil.test")',
        reporterPhone: '081-234-5678',
        crops: { 'ทุเรียน': { area: 12.345, hh: 5 } }
      }
    }, formulaRes);
    assert.strictEqual(formulaRes.statusCode, 200);
    assert.strictEqual(formulaRes.headers['cache-control'], 'no-store');
    assert.strictEqual(forwardedBody.reporterName.startsWith("'="), true, 'Formula injection in reporterName must be neutralized');
    assert.strictEqual(forwardedBody.reporterPhone, '081-234-5678');
    assert.strictEqual(forwardedBody.crops['ทุเรียน'].area, 12.35);
    assert.strictEqual(forwardedBody.crops['ทุเรียน'].hh, 5);

    globalThis.fetch = async () => {
      const err = new Error('The operation was aborted due to timeout');
      err.name = 'TimeoutError';
      throw err;
    };
    const timeoutUpdateRes = createMockRes();
    await updateHandler({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: {
        district: 'เมืองศรีสะเกษ',
        month: todayGuard.currentMonth,
        crops: { 'ทุเรียน': { area: 10, hh: 2 } }
      }
    }, timeoutUpdateRes);
    assert.strictEqual(timeoutUpdateRes.statusCode, 504, 'update must return 504 on upstream timeout');
  }
} finally {
  if (prevGasUrl === undefined) delete process.env.GAS_API_URL;
  else process.env.GAS_API_URL = prevGasUrl;
  globalThis.fetch = prevFetch;
}

const updateApiSrc = fs.readFileSync(path.join(ROOT, 'api', 'update.js'), 'utf-8');
assert(
  updateApiSrc.includes("err?.name === 'TimeoutError'") && updateApiSrc.includes('res.status(504)'),
  'api/update.js must return 504 on upstream TimeoutError/AbortError'
);

const viteSrc = fs.readFileSync(path.join(ROOT, 'vite.config.js'), 'utf-8');
assert(viteSrc.includes('MAX_DEV_BODY_BYTES'), 'vite.config.js must enforce MAX_DEV_BODY_BYTES limit');
assert(!viteSrc.includes('error: err.message'), 'vite.config.js must not leak raw err.message in API responses');

console.log('✓ All API input validation, sanitization, formula-injection, PDPA, and proxy hardening tests passed');
