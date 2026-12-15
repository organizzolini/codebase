# codometer-core

Codometer's analysis: language parsers, comment analyzers, file discovery, size measurement, custom metric evaluation, and limit checks, plus a run's report and output destinations. It depends on `@codometer/input`, `@codometer/interface`, `@codometer/output`.

## Modules

- `languages/` — Runs every language analyzer over the discovered files (`LanguagesService`), with one folder per language under `languages/modules/`.
- `comments/` — Comment-length measurement for every language (`CommentsModule`).
- `customization/` — Counts the conventions a repository holds itself to (`CustomizationService`).
- `destinations/` — Resolves which file each of a run's outputs lands in (`DestinationsService`).
- `discovery/` — Discovers and categorizes the files of a codebase directory (`DiscoveryService`).
- `discovery/modules/configuration-listing/` — Finds every codometer configuration in a tree and what each one holds (`ConfigurationListingService`).
- `inputs/` — Lists the files an input holds (`InputsService`).
- `limits/` — Holds measured metrics to the limits declared against them (`LimitsService`).
- `measure/` — Aggregates every analyzer's report into a single set of statistics (`MeasureService`).
- `report/` — Writes out what a run measured, in codometer's own shape (`ReportService`).
- `size/` — Measures how many bytes a target's files occupy once compressed (`SizeService`).
- `tree/` — Measures the shape of a file tree (`TreeService`).
