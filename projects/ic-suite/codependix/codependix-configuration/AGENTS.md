# codependix-configuration

Configuration reader, glob resolution, and boundary constraint definitions for Codependix. It depends on `@codependix/core`.

## Modules

- `configuration/` — Resolves a run's configuration (`ConfigurationService`) through its submodules `modules/configuration-loader/` (reads and parses configuration files from disk, `ConfigurationLoaderService`) and `modules/flag-resolution/` (turns command-line flags into a run mode, `FlagResolutionService`).
- `input/` — Parses CLI option values and asks for the ones a command still needs (`InputService`).
- `override-resolution/` — Applies strict, per-field CLI overrides to a resolved configuration (`OverrideResolutionService`).
