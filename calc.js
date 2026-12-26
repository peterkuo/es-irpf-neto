'use strict';

// Spain (ES) Bruto -> Neto IRPF & Seguridad Social calculation engine (2025-2026 model).
// Covers regimen comun Autonomous Communities (State + Regional scales).
// All monetary values are in EUR.

const GROSS_PRESETS = [18000, 28000, 40000, 60000];
const CHART_MIN = 15000;
const CHART_MAX = 100000;
const CHART_STEP = 1000;

// Seguridad Social (Trabajador 2025):
// Contingencias comunes 4.70% + Desempleo indefinido 1.55% + FP 0.10% + MEI 0.13% = 6.48%
const SS_RATE = 0.0648;
const SS_MAX_BASE = 58914; // 4,909.50 EUR/month x 12 (2025 max base)

const GENERAL_WORK_EXPENSE = 2000;
const PERSONAL_MIN_BASE = 5550;
const CHILDREN_MIN_MAP = Object.freeze({ 0: 0, 1: 2400, 2: 5100 });

// Escala Estatal General (Art. 63 Ley 35/2006)
const STATE_SCALE = Object.freeze([
  [12450, 0.095],
  [20200, 0.12],
  [35200, 0.15],
  [60000, 0.185],
  [300000, 0.225],
  [Infinity, 0.245]
]);

// Escalas Autonomicas 2025-2026 (regimen comun)
const REGIONAL_SCALES = Object.freeze({
  general: Object.freeze([
    [12450, 0.095],
    [20200, 0.12],
    [35200, 0.15],
    [60000, 0.185],
    [Infinity, 0.225]
  ]),
  madrid: Object.freeze([
    [13362.22, 0.085],
    [19004.63, 0.107],
    [35425.68, 0.128],
    [57320.40, 0.174],
    [Infinity, 0.205]
  ]),
  cataluna: Object.freeze([
    [12450, 0.095],
    [17707.20, 0.12],
    [21000, 0.14],
    [33007.20, 0.15],
    [53407.20, 0.188],
    [90000, 0.215],
    [120000, 0.235],
    [175000, 0.245],
    [Infinity, 0.255]
  ]),
  andalucia: Object.freeze([
    [13000, 0.095],
    [21100, 0.12],
    [35200, 0.15],
    [60000, 0.185],
    [Infinity, 0.225]
  ]),
  valencia: Object.freeze([
    [12000, 0.09],
    [22000, 0.12],
    [32000, 0.15],
    [42000, 0.175],
    [52000, 0.20],
    [65000, 0.225],
    [80000, 0.25],
    [120000, 0.265],
    [140000, 0.275],
    [175000, 0.285],
    [Infinity, 0.295]
  ]),
  galicia: Object.freeze([
    [12450, 0.09],
    [20200, 0.1165],
    [35200, 0.149],
    [47600, 0.184],
    [60000, 0.215],
    [Infinity, 0.225]
  ])
});

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const gross = Math.round(clampNumber(input.gross, 10000, 300000, 30000));
  const payments = Number(input.payments) === 14 ? 14 : 12;
  const region = Object.hasOwn(REGIONAL_SCALES, input.region) ? input.region : 'madrid';
  const childrenNum = Number(input.children);
  const children = childrenNum === 1 || childrenNum === 2 ? childrenNum : 0;
  return { gross, payments, region, children };
}

function applyScale(amount, scale) {
  if (amount <= 0) return 0;
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of scale) {
    if (amount <= prev) break;
    const slice = Math.min(amount, limit) - prev;
    if (slice > 0) tax += slice * rate;
    prev = limit;
  }
  return tax;
}

function marginalBracketRate(amount, scale) {
  if (amount <= 0) return scale[0][1];
  for (const [limit, rate] of scale) {
    if (amount <= limit) return rate;
  }
  return scale[scale.length - 1][1];
}

