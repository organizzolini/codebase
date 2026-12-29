# codometer-interface

The contracts leaf of the codometer package graph: the report and statistics shapes every other package reads and writes, the configuration shape, its change types and its `write` hook types, the severity and symbol-kind vocabularies, the `--check` and `--format` names, and the configuration errors. Keep it to types, constants, and error classes. `CodometerInterfaceService` and `CodometerInterfaceModule` beside them are empty on purpose: the conformetry template requires them of every project, and nothing imports them. It depends on no other workspace package.

## Modules

- `codometer-interface/` — `codometer-interface.types.ts` declares the report, change report, metric, limit, and per-language statistics shapes, and `codometer-interface.constants.ts` holds `CODOMETER_SEVERITIES`, `CODOMETER_SYMBOL_KINDS`, the zeroed `EMPTY_CODE_STATISTICS_RESULT`, and the `ConfigurationFileNotFoundError` family.
- `configuration/` — `configuration.types.ts` declares `CodometerConfiguration` with its inputs, limits, outputs, change types, and `write` hook types, and `configuration.constants.ts` holds the analysis, change kind, compression, format, and documentation-unit vocabularies and the `CHECK_*` and `FORMAT_*` names.

## Test

```bash
nx run codometer-interface:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
