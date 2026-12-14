# conformetry-core

Analysis for Conformetry: template generation, per-language conformance comparison, and validation orchestration. It depends on `@conformetry/input` and `@conformetry/interface`.

## Modules

- `generation/` — `GenerationService` renders a template tree onto disk through the shared renderer (`GenerationModule`).
- `languages/` — One comparison engine per file family (`json`, `markdown`, `python`, `text`, `typescript`, `jupyter`), plus file checks, scoring, and differences. The Python bridge reads `src/python/`.
- `validation/` — Matches instances to templates, routes each document to its validator, deduplicates, and scores (`ValidationModule`).
