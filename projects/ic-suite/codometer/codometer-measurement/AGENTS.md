# codometer-measurement

File discovery, size calculation, and custom metric evaluation engine for Codometer. It depends on `@codometer/configuration`, `@codometer/core`, `@codometer/languages`.

## Modules

- `discovery/` — Discovers and categorizes the files of a codebase directory (`DiscoveryService`); its `ignore-rules/` submodule reads gitignore-syntax rules (`IgnoreRulesService`).
- `measure/` — Aggregates every analyzer's report into a single set of statistics (`MeasureService`), over its submodules: `customization/` counts the conventions a repository holds itself to (`CustomizationService`, with `tree/` measuring how many entries each directory holds and how deep directories nest, `TreeService`), `inputs/` lists the files an input holds (`InputsService`), `limits/` holds measured metrics to the limits declared against them (`LimitsService`, `MetricIndexService`), and `size/` measures how many bytes a target's files occupy once compressed (`SizeService`).
