# HANDOFF — es-irpf-neto

- **Status**: `PUBLISHED` (T1-URGENT #56 statutory fix + `calculator-kit v1.2` upgrade, pushed to `origin/main`, `v003`)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS; 2026 AEAT IRPF 19%–47% general scale, €5,550 personal minimum, 2026 Seguridad Social 6.50% default incl. 0.15% MEI, user-configurable 6.00%–7.00%, 2026 max base €61,214.40)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Oracles**: `34` independent hand-calculated Oracle cases (`tools/oracles/compact.json` -> `tools/oracles/index.json` + `tools/r230-probes.json`)
- **Hard Gates**: All `8/8` gates PASS via `run-all-gates.mjs es-irpf-neto` (0 errors, 0 warnings, `SHELL_VERIFIED: true`, all CDP captures valid with `overflow: false`)
- **Independent Jury 2.2 Audit**: `99 / 100 PASS` (Round 1; `0 P0`, `0 P1`, 2 minor cosmetic P2 notes)
