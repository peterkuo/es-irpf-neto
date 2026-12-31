# LAW-SPEC: Spain 2026 IRPF Income Tax & Social Security Net Salary (`es-irpf-neto`)

## 1. Metadata & Effective Window
- **App Slug**: `es-irpf-neto`
- **Jurisdiction**: Spain (ES — Agencia Tributaria / Seguridad Social)
- **Statute / Scheme**: Ley del IRPF (2026 General Reference Scale: 19% / 24% / 30% / 37% / 45% / 47% at €12,450 / €20,200 / €35,200 / €60,000 / €300,000; Mínimo Personal €5,550; Deductible Work Expenses €2,000; Employee SS ~6.47%–6.50% incl. 4.70% CC + 1.55% Desempleo + 0.10% FP + MEI)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Agencia Tributaria (AEAT / agenciatributaria.es) | Escala general del IRPF (19 % / 24 % / 30 % / 37 % / 45 % / 47 %) & Mínimo personal (€5.550) | https://sede.agenciatributaria.gob.es/Sede/irpf.html |
| S2 | Seguridad Social (Seg-Social.es) | Tipos de cotización Régimen General 2026 (Trabajador: 4,70 % CC + 1,55 % desempleo indefinido + 0,10 % FP + MEI) | https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/36537 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossAnnualSalaryEur` | number | `>= 0` | `35000` | Annual gross employment salary in EUR. |
| `employeeSsRatePct` | number | `6.0..7.0` | `6.47` | Combined employee SS rate (permanent contract ~`6.47%`–`6.50%` incl. MEI, capped at max SS base). |

### 3.2 Core Statutory Constants (2026 General Reference Scale, S1, S2)
1. **IRPF Progressive Brackets (State + Reference Autonomic)**:
   - `€0 – €12,450`: **`19%`**
   - `€12,450 – €20,200`: **`24%`**
   - `€20,200 – €35,200`: **`30%`**
   - `€35,200 – €60,000`: **`37%`**
   - `€60,000 – €300,000`: **`45%`**
   - `> €300,000`: **`47%`**
2. **Standard Personal Minimum (*Mínimo Personal*, <65)**: **`€5,550`** (tax credit `€5,550 × 19% = €1,054.50`).
3. **General Deductible Work Expense (*Otros gastos deducibles*)**: **`€2,000`**.

### 3.3 Exact Calculation Algorithm
```text
# Pure IRPF scale function scaleTax(B):
#   0..12450 @ 19% | 12450..20200 @ 24% | 20200..35200 @ 30%
#   35200..60000 @ 37% | 60000..300000 @ 45% | >300000 @ 47%
irpfBase = max(0, grossAnnualSalaryEur - employeeSsEur - 2000)
irpfTaxEur = round2(max(0, scaleTax(irpfBase) - scaleTax(5550)))
netAnnualEur = round2(grossAnnualSalaryEur - employeeSsEur - irpfTaxEur)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Scale tax on €12,450 base exact -> 19% = €2,365.50)**: `irpfBase=12450, scaleTaxEur=2365.5` (S1).
2. **Case 2 (Scale tax on €20,200 base -> €2,365.50 + €7,750 × 24% = €4,225.50)**: `irpfBase=20200, scaleTaxEur=4225.5` (S1).
3. **Case 3 (Scale tax on €35,200 base -> €4,225.50 + €15,000 × 30% = €8,725.50)**: `irpfBase=35200, scaleTaxEur=8725.5` (S1).
4. **Case 4 (Scale tax on €60,000 base -> €8,725.50 + €24,800 × 37% = €17,901.50; minus €5,550 personal min credit €1,054.50 -> €16,847.00 IRPF)**: `irpfBase=60000, scaleTaxEur=17901.5, irpfAfterMinimoEur=16847` (S1).
5. **Case 5 (Employee SS on €30,000 at 6.47% -> €1,941.00/yr)**: `grossAnnualSalaryEur=30000, employeeSsRatePct=6.47, employeeSsEur=1941` (S2).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`OUTDATED_YEAR`, `MED`): `calc.js` matches IRPF general scale and `PERSONAL_MIN_BASE=5550` on Cases 1–4, but hardcodes 2025 Social Security constants (`SS_RATE=0.0648`, `SS_MAX_BASE=58914`) with no `employeeSsRatePct` input, returning `€1,944.00` vs `€1,941.00` on Case 5.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain 2026 IRPF general scale (19%/24%/30%/37%/45%/47%, €5,550 personal minimum, €2,000 work expense) and employee SS across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B3 ES | `implementation-bug` | OUTDATED_YEAR (MED): calc.js matches IRPF scale on Cases 1-4, but hardcodes 2025 SS_RATE=6.48% / SS_MAX_BASE=58,914 (Case 5 returns €1,944 vs €1,941). | S1, S2 |
