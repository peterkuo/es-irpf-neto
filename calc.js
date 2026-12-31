/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.esIrpfNetoCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('es-irpf-neto: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "es-irpf-neto-2026",
    region: "ES",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Agencia Tributaria (AEAT) & Seguridad Social",
    officialUrl: "https://sede.agenciatributaria.gob.es/Sede/irpf.html",
    currency: "EUR",
    timeZone: "Europe/Madrid"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'es-irpf-neto-state-v2',
    mirrorV2: 'es-irpf-neto-mirror-v2',
    optIn: 'es-irpf-neto-optin-v2',
    optInGen: 'es-irpf-neto-optingen-v2',
    lang: 'es-irpf-neto-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "grossAnnualSalaryEur": "35000",
  "employeeSsRatePct": "6.50",
  "payments": "12",
  "childrenCount": "0"
});

  const PRESETS = Object.freeze({
  "entry24k": {
    "grossAnnualSalaryEur": "24000",
    "employeeSsRatePct": "6.50",
    "payments": "14",
    "childrenCount": "0"
  },
  "mid35k": {
    "grossAnnualSalaryEur": "35000",
    "employeeSsRatePct": "6.50",
    "payments": "12",
    "childrenCount": "0"
  },
  "cap61k": {
    "grossAnnualSalaryEur": "61214.40",
    "employeeSsRatePct": "6.50",
    "payments": "12",
    "childrenCount": "1"
  },
  "senior80k": {
    "grossAnnualSalaryEur": "80000",
    "employeeSsRatePct": "6.50",
    "payments": "14",
    "childrenCount": "2"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeEsIrpfNeto: evaluate,
    evaluateRuntimeWithDrafts
  });
});