// Art. 20 LIRPF work income reduction (2024-2026: up to 7,302 EUR)
function workIncomeReduction(rntPrevio) {
  if (rntPrevio <= 0) return 0;
  if (rntPrevio <= 14852) return Math.min(rntPrevio, 7302);
  if (rntPrevio <= 17673.52) return Math.max(0, 7302 - 1.75 * (rntPrevio - 14852));
  if (rntPrevio < 19747.50) return Math.max(0, 2364.34 - 1.14 * (rntPrevio - 17673.52));
  return 0;
}

function evaluateSalary(input = {}) {
  const cfg = normalizeConfig(input);
  const gross = cfg.gross;

  // 1. Seguridad Social (capped at max annual base)
  const ssBase = Math.min(gross, SS_MAX_BASE);
  const socialSecurity = ssBase * SS_RATE;

  // 2. Net work income & base liquidable
  const deductibleExpenses = Math.min(gross - socialSecurity, GENERAL_WORK_EXPENSE);
  const rntPrevio = Math.max(0, gross - socialSecurity - Math.max(0, deductibleExpenses));
  const reduction = workIncomeReduction(rntPrevio);
  const baseLiquidable = Math.max(0, rntPrevio - reduction);

  // 3. Personal & family minimum
  const personalFamilyMin = PERSONAL_MIN_BASE + CHILDREN_MIN_MAP[cfg.children];

  // 4. State + Regional IRPF cuota
  const regionalScale = REGIONAL_SCALES[cfg.region];
  const minApplied = Math.min(baseLiquidable, personalFamilyMin);
  const irpfState = Math.max(0, applyScale(baseLiquidable, STATE_SCALE) - applyScale(minApplied, STATE_SCALE));
  const irpfRegional = Math.max(0, applyScale(baseLiquidable, regionalScale) - applyScale(minApplied, regionalScale));
  const irpf = irpfState + irpfRegional;

  // 5. Totals & monthly breakdown (SS always prorated over 12 months per Spanish LGSS)
  const totalDeduction = socialSecurity + irpf;
  const annualNet = Math.max(0, gross - totalDeduction);

  const monthly12 = annualNet / 12;
  const regularMonth14 = Math.max(0, gross / 14 - socialSecurity / 12 - irpf / 14);
  const extraPay14 = Math.max(0, gross / 14 - irpf / 14);

  const activeMonthly = cfg.payments === 14 ? regularMonth14 : monthly12;
  const activeExtra = cfg.payments === 14 ? extraPay14 : 0;

  const effectiveIrpfRate = gross > 0 ? (irpf / gross) * 100 : 0;
  const effectiveSsRate = gross > 0 ? (socialSecurity / gross) * 100 : 0;
  const effectiveTotalRate = gross > 0 ? (totalDeduction / gross) * 100 : 0;
  const marginalIrpfRate = baseLiquidable > personalFamilyMin
    ? (marginalBracketRate(baseLiquidable, STATE_SCALE) + marginalBracketRate(baseLiquidable, regionalScale)) * 100
    : 0;

  return {
    config: cfg,
    gross,
    socialSecurity,
    irpfState,
    irpfRegional,
    irpf,
    totalDeduction,
    annualNet,
    monthly12,
    regularMonth14,
    extraPay14,
    activeMonthly,
    activeExtra,
    effectiveIrpfRate,
    effectiveSsRate,
    effectiveTotalRate,
    marginalIrpfRate,
    baseLiquidable,
    personalFamilyMin
  };
}

function computeSalaryCurve(options = {}) {
  const baseCfg = normalizeConfig(options);
  const points = [];
  for (let g = CHART_MIN; g <= CHART_MAX; g += CHART_STEP) {
    const res = evaluateSalary({ ...baseCfg, gross: g });
    points.push({
      gross: g,
      net: res.annualNet,
      irpf: res.irpf,
      ss: res.socialSecurity,
      marginal: res.marginalIrpfRate
    });
  }
  return points;
}

if (typeof module !== 'undefined') {
  module.exports = {
    GROSS_PRESETS,
    CHART_MIN,
    CHART_MAX,
    SS_RATE,
    SS_MAX_BASE,
    REGIONAL_SCALES,
    normalizeConfig,
    evaluateSalary,
    computeSalaryCurve
  };
}
