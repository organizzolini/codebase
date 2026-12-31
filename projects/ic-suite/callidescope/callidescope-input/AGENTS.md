# callidescope-input

Configuration loader, entry point resolution, and depth limit definitions for Callidescope. It depends on `@callidescope/interface`.

## Modules

- `configuration/` — The one public entry point (`ConfigurationService`). It assembles four modules under `configuration/modules/`:
  - `configuration-file/` — Loads, validates, and normalizes callidescope configuration files (`ConfigurationFileService`).
  - `input/` — Parses CLI option values and asks for the ones a command still needs (`InputService`).
  - `project-configuration/` — Loads every traced project's own configuration file (`ProjectConfigurationService`).
  - `run-plan/` — Reads a command line and its configuration into what the run will do (`RunPlanService`). Its child `run-plan/modules/flag-resolution/` combines a command line with the configuration it was resolved against (`FlagResolutionService`).

## Test

```bash
nx run callidescope-input:vitest
```

## 👔 Conformetry

Generated from the `nestjs-service-project` template in `configuration/ic-suite/conformetry-templates/`.
