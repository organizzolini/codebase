# codometer-core

Codometer's analysis: language parsers, comment analyzers, file discovery, size measurement, custom metric evaluation, and limit checks, plus the whole run behind `measure`, `changes`, and `configuration`. It depends on `@codometer/input`, `@codometer/interface`, `@codometer/output`.

## Modules

- `languages/` — Runs every language analyzer over the discovered files (`LanguagesService`), with one folder per language under `languages/modules/`.
- `comments/` — Comment-length measurement for every language (`CommentsModule`).
- `customization/` — Counts the conventions a repository holds itself to (`CustomizationService`).
- `discovery/` — Discovers and categorizes the files of a codebase directory (`DiscoveryService`).
- `discovery/modules/configuration-listing/` — Finds every codometer configuration in a tree and what each one holds (`ConfigurationListingService`).
- `inputs/` — Lists the files an input holds (`InputsService`).
- `limits/` — Holds measured metrics to the limits declared against them (`LimitsService`).
- `measure/` — Aggregates every analyzer's report into a single set of statistics (`MeasureService`).
- `run/` — The whole run: measures a directory in one call (`measureDirectory`: plan, measure, deliver through the output package), lists configuration, and collects and emits the change report (`RunService`). It takes the working directory as an argument and returns what its host should log; `@codometer/cli` logs it. A refusal of the user's command line or configuration comes back as `start.rejection` (`{kind, reasons}`), never thrown, and a fault in the tool mid-run as `failure` beside what planning settled. An error raised before any run starts, such as the option parser refusing a missing `--config`, stays with the host. The analysis services beneath it still log skipped inputs through `LoggerService`. Holds `run/modules/destinations/` (which file each output lands in, `DestinationsService`) and `run/modules/report/` (what a run measured, in codometer's own shape, `ReportService`).
- `size/` — Measures how many bytes a target's files occupy once compressed (`SizeService`).
- `tree/` — Measures the shape of a file tree (`TreeService`).
