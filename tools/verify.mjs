import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="es"[^>]*\bdata-region="ES"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msMonthlyVal"/);
  assert.match(html, /id="msAnnualVal"/);
  assert.match(html, /id="msEffRateVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual es + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const esKeys = Object.keys(messages.es).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, esKeys);
  assert.deepStrictEqual(zhKeys, esKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.es[field], `Missing es.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.es[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: 2026 SS 6.50% (MEI 0.15%) + €61,214.40 max base & AEAT IRPF scale', () => {
  const at30k = calc.computeEsIrpfNeto({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '30000', employeeSsRatePct: '6.50' }, { evaluationDate: '2026-06-01' });
  assert.equal(at30k.ok, true);
  assert.equal(at30k.employeeSsEur, 195000, '2026 SS on €30,000 at 6.50% must be €1,950.00');
  assert.equal(at30k.irpfTaxEur, 492600);
  assert.equal(at30k.netAnnualEur, 2312400);

  const at30kCustom = calc.computeEsIrpfNeto({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '30000', employeeSsRatePct: '6.47' }, { evaluationDate: '2026-06-01' });
  assert.equal(at30kCustom.ok, true);
  assert.equal(at30kCustom.employeeSsEur, 194100, 'Custom SS rate 6.47% on €30,000 must be €1,941.00');

  const atLegacy2025Cap = calc.computeEsIrpfNeto({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '58914', employeeSsRatePct: '6.50' }, { evaluationDate: '2026-06-01' });
  assert.equal(atLegacy2025Cap.ok, true);
  assert.equal(atLegacy2025Cap.ssCapped, false, '2025 cap €58,914 must NOT be capped in 2026');
  assert.equal(atLegacy2025Cap.employeeSsEur, 382941);

  const at2026Cap = calc.computeEsIrpfNeto({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '61214.40', employeeSsRatePct: '6.50' }, { evaluationDate: '2026-06-01' });
  assert.equal(at2026Cap.ok, true);
  assert.equal(at2026Cap.ssCapped, false);
  assert.equal(at2026Cap.employeeSsEur, 397894);

  const above2026Cap = calc.computeEsIrpfNeto({ ...BASE_DEFAULTS, grossAnnualSalaryEur: '80000', employeeSsRatePct: '6.50' }, { evaluationDate: '2026-06-01' });
  assert.equal(above2026Cap.ok, true);
  assert.equal(above2026Cap.ssCapped, true);
  assert.equal(above2026Cap.ssBaseEur, 6121440);
  assert.equal(above2026Cap.employeeSsEur, 397894);
  assert.equal(above2026Cap.irpfTaxEur, 2315648);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeEsIrpfNeto AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeEsIrpfNeto(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3dp EUR, out-of-range SS rates, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, grossAnnualSalaryEur: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualSalaryEur: '1000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualSalaryEur: '35,000' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, grossAnnualSalaryEur: '35000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, employeeSsRatePct: '5.99' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, employeeSsRatePct: '7.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, employeeSsRatePct: '6.505' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, payments: '13' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, childrenCount: '4' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeEsIrpfNeto(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('es-irpf-neto', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/es-irpf-neto/');
  assert.equal(shell.getCleanShareUrl('es-irpf-neto', { protocol: 'https:', origin: 'https://example.test', pathname: '/es-irpf-neto/' }), 'https://example.test/es-irpf-neto/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, payments: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeEsIrpfNeto(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
