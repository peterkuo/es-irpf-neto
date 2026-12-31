'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "es-irpf-neto",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ES",
    "jurisdiction": "Spain (AEAT — Agencia Tributaria / Seguridad Social)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Agencia Tributaria (AEAT) & Seguridad Social",
    "officialUrl": "https://sede.agenciatributaria.gob.es/Sede/irpf.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Madrid",
    "sources": [
      "Agencia Tributaria (AEAT) — Escala general del IRPF 2026 (19%/24%/30%/37%/45%/47% at €12,450/€20,200/€35,200/€60,000/€300,000), Mínimo personal (€5,550), Mínimo por descendientes, Otros gastos deducibles (€2,000).",
      "Seguridad Social — Bases y tipos de cotización Régimen General 2026 (Base máxima €5,101.20/mes = €61,214.40/año; Trabajador 6.50% indefinido incl. 0.15% MEI 2026; 6.55% temporal)."
    ],
    "exclusions": [
      "Uses the 2026 State + General Reference IRPF scale (19%–47%); regional autonomic tariffs (e.g., Madrid, Cataluña, Comunitat Valenciana, Basque/Navarra foral regimes) may differ slightly.",
      "Does not model Art. 20 low-income work reductions (RNT < €19,747.50), disability allowances, joint filing (tributación conjunta), or the 2026 cuota adicional de solidaridad above €61,214.40."
    ],
    "assumptions": [
      "All EUR calculations use exact integer euro cents with HALF_UP rounding.",
      "Under 14 payments (pagas), Seguridad Social is prorated across 12 monthly payrolls per Spanish LGSS while gross salary and IRPF are distributed across 14 pays."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "es-irpf-neto-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "es2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossAnnualSalaryEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "35000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "employeeSsRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "600",
      "max": "700",
      "default": "6.50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "payments",
      "type": "enum",
      "options": [
        "12",
        "14"
      ],
      "default": "12",
      "privacy": "private",
      "required": true
    },
    {
      "id": "childrenCount",
      "type": "enum",
      "options": [
        "0",
        "1",
        "2",
        "3"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "es2026": {
      "zero": "0",
      "six": "6",
      "seven": "7",
      "twelve": "12",
      "fourteen": "14",
      "eightyFour": "84",
      "hundred": "100",
      "tenThousand": "10000",
      "ssMaxBaseCents": "6121440",
      "workExpenseCapCents": "200000",
      "personalMinBaseCents": "555000",
      "validPaymentsTable": {
        "12": "1",
        "14": "1"
      },
      "is14PayTable": {
        "12": "0",
        "14": "1"
      },
      "validChildrenTable": {
        "0": "1",
        "1": "1",
        "2": "1",
        "3": "1"
      },
      "childrenMinCentsTable": {
        "0": "0",
        "1": "240000",
        "2": "510000",
        "3": "910000"
      },
      "irpfGeneralScale": [
        {
          "upTo": "12450",
          "rateNum": "1900"
        },
        {
          "upTo": "20200",
          "rateNum": "2400"
        },
        {
          "upTo": "35200",
          "rateNum": "3000"
        },
        {
          "upTo": "60000",
          "rateNum": "3700"
        },
        {
          "upTo": "300000",
          "rateNum": "4500"
        },
        {
          "upTo": null,
          "rateNum": "4700"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "guardGross",
      "op": "round.clamp",
      "args": [
        "$in.grossAnnualSalaryEur"
      ],
      "hardMin": "0",
      "hardMax": "100000000",
      "errorField": "grossAnnualSalaryEur"
    },
    {
      "id": "guardSsRate",
      "op": "round.clamp",
      "args": [
        "$in.employeeSsRatePct"
      ],
      "hardMin": "600",
      "hardMax": "700",
      "errorField": "employeeSsRatePct"
    },
    {
      "id": "payValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPaymentsTable",
        "$in.payments"
      ]
    },
    {
      "id": "guardPayments",
      "op": "round.clamp",
      "args": [
        "$n.payValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "payments"
    },
    {
      "id": "childValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validChildrenTable",
        "$in.childrenCount"
      ]
    },
    {
      "id": "guardChildren",
      "op": "round.clamp",
      "args": [
        "$n.childValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "childrenCount"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "ssBaseEur",
      "op": "math.min",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$p.ssMaxBaseCents"
      ],
      "requires": [
        "$n.guardGross",
        "$n.guardSsRate",
        "$n.guardPayments",
        "$n.guardChildren"
      ]
    },
    {
      "id": "ssCapped",
      "op": "logic.gt",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$p.ssMaxBaseCents"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "employeeSsEur",
      "op": "math.mulDivRound",
      "args": [
        "$n.ssBaseEur",
        "$in.employeeSsRatePct",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "afterSsRaw",
      "op": "math.sub",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$n.employeeSsEur"
      ]
    },
    {
      "id": "afterSs",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.afterSsRaw"
      ]
    },
    {
      "id": "workExpenseEur",
      "op": "math.min",
      "args": [
        "$n.afterSs",
        "$p.workExpenseCapCents"
      ]
    },
    {
      "id": "irpfBaseRaw",
      "op": "math.sub",
      "args": [
        "$n.afterSs",
        "$n.workExpenseEur"
      ]
    },
    {
      "id": "irpfBaseEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.irpfBaseRaw"
      ]
    },
    {
      "id": "childrenMinCents",
      "op": "lookup.exact",
      "args": [
        "$p.childrenMinCentsTable",
        "$in.childrenCount"
      ],
      "requires": [
        "$n.guardChildren"
      ]
    },
    {
      "id": "personalFamilyMinEur",
      "op": "math.add",
      "args": [
        "$p.personalMinBaseCents",
        "$n.childrenMinCents"
      ]
    },
    {
      "id": "minimoAppliedEur",
      "op": "math.min",
      "args": [
        "$n.irpfBaseEur",
        "$n.personalFamilyMinEur"
      ]
    },
    {
      "id": "grossScaleTaxNode",
      "op": "tier.progressive",
      "args": [
        "$n.irpfBaseEur",
        "$p.irpfGeneralScale"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "grossScaleTaxEur",
      "op": "math.add",
      "args": [
        "$n.grossScaleTaxNode",
        "$n.zeroVal"
      ]
    },
    {
      "id": "minimoCreditNode",
      "op": "tier.progressive",
      "args": [
        "$n.minimoAppliedEur",
        "$p.irpfGeneralScale"
      ],
      "thresholdScale": "$p.hundred",
      "rateDenominator": "10000",
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "minimoCreditEur",
      "op": "math.add",
      "args": [
        "$n.minimoCreditNode",
        "$n.zeroVal"
      ]
    },
    {
      "id": "irpfTaxRaw",
      "op": "math.sub",
      "args": [
        "$n.grossScaleTaxEur",
        "$n.minimoCreditEur"
      ]
    },
    {
      "id": "irpfTaxEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.irpfTaxRaw"
      ]
    },
    {
      "id": "totalDeductionsEur",
      "op": "math.add",
      "args": [
        "$n.employeeSsEur",
        "$n.irpfTaxEur"
      ]
    },
    {
      "id": "netAnnualRaw",
      "op": "math.sub",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$n.totalDeductionsEur"
      ]
    },
    {
      "id": "netAnnualEur",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.netAnnualRaw"
      ]
    },
    {
      "id": "monthlyNet12Eur",
      "op": "math.divRound",
      "args": [
        "$n.netAnnualEur",
        "$p.twelve"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossMinusIrpfRaw",
      "op": "math.sub",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$n.irpfTaxEur"
      ]
    },
    {
      "id": "grossMinusIrpf",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.grossMinusIrpfRaw"
      ]
    },
    {
      "id": "extraPay14Eur",
      "op": "math.divRound",
      "args": [
        "$n.grossMinusIrpf",
        "$p.fourteen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "reg14TermA",
      "op": "math.mul",
      "args": [
        "$n.grossMinusIrpf",
        "$p.six"
      ]
    },
    {
      "id": "reg14TermB",
      "op": "math.mul",
      "args": [
        "$n.employeeSsEur",
        "$p.seven"
      ]
    },
    {
      "id": "reg14NumRaw",
      "op": "math.sub",
      "args": [
        "$n.reg14TermA",
        "$n.reg14TermB"
      ]
    },
    {
      "id": "reg14Num",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.reg14NumRaw"
      ]
    },
    {
      "id": "regularMonth14Eur",
      "op": "math.divRound",
      "args": [
        "$n.reg14Num",
        "$p.eightyFour"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "is14Flag",
      "op": "lookup.exact",
      "args": [
        "$p.is14PayTable",
        "$in.payments"
      ]
    },
    {
      "id": "is14Payments",
      "op": "logic.gt",
      "args": [
        "$n.is14Flag",
        "$n.zeroVal"
      ]
    },
    {
      "id": "activeMonthlyNetEur",
      "op": "logic.if",
      "args": [
        "$n.is14Payments",
        "$n.regularMonth14Eur",
        "$n.monthlyNet12Eur"
      ]
    },
    {
      "id": "activeExtraPayEur",
      "op": "logic.if",
      "args": [
        "$n.is14Payments",
        "$n.extraPay14Eur",
        "$n.zeroVal"
      ]
    },
    {
      "id": "isPositiveGross",
      "op": "logic.gt",
      "args": [
        "$in.grossAnnualSalaryEur",
        "$n.zeroVal"
      ]
    },
    {
      "id": "safeGrossDen",
      "op": "logic.if",
      "args": [
        "$n.isPositiveGross",
        "$in.grossAnnualSalaryEur",
        "$p.hundred"
      ]
    },
    {
      "id": "effIrpfRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.irpfTaxEur",
        "$p.tenThousand",
        "$n.safeGrossDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveIrpfBps",
      "op": "logic.if",
      "args": [
        "$n.isPositiveGross",
        "$n.effIrpfRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "effSsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.employeeSsEur",
        "$p.tenThousand",
        "$n.safeGrossDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveSsBps",
      "op": "logic.if",
      "args": [
        "$n.isPositiveGross",
        "$n.effSsRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "effTotalRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalDeductionsEur",
        "$p.tenThousand",
        "$n.safeGrossDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveTotalBps",
      "op": "logic.if",
      "args": [
        "$n.isPositiveGross",
        "$n.effTotalRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "hasTaxableExcess",
      "op": "logic.gt",
      "args": [
        "$n.irpfBaseEur",
        "$n.personalFamilyMinEur"
      ]
    },
    {
      "id": "marginalIrpfBps",
      "op": "logic.if",
      "args": [
        "$n.hasTaxableExcess",
        "$n.grossScaleTaxNode.marginalRateNum",
        "$n.zeroVal"
      ]
    }
  ],
  "outputs": [
    {
      "id": "netAnnualEur",
      "ref": "$n.netAnnualEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "activeMonthlyNetEur",
      "ref": "$n.activeMonthlyNetEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "activeExtraPayEur",
      "ref": "$n.activeExtraPayEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyNet12Eur",
      "ref": "$n.monthlyNet12Eur",
      "type": "money",
      "primary": false
    },
    {
      "id": "regularMonth14Eur",
      "ref": "$n.regularMonth14Eur",
      "type": "money",
      "primary": false
    },
    {
      "id": "extraPay14Eur",
      "ref": "$n.extraPay14Eur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ssBaseEur",
      "ref": "$n.ssBaseEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "ssCapped",
      "ref": "$n.ssCapped",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "employeeSsEur",
      "ref": "$n.employeeSsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "workExpenseEur",
      "ref": "$n.workExpenseEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "irpfBaseEur",
      "ref": "$n.irpfBaseEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "personalFamilyMinEur",
      "ref": "$n.personalFamilyMinEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "grossScaleTaxEur",
      "ref": "$n.grossScaleTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "minimoCreditEur",
      "ref": "$n.minimoCreditEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "irpfTaxEur",
      "ref": "$n.irpfTaxEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalDeductionsEur",
      "ref": "$n.totalDeductionsEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "effectiveIrpfBps",
      "ref": "$n.effectiveIrpfBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "effectiveSsBps",
      "ref": "$n.effectiveSsBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "effectiveTotalBps",
      "ref": "$n.effectiveTotalBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "marginalIrpfBps",
      "ref": "$n.marginalIrpfBps",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
