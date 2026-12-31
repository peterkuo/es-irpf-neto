# LAW-SPEC: Spain 2026 IRPF Income Tax & Social Security Net Salary (`es-irpf-neto`)

## 1. Metadata & Effective Window
- **App Slug**: `es-irpf-neto`
- **Jurisdiction**: Spain (ES — Agencia Tributaria / Seguridad Social)
- **Statute / Scheme**: Ley 35/2006 del IRPF (2026 General Reference Scale: 19% / 24% / 30% / 37% / 45% / 47% at €12,450 / €20,200 / €35,200 / €60,000 / €300,000; Mínimo Personal €5,550; Mínimo por Descendientes €2,400 / €2,700 / €4,000; Otros Gastos Deducibles €2,000) + Seguridad Social Régimen General 2026 (Base máxima mensual €5,101.20 / anual €61,214.40; Trabajador 6.50% indefinido = 4.70% CC + 1.55% Desempleo + 0.10% FP + 0.15% MEI 2026; 6.55% temporal)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€), exact euro cents (`moneyDigits: 2`), `HALF_UP` rounding (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Agencia Tributaria (AEAT / agenciatributaria.es) | Escala general del IRPF 2026 (19 % / 24 % / 30 % / 37 % / 45 % / 47 %), Mínimo personal (€5.550), Mínimo por descendientes y Otros gastos deducibles (€2.000) | https://sede.agenciatributaria.gob.es/Sede/irpf.html |
| S2 | Seguridad Social (Seg-Social.es) | Bases y tipos de cotización Régimen General 2026 (Base máxima €5.101,20/mes = €61.214,40/año; Trabajador: 4,70 % CC + 1,55 % desempleo indefinido [1,60 % temporal] + 0,10 % FP + 0,15 % MEI 2026 = 6,50 % / 6,55 %) | https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/36537 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossAnnualSalaryEur` | money (`moneyDigits: 2`) | `0`..`1000000.00` EUR | `35000` | Annual gross employment salary in EUR (ungrouped, unsigned, up to 2 decimal places). |
| `employeeSsRatePct` | decimal (`scale: 2`) | `6.00`..`7.00` % | `6.50` | Combined employee Seguridad Social rate (`6.50%` 2026 permanent incl. `0.15%` MEI; `6.55%` 2026 fixed-term; user-adjustable within `6.00%..7.00%`). |
| `payments` | enum | `12`, `14` | `12` | Annual payment schedule: 12 prorated monthly payments or 14 payments (12 regular + 2 extra pays; SS always prorated over 12 months per LGSS). |
| `childrenCount` | enum | `0`, `1`, `2`, `3` | `0` | Eligible descendants under 25 (*mínimo por descendientes*: 0 → €0, 1 → €2,400, 2 → €5,100, 3 → €9,100). |

### 3.2 Core Statutory Constants (2026 Spain General Reference Scale & Seguridad Social, S1, S2)
1. **IRPF Progressive Brackets (State + Reference Autonomic, 2026)**:
   - `€0 – €12,450`: **`19%`**
   - `€12,450 – €20,200`: **`24%`**
   - `€20,200 – €35,200`: **`30%`**
   - `€35,200 – €60,000`: **`37%`**
   - `€60,000 – €300,000`: **`45%`**
   - `> €300,000`: **`47%`**
2. **Personal & Family Minimum (*Mínimo Personal y Familiar*, <65)**:
   - Base personal minimum: **`€5,550`** (tax credit `€5,550 × 19% = €1,054.50`).
   - Descendant increments (Art. 58 LIRPF): 1st child `+€2,400`, 2nd child `+€2,700` (cumulative `+€5,100`), 3rd child `+€4,000` (cumulative `+€9,100`).
3. **General Deductible Work Expense (*Otros gastos deducibles*, Art. 19.2.f LIRPF)**: **`€2,000`** (capped at `max(0, gross - employeeSs)`).
4. **Seguridad Social 2026 Employee Contribution (Régimen General, S2)**:
   - Maximum annual contribution base (*Base máxima de cotización 2026*): `€5,101.20/month × 12` = **`€61,214.40/year`** (`6121440` cents; up from 2025 `€58,914.00`).
   - 2026 Employee MEI (*Mecanismo de Equidad Intergeneracional*): **`0.15%`** (of `0.90%` total; up from `0.13%` in 2025).
   - 2026 Default Permanent Contract Rate: `4.70% CC + 1.55% Desempleo + 0.10% FP + 0.15% MEI` = **`6.50%`**.
   - 2026 Fixed-Term Contract Rate: `4.70% CC + 1.60% Desempleo + 0.10% FP + 0.15% MEI` = **`6.55%`**.

### 3.3 Exact Calculation Algorithm (Integer Euro Cents, `HALF_UP`)
```text
ssBase = min(gross, 61214.40)
ssCapped = gross > 61214.40
employeeSs = round2(ssBase * employeeSsRatePct / 100)
workExpense = min(max(0, gross - employeeSs), 2000.00)
irpfBase = max(0, gross - employeeSs - workExpense)

# Progressive scaleTax(B) with roundAt="total", HALF_UP:
#   0..12450 @ 19% | 12450..20200 @ 24% | 20200..35200 @ 30%
#   35200..60000 @ 37% | 60000..300000 @ 45% | >300000 @ 47%
personalFamilyMin = 5550.00 + childrenMin(childrenCount)
grossScaleTax = scaleTax(irpfBase)
minimoCredit = scaleTax(min(irpfBase, personalFamilyMin))
irpfTax = max(0, grossScaleTax - minimoCredit)

totalDeductions = employeeSs + irpfTax
netAnnual = max(0, gross - totalDeductions)

monthlyNet12 = round2(netAnnual / 12)
# 14 pagas (SS prorated over 12 months per LGSS; IRPF & gross over 14):
# regularMonth14 = round2(max(0, ((gross - irpfTax) * 6 - employeeSs * 7) / 84))
# extraPay14     = round2(max(0, (gross - irpfTax) / 14))
activeMonthlyNet = (payments == "14") ? regularMonth14 : monthlyNet12
activeExtraPay   = (payments == "14") ? extraPay14 : 0.00
```

## 4. Independent Ground-Truth Spot Checks (6 Cases)
1. **Case 1 (Scale tax on exact €12,450 IRPF base -> 19% = €2,365.50; IRPF €1,311.00)**: `grossAnnualSalaryEur=15454.55, employeeSsRatePct=6.50, childrenCount=0` -> `employeeSs=1004.55, irpfBase=12450.00, grossScaleTax=2365.50, minimoCredit=1054.50, irpfTax=1311.00, netAnnual=13139.00` (S1, S2).
2. **Case 2 (Scale tax on exact €20,200 IRPF base -> €4,225.50; IRPF €3,171.00)**: `grossAnnualSalaryEur=23743.32, employeeSsRatePct=6.50, childrenCount=0` -> `employeeSs=1543.32, irpfBase=20200.00, grossScaleTax=4225.50, irpfTax=3171.00, netAnnual=19029.00` (S1, S2).
3. **Case 3 (Scale tax on exact €35,200 IRPF base -> €8,725.50; IRPF €7,671.00)**: `grossAnnualSalaryEur=39786.10, employeeSsRatePct=6.50, childrenCount=0` -> `employeeSs=2586.10, irpfBase=35200.00, grossScaleTax=8725.50, irpfTax=7671.00, netAnnual=29529.00` (S1, S2).
4. **Case 4 (Scale tax on exact €60,000 IRPF base above 2026 SS cap -> €17,901.50; IRPF €16,847.00)**: `grossAnnualSalaryEur=65978.94, employeeSsRatePct=6.50, childrenCount=0` -> `ssBase=61214.40, employeeSs=3978.94, irpfBase=60000.00, grossScaleTax=17901.50, irpfTax=16847.00, netAnnual=45153.00` (S1, S2).
5. **Case 5 (Employee SS on €30,000 at 6.50% 2026 permanent = €1,950.00, and at 6.47% custom = €1,941.00)**: `grossAnnualSalaryEur=30000, employeeSsRatePct=6.50` -> `employeeSs=1950.00, irpfBase=26050.00, irpfTax=4926.00, netAnnual=23124.00, monthlyNet12=1927.00`; with `employeeSsRatePct=6.47` -> `employeeSs=1941.00` (S1, S2).
6. **Case 6 (2026 SS Maximum Base Cap €61,214.40 at €80,000 gross, 6.50% permanent)**: `grossAnnualSalaryEur=80000, employeeSsRatePct=6.50, childrenCount=0` -> `ssBase=61214.40, ssCapped=true, employeeSs=3978.94, irpfBase=74021.06, grossScaleTax=24210.98, irpfTax=23156.48, netAnnual=52864.58` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Spain 2026 IRPF general scale (19%/24%/30%/37%/45%/47%, €5,550 personal minimum, €2,000 work expense) and employee SS across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B3 ES | `implementation-bug` | OUTDATED_YEAR (MED): calc.js matches IRPF scale on Cases 1-4, but hardcodes 2025 SS_RATE=6.48% / SS_MAX_BASE=58,914 (Case 5 returns €1,944 vs €1,941). | S1, S2 |
| 2026-12-31 | T1-URGENT #56 v1.2 Upgrade | `verified-enacted-in-force` | Upgraded to 2026 Seguridad Social constants (base máxima €5,101.20/mes = €61,214.40/año; employee rate default 6.50% incl. 0.15% MEI 2026, user-configurable 6.00%–7.00%), promoted LAW-SPEC to R0-VERIFIED, and migrated engine to calculator-kit v1.2 single-source descriptor. | S1, S2 |
