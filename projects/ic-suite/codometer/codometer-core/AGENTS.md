# codometer-core

Codometer's analysis: language parsers, comment analyzers, file discovery, size measurement, custom metric evaluation, and limit checks. It depends on `@codometer/input`, `@codometer/interface`.

## Modules

- `languages/` — Runs every language analyzer over the discovered files (`LanguagesService`), with one folder per language under `languages/modules/`.
- `comments/` — Comment-length measurement for every language (`CommentsModule`).
- `customization/` — Counts the conventions a repository holds itself to (`CustomizationService`).
- `discovery/` — Discovers and categorizes the files of a codebase directory (`DiscoveryService`).
- `inputs/` — Lists the files an input holds (`InputsService`).
- `limits/` — Holds measured metrics to the limits declared against them (`LimitsService`).
- `measure/` — Aggregates every analyzer's report into a single set of statistics (`MeasureService`).
- `size/` — Measures how many bytes a target's files occupy once compressed (`SizeService`).
- `tree/` — Measures the shape of a file tree (`TreeService`).
