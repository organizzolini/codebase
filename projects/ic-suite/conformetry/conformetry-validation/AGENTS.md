# conformetry-validation

Template matching, existence verification, and conformance validation orchestrator for Conformetry. It depends on `@conformetry/configuration`, `@conformetry/core`, `@conformetry/languages`.

## Modules

- `validation/` — Orchestrates a validation run across the languages it resolves (`ValidationService`). Its submodules are `runner/` (runs a language validator over a prepared document set, `RunnerService`), `validation-deduplication/` (collapses findings of overlapping instances into one report, `ValidationDeduplicationService`), `validation-findings/` and `validation-scoring/`.
